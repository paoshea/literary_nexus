import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export interface ResumeJSON {
  name: { first: string; last: string };
  contact: {
    location?: string;
    phone?: string;
    email?: string;
    linkedin?: string;
    website?: string;
  };
  education: Array<{
    institution: string;
    degree: string;
    dates: string;
    location?: string;
    notes?: string[];
    gpa?: string;
  }>;
  experience: Array<{
    company: string;
    role: string;
    dates: string;
    location?: string;
    bullets: string[];
  }>;
  activities: Array<{
    name: string;
    role?: string;
    dates?: string;
    location?: string;
    bullets?: string[];
  }>;
  skills: Record<string, string[]>;
  certifications: string[];
  languages?: Array<{ language: string; level: string }>;
}

// Escape all LaTeX special characters in user content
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
    // em-dash / en-dash
    .replace(/\u2014/g, '---')
    .replace(/\u2013/g, '--')
    .replace(/\u2018|\u2019/g, "'")
    .replace(/\u201C|\u201D/g, "''");
}

function escUrl(url: string): string {
  if (!url) return '';
  // URLs don't need full escaping — just percent-encode dangerous chars
  return url.replace(/#/g, '\\#').replace(/%/g, '\\%');
}

function buildContact(c: ResumeJSON['contact']): string {
  const parts: string[] = [];
  if (c.location) parts.push(esc(c.location));
  if (c.phone) parts.push(esc(c.phone));
  if (c.email) {
    parts.push(`\\href{mailto:${escUrl(c.email)}}{${esc(c.email)}}`);
  }
  if (c.linkedin) {
    const label = c.linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com\//i, '').replace(/\/$/, '');
    parts.push(`\\href{${escUrl(c.linkedin)}}{${esc(label) || 'LinkedIn'}}`);
  }
  if (c.website) {
    const label = c.website.replace(/^https?:\/\/(www\.)?/i, '').replace(/\/$/, '');
    parts.push(`\\href{${escUrl(c.website)}}{${esc(label)}}`);
  }
  return parts.join(' \\\\ ');
}

function buildBullets(bullets: string[]): string {
  if (!bullets || bullets.length === 0) return '';
  const items = bullets.map(b => `\\item ${esc(b)}`).join('\n');
  return `\\begin{tightemize}\n${items}\n\\end{tightemize}`;
}

function buildEducation(edu: ResumeJSON['education']): string {
  return edu.map(e => {
    const lines: string[] = [];
    lines.push(`\\runsubsection{${esc(e.institution)}}`);
    if (e.degree) lines.push(`\\descript{| ${esc(e.degree)}}`);
    const locStr = [e.dates, e.location].filter(Boolean).map(esc).join(' | ');
    if (locStr) lines.push(`\\location{${locStr}}`);
    const notes: string[] = [];
    if (e.gpa) notes.push(esc(e.gpa));
    if (e.notes && e.notes.length > 0) notes.push(...e.notes.map(esc));
    if (notes.length > 0) lines.push(notes.join(' \\\\ '));
    lines.push('\\sectionsep');
    return lines.join('\n');
  }).join('\n\n');
}

function buildExperience(exp: ResumeJSON['experience']): string {
  return exp.map(e => {
    const lines: string[] = [];
    lines.push(`\\runsubsection{${esc(e.company)}}`);
    if (e.role) lines.push(`\\descript{| ${esc(e.role)}}`);
    const locStr = [e.dates, e.location].filter(Boolean).map(esc).join(' | ');
    if (locStr) lines.push(`\\location{${locStr}}`);
    if (e.bullets && e.bullets.length > 0) lines.push(buildBullets(e.bullets));
    lines.push('\\sectionsep');
    return lines.join('\n');
  }).join('\n\n');
}

function buildActivities(acts: ResumeJSON['activities']): string {
  return acts.map(a => {
    const lines: string[] = [];
    lines.push(`\\runsubsection{${esc(a.name)}}`);
    if (a.role) lines.push(`\\descript{| ${esc(a.role)}}`);
    const locStr = [a.dates, a.location].filter(Boolean).map(esc).join(' | ');
    if (locStr) lines.push(`\\location{${locStr}}`);
    if (a.bullets && a.bullets.length > 0) lines.push(buildBullets(a.bullets));
    lines.push('\\sectionsep');
    return lines.join('\n');
  }).join('\n\n');
}

function buildSkills(skills: Record<string, string[]>): string {
  return Object.entries(skills).map(([cat, items]) => {
    if (!items || items.length === 0) return '';
    return `\\subsection{${esc(cat)}}\n${items.map(esc).join(' \\\\ ')}\n\n\\sectionsep`;
  }).filter(Boolean).join('\n\n');
}

function buildCertifications(certs: string[]): string {
  if (!certs || certs.length === 0) return '';
  return `\\section{Certifications}\n\n${certs.map(esc).join(' \\\\ ')}\n\n\\sectionsep`;
}

function buildLanguages(langs?: ResumeJSON['languages']): string {
  if (!langs || langs.length === 0) return '';
  const items = langs.map(l => `${esc(l.language)} (${esc(l.level)})`).join(' \\\\ ');
  return `\\section{Languages}\n\n${items}\n\n\\sectionsep`;
}

export function generateDeedyLatex(data: ResumeJSON): string {
  const clsPath = path.join(__dirname, 'latex-templates', 'bookbridge-cv.cls');

  const contact = buildContact(data.contact);
  const edu = buildEducation(data.education || []);
  const exp = buildExperience(data.experience || []);
  const acts = buildActivities(data.activities || []);
  const skills = buildSkills(data.skills || {});
  const certs = buildCertifications(data.certifications || []);
  const langs = buildLanguages(data.languages);

  const hasRightContent = edu || exp || acts;
  const hasLeftContent = skills || certs || langs;

  return `\\documentclass[]{bookbridge-cv}
\\usepackage{fancyhdr}
\\pagestyle{fancy}

\\begin{document}

%% ---- HEADER ----
\\namesection{${esc(data.name.first)}}{${esc(data.name.last)}}{
${contact}
}

%% ---- LEFT COLUMN (33%) ----
\\begin{minipage}[t]{0.33\\textwidth}

${skills ? `\\section{Skills}\n\n${skills}` : ''}

${certs}

${langs}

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
