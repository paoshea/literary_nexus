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
// Strips LaTeX injection patterns from raw text BEFORE it ever reaches the AI.
export function sanitizeRawInput(raw: string): string {
  return raw
    // strip any LaTeX command-like sequences (anything starting with backslash + letters)
    .replace(/\\(?:usepackage|input|include|def|let|newcommand|renewcommand|documentclass|begin|end|write18|immediate|special|openout|closeout|read|newread|newwrite)\b[^\n]*/gi, '')
    // strip percent-encoded shell attempts
    .replace(/%20%7C%20/g, ' | ')
    // normalize unicode bullets to ASCII
    .replace(/[•·‣⁃◦▪▸]/g, '-')
    // normalize non-breaking spaces
    .replace(/\u00A0/g, ' ')
    // normalize em-dash / en-dash to plain
    .replace(/[\u2014\u2015]/g, '--')
    .replace(/\u2013/g, '-')
    // normalize curly quotes to straight
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, '"')
    // collapse excessive whitespace
    .replace(/[ \t]{3,}/g, '  ')
    .trim();
}

// ── LaTeX character escaping (mandatory for all user-sourced strings) ──────────
function esc(s: string): string {
  if (!s) return '';
  return s
    .replace(/\\/g, '\\textbackslash{}')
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
    .replace(/"/g, "''")
    .replace(/\u2014/g, '---')
    .replace(/\u2013/g, '--')
    .replace(/[\u2018\u2019]/g, "'")
    .replace(/[\u201C\u201D]/g, "''")
    // strip any residual backslash-command that slipped through (safety net)
    .replace(/\\(?:usepackage|input|include|def|let|newcommand|renewcommand|write18|special)\b[^}]*/gi, '');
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
