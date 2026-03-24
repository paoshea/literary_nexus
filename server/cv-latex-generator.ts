import { fileURLToPath } from 'url';
import path from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// ── JSON Schema ────────────────────────────────────────────────────────────────
export interface ResumeJSON {
  basics: {
    name: string;
    location?: string;
    phone?: string;
    email?: string;
    linkedin?: string;
    website?: string;
  };
  education: Array<{
    institution: string;
    degree: string;
    location?: string;
    start?: string;
    end?: string;
    gpa?: string;
    details?: string[];
  }>;
  experience: Array<{
    company: string;
    role: string;
    location?: string;
    start?: string;
    end?: string;
    bullets: string[];
  }>;
  activities: Array<{
    name: string;
    role?: string;
    location?: string;
    start?: string;
    end?: string;
    bullets?: string[];
  }>;
  skills: {
    finance?: string[];
    technical?: string[];
    languages?: string[];
    [key: string]: string[] | undefined;
  };
  certifications: string[];
}

// Repair metadata returned alongside validated JSON
export interface RepairNote {
  field: string;
  action: string;
}

export interface ValidateResult {
  json: ResumeJSON;
  repairs: RepairNote[];
}

export interface GeneratorOptions {
  density: 'compact' | 'balanced';
  onePage: boolean;
  /** Compiler path — determines how currency symbols are rendered.
   *  pdflatex (default): € → \texteuro{}   xelatex: € kept as-is Unicode */
  compiler?: 'pdflatex' | 'xelatex';
}

// ── Pre-sanitize raw user input before sending to AI ──────────────────────────
// Two modes: 'body' (strict — LaTeX commands stripped, bullets normalised)
//            'contact' (lighter — only the most dangerous patterns removed, unicode preserved)
// The main export always uses 'body' mode on the full paste.
// validateAndRepairResumeJSON uses 'contact' mode internally for name/email/linkedin/location.
export function sanitizeRawInput(raw: string, mode: 'body' | 'contact' = 'body'): string {
  if (mode === 'contact') {
    // Lighter: strip LaTeX injection patterns only. Preserve diacritics, apostrophes, unicode.
    return raw
      .replace(/\\(?:usepackage|input|include|def|let|newcommand|renewcommand|documentclass|begin|end|write18|immediate|special|openout|closeout|read|newread|newwrite)\b[^\n]*/gi, '')
      .replace(/[\u00A0\u200B\u200C\u200D\uFEFF]/g, ' ')
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, '"')
      .trim();
  }
  // Body mode (strict)
  return raw
    .replace(/\\(?:usepackage|input|include|def|let|newcommand|renewcommand|documentclass|begin|end|write18|immediate|special|openout|closeout|read|newread|newwrite)\b[^\n]*/gi, '')
    .replace(/[•·‣⁃◦▪▸▶→]/g, '-')
    .replace(/[\u00A0\u200B\u200C\u200D\uFEFF]/g, ' ')
    .replace(/[\u2014\u2015]/g, ' -- ')
    .replace(/\u2013/g, '-')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    .replace(/[ \t]{4,}/g, '   ')
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();
}

// ── LaTeX character escaping — compiler-aware factory ─────────────────────────
// Returns an `esc` function bound to the specified compiler.
// pdflatex: € → \texteuro{} (requires textcomp), £ → \pounds{}, ¥ → \textyen{}
// xelatex : €, £, ¥ kept as-is (Unicode-native engine)
// ASCII apostrophe ' is safe in both and is NOT escaped.
// Latin diacritics (é, ñ, ü, etc.) are safe with utf8 inputenc (pdflatex) or natively (xelatex).
export function makeEsc(compiler: 'pdflatex' | 'xelatex' = 'pdflatex') {
  return function esc(s: string): string {
    if (!s) return '';
    let r = s
      // 1. Backslash first
      .replace(/\\/g, '\\textbackslash{}')
      // 2. Core LaTeX special characters
      .replace(/&/g, '\\&')
      .replace(/%/g, '\\%')
      .replace(/\$/g, '\\$')
      .replace(/#/g, '\\#')
      .replace(/_/g, '\\_')
      .replace(/\^/g, '\\^{}')
      .replace(/~/g, '\\textasciitilde{}')
      .replace(/\{/g, '\\{')
      .replace(/\}/g, '\\}')
      .replace(/</g, '\\textless{}')
      .replace(/>/g, '\\textgreater{}')
      // 3. Quotes
      .replace(/"/g, "''")
      // 4. Dash normalization (LaTeX ligatures)
      .replace(/\u2014/g, '---')
      .replace(/\u2013/g, '--')
      // 5. Smart quotes → straight
      .replace(/[\u2018\u2019]/g, "'")
      .replace(/[\u201C\u201D]/g, "''")
      // 6. Safety net: strip residual LaTeX control commands
      .replace(/\\(?:usepackage|input|include|def|let|newcommand|renewcommand|write18|special)\b[^}]*/gi, '');

    // 7. Currency — renderer-specific
    if (compiler === 'pdflatex') {
      r = r
        .replace(/€/g, '\\texteuro{}')
        .replace(/£/g, '\\pounds{}')
        .replace(/¥/g, '\\textyen{}');
    }
    // xelatex: Unicode currency kept as-is — no substitution needed

    return r;
  };
}

// URL-specific escaper (never currency-escape URLs; only escape LaTeX-unsafe chars)
function escUrl(url: string): string {
  if (!url) return '';
  return url
    .replace(/#/g, '\\#')
    .replace(/%/g, '\\%')
    .replace(/_/g, '\\_');
}

// ── Strict schema validation with auto-repair ──────────────────────────────────
// Returns { json, repairs } where repairs is a human-readable log of what was auto-fixed.
// Only throws if unrecoverable (no name).
export function validateAndRepairResumeJSON(raw: any): ValidateResult {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Model returned malformed JSON — not an object.');
  }

  const repairs: RepairNote[] = [];

  const S  = 200;  // max body string length
  const BL = 160;  // max bullet length
  const SK = 60;   // max skill item length

  // Light-touch string cleaner for contact fields — preserve exact text
  const strContact = (v: any, max = 300): string => {
    if (typeof v !== 'string' && v == null) return '';
    const s = typeof v === 'string' ? v : String(v);
    return sanitizeRawInput(s.slice(0, max), 'contact');
  };

  // Strict string cleaner for body/bullet content
  const str  = (v: any, max = S): string  => {
    if (v == null) return '';
    const s = typeof v === 'string' ? v : String(v);
    return s.slice(0, max);
  };

  const arr  = (v: any): any[]   => Array.isArray(v) ? v : [];
  const strs = (v: any, max = BL): string[] => arr(v).filter((s: any) => s != null).map((s: any) => str(s, max)).filter(Boolean);

  // ── basics — lighter normalization for contact fields ──
  const b = (raw.basics && typeof raw.basics === 'object' && !Array.isArray(raw.basics)) ? raw.basics : {};
  const name = strContact(b.name || raw.name || '', 120).trim();
  if (!name) throw new Error('Could not extract a name — please include your full name in the pasted content.');

  const basics = {
    name,
    location:  strContact(b.location, 120),
    phone:     strContact(b.phone, 30),
    email:     strContact(b.email, 100),
    linkedin:  strContact(b.linkedin, 300),
    website:   strContact(b.website, 300),
  };

  // ── education ──
  const rawEdu = arr(raw.education).filter((e: any) => e && typeof e === 'object');
  const education = rawEdu.map((e: any, i: number) => {
    const institution = str(e.institution || e.school) || '[Institution]';
    if (!e.institution && e.school) repairs.push({ field: `education[${i}].institution`, action: 'mapped from "school"' });
    // Merge start/end from a combined "dates" string if needed
    let start = str(e.start || '', 20);
    let end   = str(e.end   || '', 20);
    if (!start && e.dates) { start = str(e.dates, 40); repairs.push({ field: `education[${i}].start`, action: 'extracted from "dates"' }); }
    return { institution, degree: str(e.degree || ''), location: str(e.location || ''), start, end, gpa: str(e.gpa || '', 20), details: strs(e.details || e.notes) };
  });

  // ── experience ──
  const rawExp = arr(raw.experience).filter((e: any) => e && typeof e === 'object');
  const experience = rawExp.map((e: any, i: number) => {
    const company = str(e.company || e.organization || '') || '[Company]';
    if (!e.company && e.organization) repairs.push({ field: `experience[${i}].company`, action: 'mapped from "organization"' });
    const role = str(e.role || e.title || '') || '[Role]';
    if (!e.role && e.title) repairs.push({ field: `experience[${i}].role`, action: 'mapped from "title"' });
    let start = str(e.start || '', 20);
    let end   = str(e.end   || '', 20);
    if (!start && e.dates) { start = str(e.dates, 40); repairs.push({ field: `experience[${i}].start`, action: 'extracted from "dates"' }); }
    const rawBullets = arr(e.bullets || e.responsibilities);
    const bullets = strs(rawBullets);
    if (rawBullets.length !== bullets.length) repairs.push({ field: `experience[${i}].bullets`, action: `${rawBullets.length - bullets.length} empty/null bullet(s) dropped` });
    return { company, role, location: str(e.location || ''), start, end, bullets };
  });

  // ── activities ──
  const rawActs = arr(raw.activities).filter((a: any) => a && typeof a === 'object');
  const activities = rawActs.map((a: any, i: number) => {
    const aname = str(a.name || a.organization || '') || '[Activity]';
    if (!a.name && a.organization) repairs.push({ field: `activities[${i}].name`, action: 'mapped from "organization"' });
    let start = str(a.start || '', 20);
    if (!start && a.dates) { start = str(a.dates, 40); repairs.push({ field: `activities[${i}].start`, action: 'extracted from "dates"' }); }
    return { name: aname, role: str(a.role || a.title || ''), location: str(a.location || ''), start, end: str(a.end || '', 20), bullets: strs(a.bullets || a.responsibilities) };
  });

  // ── skills ──
  const rawSkills = (raw.skills && typeof raw.skills === 'object' && !Array.isArray(raw.skills)) ? raw.skills : {};
  const skills: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(rawSkills)) {
    if (Array.isArray(v)) {
      skills[k] = strs(v, SK);
    } else if (typeof v === 'string' && v) {
      skills[k] = v.split(/[,;]/).map((s: string) => s.trim()).filter(Boolean);
      repairs.push({ field: `skills.${k}`, action: 'string split into array' });
    }
  }

  // ── certifications ──
  const certifications = strs(raw.certifications || raw.certificates, S);
  if ((raw.certificates || []).length && !raw.certifications) {
    repairs.push({ field: 'certifications', action: 'mapped from "certificates"' });
  }

  return { json: { basics, education, experience, activities, skills, certifications }, repairs };
}

// ── Section builders — all accept a bound `esc` function ─────────────────────

function dateRange(start?: string, end?: string, esc?: (s: string) => string): string {
  const e = esc || ((s: string) => s);
  if (!start && !end) return '';
  if (start && end) return `${e(start)} -- ${e(end)}`;
  return e(start || end || '');
}

function buildHeader(b: ResumeJSON['basics'], esc: (s: string) => string): string {
  const nameParts = b.name.trim().split(/\s+/);
  const lastName  = nameParts.pop() || '';
  const firstName = nameParts.join(' ') || lastName;
  const contacts: string[] = [];
  if (b.location) contacts.push(esc(b.location));
  if (b.phone)    contacts.push(esc(b.phone));
  if (b.email)    contacts.push(`\\href{mailto:${escUrl(b.email)}}{${esc(b.email)}}`);
  if (b.linkedin) {
    const label = b.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\//i, '').replace(/\/$/, '');
    contacts.push(`\\href{${escUrl(b.linkedin)}}{${esc(label) || 'LinkedIn'}}`);
  }
  if (b.website) {
    const label = b.website.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
    contacts.push(`\\href{${escUrl(b.website)}}{${esc(label)}}`);
  }
  return `\\namesection{${esc(firstName)}}{${esc(lastName)}}{${contacts.join(' \\quad ')}}`;
}

function bulletList(items: string[], esc: (s: string) => string): string {
  if (!items || items.length === 0) return '';
  return `\\begin{tightemize}\n${items.map(b => `  \\item ${esc(b)}`).join('\n')}\n\\end{tightemize}`;
}

function buildEducation(edu: ResumeJSON['education'], esc: (s: string) => string): string {
  return edu.map(e => {
    const lines: string[] = [];
    lines.push(`\\runsubsection{${esc(e.institution)}}`);
    if (e.degree)   lines.push(`\\descript{| ${esc(e.degree)}}`);
    const loc = [dateRange(e.start, e.end, esc), e.location ? esc(e.location) : ''].filter(Boolean).join(' | ');
    if (loc) lines.push(`\\location{${loc}}`);
    const extras: string[] = [];
    if (e.gpa) extras.push(`GPA: ${esc(e.gpa)}`);
    if (e.details?.length) extras.push(...e.details.map(esc));
    if (extras.length) lines.push(extras.join(' \\\\ '));
    lines.push('\\sectionsep');
    return lines.join('\n');
  }).join('\n\n');
}

function buildExperience(exp: ResumeJSON['experience'], esc: (s: string) => string): string {
  return exp.map(e => {
    const lines: string[] = [];
    lines.push(`\\runsubsection{${esc(e.company)}}`);
    if (e.role) lines.push(`\\descript{| ${esc(e.role)}}`);
    const loc = [dateRange(e.start, e.end, esc), e.location ? esc(e.location) : ''].filter(Boolean).join(' | ');
    if (loc) lines.push(`\\location{${loc}}`);
    if (e.bullets?.length) lines.push(bulletList(e.bullets, esc));
    lines.push('\\sectionsep');
    return lines.join('\n');
  }).join('\n\n');
}

function buildActivities(acts: ResumeJSON['activities'], esc: (s: string) => string): string {
  return acts.map(a => {
    const lines: string[] = [];
    lines.push(`\\runsubsection{${esc(a.name)}}`);
    if (a.role) lines.push(`\\descript{| ${esc(a.role)}}`);
    const loc = [dateRange(a.start, a.end, esc), a.location ? esc(a.location) : ''].filter(Boolean).join(' | ');
    if (loc) lines.push(`\\location{${loc}}`);
    if (a.bullets?.length) lines.push(bulletList(a.bullets, esc));
    lines.push('\\sectionsep');
    return lines.join('\n');
  }).join('\n\n');
}

function buildSkills(skills: ResumeJSON['skills'], esc: (s: string) => string): string {
  const categories: string[] = [];
  const order = ['finance', 'technical', 'languages'];
  const keys = [...order.filter(k => skills[k]?.length), ...Object.keys(skills).filter(k => !order.includes(k) && skills[k]?.length)];
  for (const key of keys) {
    const items = skills[key];
    if (!items?.length) continue;
    const label = key.charAt(0).toUpperCase() + key.slice(1);
    categories.push(`\\subsection{${esc(label)}}\n${items.map(esc).join(' \\\\ ')}\n\n\\sectionsep`);
  }
  return categories.join('\n\n');
}

function buildCerts(certs: string[], esc: (s: string) => string): string {
  if (!certs?.length) return '';
  return `\\section{Certifications}\n\n${certs.map(esc).join(' \\\\ ')}\n\n\\sectionsep`;
}

// ── Self-contained preamble (replaces .cls dependency) ────────────────────────
function preamble(variant: 'compact' | 'balanced', compiler: 'pdflatex' | 'xelatex'): string {
  const fontSize  = variant === 'compact' ? '9pt' : '10pt';
  const margins   = variant === 'compact'
    ? 'top=0.35in, bottom=0.35in, left=0.45in, right=0.45in'
    : 'top=0.45in, bottom=0.45in, left=0.5in, right=0.5in';
  const secSep    = variant === 'compact' ? '3pt' : '5pt';
  const bulletSep = variant === 'compact' ? '0pt' : '1pt';
  const bulletTop = variant === 'compact' ? '1pt' : '2pt';
  const nameSz    = variant === 'compact' ? '28' : '34';

  // pdflatex: use textcomp for currency symbols (€ → \texteuro{} etc.)
  // xelatex : keep Unicode natively — textcomp not required
  const encodingPackages = compiler === 'pdflatex'
    ? `\\usepackage[T1]{fontenc}
\\usepackage[utf8]{inputenc}
\\usepackage{textcomp}`
    : `\\usepackage{fontspec}`;

  return `\\documentclass[${fontSize},letterpaper]{article}

% ---- Packages (all inline — no external .cls required) ----
\\usepackage[${margins}]{geometry}
${encodingPackages}
\\usepackage[hidelinks]{hyperref}
\\usepackage{color}
\\usepackage[scaled=0.92]{helvet}
\\usepackage{fancyhdr}

\\renewcommand{\\familydefault}{\\sfdefault}
\\pagestyle{empty}
\\setlength{\\parindent}{0pt}
\\setlength{\\parskip}{0pt}

% ---- Colors ----
\\definecolor{bbgray}{RGB}{90,90,90}
\\definecolor{bblight}{RGB}{140,140,140}
\\definecolor{bbline}{RGB}{60,60,60}

% ---- Name / Header ----
\\newcommand{\\namesection}[3]{%
  \\begin{center}
    {\\fontsize{${nameSz}}{${Math.round(+nameSz * 1.06)}}\\selectfont\\bfseries #1\\ }%
    {\\fontsize{${nameSz}}{${Math.round(+nameSz * 1.06)}}\\selectfont\\mdseries #2}\\\\[3pt]%
    {\\color{bbgray}\\small #3}%
  \\end{center}
  {\\color{bbline}\\rule{\\linewidth}{0.5pt}}%
  \\vspace{4pt}%
}

% ---- Section headers ----
\\newcommand{\\bbsection}[1]{%
  \\vspace{6pt}%
  {\\fontsize{10}{12}\\selectfont\\bfseries\\MakeUppercase{#1}}%
  \\vspace{1pt}%
  {\\color{bbline}\\rule{\\linewidth}{0.4pt}}%
  \\vspace{2pt}%
}
\\renewcommand{\\section}[1]{\\bbsection{#1}}
\\renewcommand{\\subsection}[1]{%
  \\vspace{2pt}%
  {\\fontsize{8.5}{10}\\selectfont\\bfseries\\color{bbgray}\\MakeUppercase{#1}}\\\\[-2pt]%
}

% ---- Entry commands ----
\\newcommand{\\runsubsection}[1]{%
  {\\fontsize{10}{12}\\selectfont\\bfseries\\MakeUppercase{#1}}%
}
\\newcommand{\\descript}[1]{%
  {\\fontsize{9.5}{11}\\selectfont\\mdseries\\color{bbgray} #1}%
}
\\newcommand{\\location}[1]{%
  \\vspace{1pt}%
  {\\fontsize{8.5}{10}\\selectfont\\itshape\\color{bblight} #1}\\\\%
  \\vspace{1pt}%
}

% ---- Spacing ----
\\newcommand{\\sectionsep}{\\vspace{${secSep}}}

% ---- Tight bullet list ----
\\newenvironment{tightemize}{%
  \\vspace{-3pt}%
  \\begin{list}{\\textbullet}{%
    \\setlength{\\leftmargin}{10pt}%
    \\setlength{\\itemsep}{${bulletSep}}%
    \\setlength{\\parsep}{0pt}%
    \\setlength{\\topsep}{${bulletTop}}%
    \\fontsize{9}{10.5}\\selectfont%
  }%
}{%
  \\end{list}%
  \\vspace{-2pt}%
}`;
}

// ── Main export ──────────────────────────────────────────────────────────────
export function generateDeedyLatex(data: ResumeJSON, opts: GeneratorOptions): string {
  const variant  = opts.density === 'compact' ? 'compact' : 'balanced';
  const compiler = opts.compiler ?? 'pdflatex';
  const esc = makeEsc(compiler);

  const header = buildHeader(data.basics,          esc);
  const edu    = buildEducation(data.education  || [], esc);
  const exp    = buildExperience(data.experience || [], esc);
  const acts   = buildActivities(data.activities || [], esc);
  const skills = buildSkills(data.skills         || {}, esc);
  const certs  = buildCerts(data.certifications  || [], esc);

  return `${preamble(variant, compiler)}

\\begin{document}

%% ---- HEADER ----
${header}

%% ---- LEFT COLUMN (33%) ----
\\begin{minipage}[t]{0.33\\textwidth}

${skills ? `\\section{Skills}\n\n${skills}` : ''}

${certs}

\\end{minipage}
\\hfill
%% ---- RIGHT COLUMN (66%) ----
\\begin{minipage}[t]{0.66\\textwidth}

${edu ? `\\section{Education}\n\n${edu}` : ''}

${exp ? `\\section{Experience}\n\n${exp}` : ''}

${acts ? `\\section{Leadership \\& Activities}\n\n${acts}` : ''}

\\end{minipage}
\\end{document}
`;
}
