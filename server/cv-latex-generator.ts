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

export interface GeneratorOptions {
  density: 'compact' | 'balanced';
  onePage: boolean;
}

// ── Pre-sanitize raw user input before sending to AI ──────────────────────────
// Goal: normalize for cleanliness and strip dangerous LaTeX patterns.
// IMPORTANT: Do NOT strip meaningful characters:
//   • ASCII apostrophes  '  (O'Shea, D'Amico)
//   • Latin diacritics   é, ñ, ü, ç, ó, Ø, Å (José, Muñoz, O'Shea)
//   • Euro/currency      €, £, ¥ — these survive here; esc() handles them at render
//   • Smart apostrophes  '\u2018\u2019 — normalized to plain ' not stripped
// Only remove: dangerous LaTeX commands, weird control bullets, non-breaking spaces.
export function sanitizeRawInput(raw: string): string {
  return raw
    // strip explicit LaTeX command patterns that shouldn't appear in a CV paste
    .replace(/\\(?:usepackage|input|include|def|let|newcommand|renewcommand|documentclass|begin|end|write18|immediate|special|openout|closeout|read|newread|newwrite)\b[^\n]*/gi, '')
    // normalize unicode bullet/list markers to plain hyphen
    .replace(/[•·‣⁃◦▪▸▶→]/g, '-')
    // normalize non-breaking space and zero-width characters
    .replace(/[\u00A0\u200B\u200C\u200D\uFEFF]/g, ' ')
    // normalize em/en dash to ASCII equivalents (for cleaner AI extraction)
    .replace(/[\u2014\u2015]/g, ' -- ')
    .replace(/\u2013/g, '-')
    // normalize curly/smart quotes to their ASCII equivalents
    // NOTE: \u2018/\u2019 (smart apostrophes) → ' preserves O'Shea, D'Amico correctly
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    // collapse excessive whitespace (but not newlines — structure matters for parsing)
    .replace(/[ \t]{4,}/g, '   ')
    // remove duplicate blank lines
    .replace(/\n{4,}/g, '\n\n\n')
    .trim();
}

// ── LaTeX character escaping — applied ONLY at JSON→template render stage ──────
// ASCII apostrophe ' is safe in LaTeX text and is NOT escaped.
// Latin diacritics (é, ñ, ü, etc.) are safe with utf8 inputenc + T1 fontenc.
// Currency symbols: € → \texteuro{} (textcomp), £ → \pounds{}, others safe.
function esc(s: string): string {
  if (!s) return '';
  return s
    // 1. Backslash first (must be first to avoid double-escaping)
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
    // 3. Quotes — double quotes become '' (LaTeX close-quote pair)
    .replace(/"/g, "''")
    // 4. Dash normalization (these are safe as LaTeX ligatures)
    .replace(/\u2014/g, '---')
    .replace(/\u2013/g, '--')
    // 5. Smart quotes → straight (safe in LaTeX)
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, "''")
    // 6. Currency symbols — require textcomp or font support
    .replace(/€/g, '\\texteuro{}')
    .replace(/£/g, '\\pounds{}')
    .replace(/¥/g, '\\textyen{}')
    // 7. Safety net: strip any residual LaTeX control commands from user content
    .replace(/\\(?:usepackage|input|include|def|let|newcommand|renewcommand|write18|special)\b[^}]*/gi, '');
}

// ── Strict schema validation with auto-repair ──────────────────────────────────
// Repair > reject: fixes common AI output issues before rendering.
// Only throws if completely unrecoverable (no name at all).
export function validateAndRepairResumeJSON(raw: any): ResumeJSON {
  if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
    throw new Error('Model returned malformed JSON — not an object.');
  }

  const S  = 200;  // max string length
  const BL = 160;  // max bullet length
  const SK = 60;   // max skill item length

  const str  = (v: any, max = S)  => typeof v === 'string' ? v.slice(0, max) : (v != null ? String(v).slice(0, max) : '');
  const arr  = (v: any)            => Array.isArray(v) ? v : [];
  const strs = (v: any, max = BL) => arr(v).filter((s: any) => s != null).map((s: any) => str(s, max)).filter(Boolean);

  // ── basics ──
  const b = (raw.basics && typeof raw.basics === 'object' && !Array.isArray(raw.basics)) ? raw.basics : {};
  const name = str(b.name || raw.name || '').trim();
  if (!name) throw new Error('Could not extract a name — please include your full name in the pasted content.');

  const basics = {
    name,
    location:  str(b.location),
    phone:     str(b.phone, 30),
    email:     str(b.email, 100),
    linkedin:  str(b.linkedin, 300),
    website:   str(b.website, 300),
  };

  // ── education ──
  const education = arr(raw.education).filter((e: any) => e && typeof e === 'object').map((e: any) => ({
    institution: str(e.institution) || '[Institution]',
    degree:      str(e.degree),
    location:    str(e.location),
    start:       str(e.start  || e.dates || '', 20),
    end:         str(e.end    || '',           20),
    gpa:         str(e.gpa    || '',           20),
    details:     strs(e.details || e.notes),
  }));

  // ── experience ──
  const experience = arr(raw.experience).filter((e: any) => e && typeof e === 'object').map((e: any) => ({
    company:  str(e.company || e.organization) || '[Company]',
    role:     str(e.role    || e.title)        || '[Role]',
    location: str(e.location),
    start:    str(e.start || e.dates || '', 20),
    end:      str(e.end   || '',           20),
    bullets:  strs(e.bullets || e.responsibilities),
  }));

  // ── activities ──
  const activities = arr(raw.activities).filter((a: any) => a && typeof a === 'object').map((a: any) => ({
    name:     str(a.name  || a.organization) || '[Activity]',
    role:     str(a.role  || a.title),
    location: str(a.location),
    start:    str(a.start || a.dates || '', 20),
    end:      str(a.end   || '',           20),
    bullets:  strs(a.bullets || a.responsibilities),
  }));

  // ── skills ──
  const rawSkills = (raw.skills && typeof raw.skills === 'object' && !Array.isArray(raw.skills)) ? raw.skills : {};
  const skills: Record<string, string[]> = {};
  for (const [k, v] of Object.entries(rawSkills)) {
    if (Array.isArray(v)) skills[k] = strs(v, SK);
    else if (typeof v === 'string' && v) skills[k] = v.split(/[,;]/).map(s => s.trim()).filter(Boolean);
  }

  // ── certifications ──
  const certifications = strs(raw.certifications || raw.certificates, S);

  return { basics, education, experience, activities, skills, certifications };
}

function escUrl(url: string): string {
  if (!url) return '';
  return url.replace(/#/g, '\\#').replace(/%/g, '\\%').replace(/_/g, '\\_');
}

// ── Section builders ────────────────────────────────────────────────────────────
function dateRange(start?: string, end?: string): string {
  if (!start && !end) return '';
  if (start && end) return `${esc(start)} -- ${esc(end)}`;
  return esc(start || end || '');
}

function buildHeader(b: ResumeJSON['basics']): string {
  const nameParts = b.name.trim().split(/\s+/);
  const lastName = nameParts.pop() || '';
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

function bullets(items: string[]): string {
  if (!items || items.length === 0) return '';
  return `\\begin{tightemize}\n${items.map(b => `  \\item ${esc(b)}`).join('\n')}\n\\end{tightemize}`;
}

function buildEducation(edu: ResumeJSON['education']): string {
  return edu.map(e => {
    const lines: string[] = [];
    lines.push(`\\runsubsection{${esc(e.institution)}}`);
    if (e.degree) lines.push(`\\descript{| ${esc(e.degree)}}`);
    const loc = [dateRange(e.start, e.end), e.location].filter(Boolean).join(' | ');
    if (loc) lines.push(`\\location{${loc}}`);
    const extras: string[] = [];
    if (e.gpa) extras.push(`GPA: ${esc(e.gpa)}`);
    if (e.details) extras.push(...e.details.map(esc));
    if (extras.length) lines.push(extras.join(' \\\\ '));
    lines.push('\\sectionsep');
    return lines.join('\n');
  }).join('\n\n');
}

function buildExperience(exp: ResumeJSON['experience']): string {
  return exp.map(e => {
    const lines: string[] = [];
    lines.push(`\\runsubsection{${esc(e.company)}}`);
    if (e.role) lines.push(`\\descript{| ${esc(e.role)}}`);
    const loc = [dateRange(e.start, e.end), e.location].filter(Boolean).join(' | ');
    if (loc) lines.push(`\\location{${loc}}`);
    if (e.bullets?.length) lines.push(bullets(e.bullets));
    lines.push('\\sectionsep');
    return lines.join('\n');
  }).join('\n\n');
}

function buildActivities(acts: ResumeJSON['activities']): string {
  return acts.map(a => {
    const lines: string[] = [];
    lines.push(`\\runsubsection{${esc(a.name)}}`);
    if (a.role) lines.push(`\\descript{| ${esc(a.role)}}`);
    const loc = [dateRange(a.start, a.end), a.location].filter(Boolean).join(' | ');
    if (loc) lines.push(`\\location{${loc}}`);
    if (a.bullets?.length) lines.push(bullets(a.bullets));
    lines.push('\\sectionsep');
    return lines.join('\n');
  }).join('\n\n');
}

function buildSkills(skills: ResumeJSON['skills']): string {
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

function buildCerts(certs: string[]): string {
  if (!certs?.length) return '';
  return `\\section{Certifications}\n\n${certs.map(esc).join(' \\\\ ')}\n\n\\sectionsep`;
}

// ── Self-contained preamble (replaces .cls dependency) ────────────────────────
// Two variants differ in: font size, margins, sectionsep, bullet spacing.
function preamble(variant: 'compact' | 'balanced'): string {
  const fontSize  = variant === 'compact' ? '9pt' : '10pt';
  const margins   = variant === 'compact'
    ? 'top=0.35in, bottom=0.35in, left=0.45in, right=0.45in'
    : 'top=0.45in, bottom=0.45in, left=0.5in, right=0.5in';
  const secSep    = variant === 'compact' ? '3pt' : '5pt';
  const bulletSep = variant === 'compact' ? '0pt' : '1pt';
  const bulletTop = variant === 'compact' ? '1pt' : '2pt';
  const nameSz    = variant === 'compact' ? '28' : '34';

  return `\\documentclass[${fontSize},letterpaper]{article}

% ---- Packages (all inline — no external .cls required) ----
\\usepackage[${margins}]{geometry}
\\usepackage[T1]{fontenc}
\\usepackage[utf8]{inputenc}
\\usepackage[hidelinks]{hyperref}
\\usepackage{color}
\\usepackage[scaled=0.92]{helvet}
\\usepackage{textcomp}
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
  const variant = opts.density === 'compact' ? 'compact' : 'balanced';

  const header = buildHeader(data.basics);
  const edu    = buildEducation(data.education  || []);
  const exp    = buildExperience(data.experience || []);
  const acts   = buildActivities(data.activities || []);
  const skills = buildSkills(data.skills         || {});
  const certs  = buildCerts(data.certifications  || []);

  return `${preamble(variant)}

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
