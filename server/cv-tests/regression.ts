/**
 * CV Studio regression test runner.
 *
 * Tests validateAndRepairResumeJSON + generateDeedyLatex against a fixed set of
 * synthetic extracted JSON payloads (AI extraction step is skipped so all tests
 * are deterministic and require no API key).
 *
 * Run with:  npx tsx server/cv-tests/regression.ts
 * Update snapshots:  SNAPSHOT_UPDATE=1 npx tsx server/cv-tests/regression.ts
 *
 * Snapshots:
 *   snapshots/<id>.tex   — full LaTeX output
 *   snapshots/<id>.json  — metadata: repairTypes, warnTypes, skillsOrder, fitStatus, counts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateAndRepairResumeJSON, generateDeedyLatex } from '../cv-latex-generator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_DIR = path.join(__dirname, 'snapshots');
const UPDATE = process.env.SNAPSHOT_UPDATE === '1';

if (!fs.existsSync(SNAPSHOT_DIR)) fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });

// ── Helpers ───────────────────────────────────────────────────────────────────
function metadataFor(result: ReturnType<typeof validateAndRepairResumeJSON>, fitStatus?: string | null) {
  return {
    fitStatus: fitStatus ?? null,
    repairTypes: [...new Set(result.repairs.map((r: any) => r.type))].sort(),
    warnTypes:   [...new Set(result.warnings.map((w: any) => w.type))].sort(),
    skillsOrder: Object.keys(result.json.skills ?? {}),
    expCount:    result.json.experience.length,
    eduCount:    result.json.education.length,
    bulletCounts: result.json.experience.map((e: any) => (e.bullets ?? []).length),
  };
}

// checkSnap saves/compares three files per test case:
//   <id>.tex         — full LaTeX output (render regression)
//   <id>.json        — summary metadata (semantic regression: repairs, warnings, ordering)
//   <id>.result.json — full validated/repaired ResumeJSON (parse regression: isolate parse vs render)
function checkSnap(id: string, tex: string, meta: object, resultJson: object): string | null {
  const texFile    = path.join(SNAPSHOT_DIR, `${id}.tex`);
  const metaFile   = path.join(SNAPSHOT_DIR, `${id}.json`);
  const resultFile = path.join(SNAPSHOT_DIR, `${id}.result.json`);

  if (UPDATE || !fs.existsSync(texFile)) {
    fs.writeFileSync(texFile,    tex,                            'utf8');
    fs.writeFileSync(metaFile,   JSON.stringify(meta,       null, 2), 'utf8');
    fs.writeFileSync(resultFile, JSON.stringify(resultJson, null, 2), 'utf8');
    return null; // no failure — saved
  }

  const oldTex    = fs.readFileSync(texFile,    'utf8');
  const oldMeta   = JSON.parse(fs.readFileSync(metaFile,   'utf8'));
  const oldResult = JSON.parse(fs.readFileSync(resultFile, 'utf8'));

  if (oldTex !== tex) {
    const oldL = oldTex.split('\n');
    const newL = tex.split('\n');
    const i    = oldL.findIndex((l, idx) => l !== newL[idx]);
    return `LaTeX snapshot mismatch at line ${i + 1}:\n  was: ${oldL[i]}\n  now: ${newL[i]}`;
  }

  const metaStr    = JSON.stringify(meta,       null, 2);
  const oldMetaStr = JSON.stringify(oldMeta,    null, 2);
  if (metaStr !== oldMetaStr) {
    return `Metadata snapshot mismatch:\n  was: ${oldMetaStr}\n  now: ${metaStr}`;
  }

  const resultStr    = JSON.stringify(resultJson, null, 2);
  const oldResultStr = JSON.stringify(oldResult,  null, 2);
  if (resultStr !== oldResultStr) {
    // Find first differing key for context
    const oldKeys = Object.keys(oldResult);
    for (const k of oldKeys) {
      const a = JSON.stringify((oldResult as any)[k]);
      const b = JSON.stringify((resultJson as any)[k]);
      if (a !== b) return `ResumeJSON snapshot mismatch at key "${k}":\n  was: ${a?.slice(0, 120)}\n  now: ${b?.slice(0, 120)}`;
    }
    return `ResumeJSON snapshot mismatch (new keys added or ordering changed):\n  was: ${oldResultStr.slice(0, 200)}\n  now: ${resultStr.slice(0, 200)}`;
  }

  return null;
}

// ── Test helpers ──────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;
const failures: string[] = [];

function run(label: string, fn: () => void) {
  process.stdout.write(`Testing: ${label} ... `);
  try {
    fn();
    console.log('OK');
    passed++;
  } catch (err: any) {
    console.log(`FAIL — ${err.message}`);
    failures.push(`[${label}] ${err.message}`);
    failed++;
  }
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(msg);
}

function assertContains(arr: string[], val: string) {
  if (!arr.includes(val)) throw new Error(`Expected "${val}" in [${arr.join(', ')}]`);
}

// ── Snapshot test cases ───────────────────────────────────────────────────────
const CASES: Array<{ id: string; label: string; raw: any }> = [

  {
    id: 'linkedin-clean',
    label: '01 LinkedIn paste — clean extraction',
    raw: {
      basics: {
        name: "Aidan Timothy O'Shea",
        location: 'Dublin, Ireland',
        phone: '+353 87 123 4567',
        email: 'aidan.oshea@gmail.com',
        linkedin: 'https://linkedin.com/in/aidanoshea1',
      },
      experience: [
        {
          company: 'UCD Student Managed Fund',
          role: 'Assistant Portfolio Manager',
          start: 'Jan 2025', end: 'Present', location: 'Dublin, Ireland',
          bullets: [
            'Led equity research across Communications Services sector using DCF and comparable company analysis',
            'Managed a €50M+ simulated portfolio tracking MSCI benchmarks',
            'Delivered weekly sector pitches to a 12-person investment committee',
          ],
        },
        {
          company: 'IgniteXL Venture Capital',
          role: 'Investment Analyst Extern',
          start: 'Jun 2024', end: 'Aug 2024', location: 'Remote',
          bullets: [
            'Evaluated 30+ early-stage startups across fintech and SaaS verticals',
            'Prepared investment memos and presented recommendations to senior partners',
            'Built financial models to assess runway, CAC payback, and unit economics',
          ],
        },
      ],
      education: [
        { institution: 'University College Dublin', degree: 'MSc Finance (International)', start: 'Sep 2025', end: 'Jun 2026', gpa: '3.8/4.0' },
        { institution: 'University of Navarra', degree: 'BBA Business & Finance', start: 'Sep 2021', end: 'Jun 2025', gpa: '7.7/10' },
      ],
      skills: {
        finance: ['DCF', 'LBO', 'Comparable Company Analysis', 'Merger Modelling'],
        technical: ['Excel', 'Bloomberg Terminal', 'Power BI', 'Python', 'R', 'SQL'],
        languages: ['English (Native)', 'Spanish (Fluent)', 'French (Conversational)'],
      },
      certifications: ['CFA Level I Candidate (June 2025 exam)', 'Bloomberg Market Concepts (BMC)'],
    },
  },

  {
    id: 'legacy-keys',
    label: '02 Legacy key aliasing (organization/title/school/dates/certificates)',
    raw: {
      basics: { name: 'José Muñoz García', email: 'jose.munoz@email.com', location: 'Madrid 28001' },
      experience: [
        { organization: 'Acme Corp', title: 'Senior Analyst', dates: '2021-2023', bullets: ['Led M&A deal for €120M acquisition', 'Managed % budget variance', null, ''] },
        { organization: 'Bank of Spain', title: 'Junior Analyst', dates: '2019-2021', responsibilities: ['Built DCF models', 'Prepared board reports'] },
      ],
      education: [
        { school: 'IE Business School', degree: 'MBA', dates: '2018-2019' },
        { school: 'Universidad Complutense', degree: 'Licenciatura Economics', dates: '2013-2018' },
      ],
      skills: { finance: 'DCF, LBO, M&A advisory, Valuation', technical: 'Python; SQL; R; Tableau' },
      certificates: ['CFA Level II Candidate'],
    },
  },

  {
    id: 'special-chars',
    label: '03 Special characters — apostrophes, diacritics, currency, percent',
    raw: {
      basics: { name: 'Björn Åkesson-Lindqvist', email: 'bjorn@example.com', location: 'Stockholm, Sweden', linkedin: 'https://linkedin.com/in/björn-åkesson' },
      experience: [
        {
          company: 'Nordea Asset Management', role: 'Portfolio Manager', start: '2020', end: 'Present',
          bullets: [
            'Managed €2.5B fixed income portfolio — Sharpe ratio 1.4, α = 3.2%',
            'Reduced costs by 15% (~€50M p.a.) via automation',
            'Structured ≥100 OTC swaps p.a. worth >€500M',
            '"Best performer" award 2022 & 2023 (top 5% globally)',
          ],
        },
      ],
      education: [
        { institution: 'KTH Royal Institute of Technology', degree: 'M.Sc. Financial Mathematics', start: '2018', end: '2020' },
      ],
      skills: {
        technical: ['Python', 'R', 'MATLAB', 'QuantLib'],
        finance:   ['Duration/Convexity', 'Yield Curve', 'MBS/ABS'],
        languages: ['Swedish (native)', 'English (C2)', 'German (B2)'],
      },
    },
  },

  {
    id: 'minimal',
    label: '05 Minimal input — name + one job + education only',
    raw: {
      basics: { name: 'John Smith', email: 'john@example.com' },
      experience: [
        { company: 'Google', role: 'Software Engineer', dates: '2020-present', bullets: ['Built distributed systems handling 1M+ requests/day'] },
      ],
      education: [{ institution: 'MIT', degree: 'CS Degree', start: '2020' }],
      skills: { technical: 'Python, Go, Kubernetes' },
    },
  },

];

// Run snapshot cases
for (const tc of CASES) {
  run(tc.label, () => {
    const result = validateAndRepairResumeJSON(tc.raw);

    // Schema integrity
    assert(!!result.json.basics.name,              'Missing name');
    assert(Array.isArray(result.json.experience),  'experience not array');
    assert(Array.isArray(result.json.education),   'education not array');
    assert(Array.isArray(result.repairs),           'repairs not array');
    assert(Array.isArray(result.warnings),          'warnings not array');
    assert(typeof result.json.skills === 'object', 'skills not object');

    const latex = generateDeedyLatex(result.json, { density: 'balanced', onePage: true });
    assert(latex.length >= 200, `LaTeX suspiciously short (${latex.length} chars)`);

    const meta  = metadataFor(result);
    const snapErr = checkSnap(tc.id, latex, meta, result.json);

    if (UPDATE || !snapErr) {
      if (UPDATE) process.stdout.write(`[SNAP SAVED ${latex.length}ch] `);
    } else {
      throw new Error(snapErr);
    }
  });
}

// ── E2E: ugly-input end-to-end roundtrip ─────────────────────────────────────
// Covers: duplicate experience sections, null/empty bullets, legacy key aliasing,
// comma-separated skill strings, combined date strings, certificates → certifications,
// and verifies deterministic re-compilation on second call.

const UGLY_INPUT = {
  basics: {
    name: "Sarah O'Connor",
    email: 'sarah@ocr.ie',
    location: 'Dublin',
    phone: '+353 87 999 0000',
    linkedin: 'https://linkedin.com/in/sarahoc',
  },
  // Duplicate experience key — validator should accept first and ignore duplicate later
  experience: [
    {
      organization: 'Deloitte Ireland',
      title: 'Consultant',
      dates: 'November 2019–present',          // combined date string (date_inferred warning expected)
      bullets: [
        'Delivered 20+ projects in financial services & tech sectors',
        null,                                   // null bullet — dropped
        '',                                     // empty string bullet — dropped
        'Project budgets ranging £50K–£2M',
      ],
    },
    {
      company: 'McKinsey & Company',
      role: 'Business Analyst',
      start: '2021/06', end: '2022/12',
      bullets: ['Led workstreams across 5 client engagements'],
    },
  ],
  education: [
    { school: 'Trinity College Dublin', degree: 'BA Economics', dates: '2016-2019' },
    { institution: 'University College Cork', degree: 'HDip Data Analytics', start: 'Sep 2020', end: 'Jun 2021' },
  ],
  // Comma-separated skill strings — string_split repairs expected
  skills: {
    consulting: 'Hypothesis-driven problem solving, stakeholder management',
    technical: 'Excel, PowerPoint, Tableau, SQL, Python',
    languages: ['English (Native)', 'Irish (Conversational)'],
  },
  // Both legacy 'certificates' key and correct 'certifications' key present — should be merged/aliased
  certificates: [
    'Chartered Financial Analyst (CFA) Level II Candidate',
    'Google Data Analytics Professional Certificate',
  ],
  activities: [
    {
      name: 'UCD Finance Society',
      role: 'President',
      start: '2017', end: '2019',
      bullets: ['Organised 12 events with combined attendance of 800+ students'],
    },
  ],
};

run('06 Ugly-input E2E — full loop determinism + repair assertions', () => {
  const r1 = validateAndRepairResumeJSON(UGLY_INPUT);

  // ── Structural integrity ──────────────────────────────────────────────────
  assert(r1.json.basics.name === "Sarah O'Connor", 'name not preserved');
  assert(r1.json.experience.length === 2,  'expected 2 experience entries');
  assert(r1.json.education.length   === 2, 'expected 2 education entries');

  // ── Null / empty bullets dropped ─────────────────────────────────────────
  const deloitteBullets = r1.json.experience[0].bullets ?? [];
  assert(deloitteBullets.every((b: any) => b !== null && b !== ''), 'null/empty bullets not dropped');
  assert(deloitteBullets.length === 2, `expected 2 valid bullets from Deloitte, got ${deloitteBullets.length}`);

  // ── Repair types ─────────────────────────────────────────────────────────
  const repairTypes = r1.repairs.map((r: any) => r.type);
  assertContains(repairTypes, 'key_mapped');        // organization/title/school → company/role/institution
  assertContains(repairTypes, 'dates_extracted');   // combined date string split
  assertContains(repairTypes, 'dropped_empty');     // null/empty bullets removed
  assertContains(repairTypes, 'string_split');      // comma/semicolon skill strings split
  assertContains(repairTypes, 'key_remapped');      // certificates → certifications

  // ── Warning types ─────────────────────────────────────────────────────────
  const warnTypes = r1.warnings.map((w: any) => w.type);
  assertContains(warnTypes, 'date_inferred');       // ambiguous combined date string

  // ── Skills canonical ordering: priority keys first, then non-priority alphabetically ──
  // Priority order: finance → technical → languages (only present ones are used)
  // Non-priority keys (e.g. 'consulting') come last, sorted alphabetically
  const skillKeys = Object.keys(r1.json.skills);
  const techIdx  = skillKeys.indexOf('technical');
  const langIdx  = skillKeys.indexOf('languages');
  const consulIdx = skillKeys.indexOf('consulting');
  assert(techIdx  !== -1, 'technical skill key missing');
  assert(langIdx  !== -1, 'languages skill key missing');
  assert(consulIdx !== -1, 'consulting skill key missing');
  // Priority keys must precede non-priority keys
  assert(techIdx  < consulIdx, `technical (${techIdx}) must come before consulting (${consulIdx})`);
  assert(langIdx  < consulIdx, `languages (${langIdx}) must come before consulting (${consulIdx})`);
  // technical before languages (both in priority group, finance-priority ordering)
  assert(techIdx  < langIdx,   `technical (${techIdx}) must come before languages (${langIdx})`);

  // ── Certifications aliased from 'certificates' ───────────────────────────
  assert(Array.isArray(r1.json.certifications) && r1.json.certifications.length >= 1, 'certifications not aliased');

  // ── Deterministic LaTeX: two calls produce identical output ───────────────
  const opts = { density: 'balanced' as const, onePage: true };
  const tex1 = generateDeedyLatex(r1.json, opts);
  const tex2 = generateDeedyLatex(r1.json, opts);
  assert(tex1 === tex2, 'generateDeedyLatex is not deterministic — output changed between two identical calls');
  assert(tex1.length >= 200, `LaTeX suspiciously short (${tex1.length} chars)`);

  // ── Second validate call is also stable (review→recompile roundtrip) ──────
  const r2 = validateAndRepairResumeJSON(r1.json as any);   // feed repaired JSON back in
  const tex3 = generateDeedyLatex(r2.json, opts);
  assert(tex1 === tex3, 'Recompile roundtrip changed LaTeX — not idempotent after repair');

  // ── Snapshot ──────────────────────────────────────────────────────────────
  const meta    = metadataFor(r1);
  const snapErr = checkSnap('ugly-e2e', tex1, meta, r1.json);
  if (!UPDATE && snapErr) throw new Error(snapErr);
  if (UPDATE) process.stdout.write(`[SNAP SAVED ${tex1.length}ch] `);
});

// ── Results ───────────────────────────────────────────────────────────────────
console.log(`\n═══════════════════════════════════════════`);
console.log(`RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log('\nFailures:');
  failures.forEach(f => console.log(`  ✗ ${f}`));
  process.exit(1);
}
