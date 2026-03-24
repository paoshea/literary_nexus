/**
 * CV Studio regression test runner.
 *
 * Tests validateAndRepairResumeJSON against a fixed set of synthetic extracted
 * JSON payloads (derived from the corpus text files — the actual AI extraction
 * step is skipped so tests are deterministic and require no API key).
 *
 * Run with:  npx tsx server/cv-tests/regression.ts
 *
 * To update snapshots:  SNAPSHOT_UPDATE=1 npx tsx server/cv-tests/regression.ts
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { validateAndRepairResumeJSON, generateDeedyLatex } from '../cv-latex-generator.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const SNAPSHOT_DIR = path.join(__dirname, 'snapshots');
const UPDATE = process.env.SNAPSHOT_UPDATE === '1';

if (!fs.existsSync(SNAPSHOT_DIR)) fs.mkdirSync(SNAPSHOT_DIR, { recursive: true });

// ── Canonical synthetic inputs (deterministic, no AI required) ─────────────
// These represent what the AI extractor would produce for each corpus file.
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
            "Led equity research across Communications Services sector using DCF and comparable company analysis",
            "Managed a €50M+ simulated portfolio tracking MSCI benchmarks",
            "Delivered weekly sector pitches to a 12-person investment committee",
          ],
        },
        {
          company: 'IgniteXL Venture Capital',
          role: 'Investment Analyst Extern',
          start: 'Jun 2024', end: 'Aug 2024', location: 'Remote',
          bullets: [
            "Evaluated 30+ early-stage startups across fintech and SaaS verticals",
            "Prepared investment memos and presented recommendations to senior partners",
            "Built financial models to assess runway, CAC payback, and unit economics",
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
        { organization: 'Acme Corp', title: 'Senior Analyst', dates: '2021-2023', bullets: ["Led M&A deal for €120M acquisition", "Managed % budget variance", null, ""] },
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
      basics: { name: "Björn Åkesson-Lindqvist", email: 'bjorn@example.com', location: 'Stockholm, Sweden', linkedin: 'https://linkedin.com/in/björn-åkesson' },
      experience: [
        {
          company: 'Nordea Asset Management', role: 'Portfolio Manager', start: '2020', end: 'Present',
          bullets: [
            "Managed €2.5B fixed income portfolio — Sharpe ratio 1.4, α = 3.2%",
            "Reduced costs by 15% (~€50M p.a.) via automation",
            "Structured ≥100 OTC swaps p.a. worth >€500M",
            '"Best performer" award 2022 & 2023 (top 5% globally)',
          ],
        },
      ],
      education: [
        { institution: 'KTH Royal Institute of Technology', degree: 'M.Sc. Financial Mathematics', start: '2018', end: '2020' },
      ],
      skills: {
        technical: ['Python', 'R', 'MATLAB', 'QuantLib'],
        finance: ['Duration/Convexity', 'Yield Curve', 'MBS/ABS'],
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
        { company: 'Google', role: 'Software Engineer', dates: '2020-present', bullets: ["Built distributed systems handling 1M+ requests/day"] },
      ],
      education: [{ institution: 'MIT', degree: 'CS Degree', start: '2020' }],
      skills: { technical: 'Python, Go, Kubernetes' },
    },
  },

];

// ── Test runner ────────────────────────────────────────────────────────────────
let passed = 0;
let failed = 0;
const failures: string[] = [];

for (const tc of CASES) {
  process.stdout.write(`Testing: ${tc.label} ... `);
  try {
    const result = validateAndRepairResumeJSON(tc.raw);

    // Schema integrity checks (always run)
    if (!result.json.basics.name) throw new Error('Missing name');
    if (!Array.isArray(result.json.experience)) throw new Error('experience not array');
    if (!Array.isArray(result.json.education)) throw new Error('education not array');
    if (!Array.isArray(result.repairs)) throw new Error('repairs not array');
    if (!Array.isArray(result.warnings)) throw new Error('warnings not array');
    if (typeof result.json.skills !== 'object') throw new Error('skills not object');

    // Generate LaTeX and snapshot
    const latex = generateDeedyLatex(result.json, { density: 'balanced', onePage: true });
    if (!latex || latex.length < 200) throw new Error(`LaTeX suspiciously short (${latex.length} chars)`);

    const snapFile = path.join(SNAPSHOT_DIR, `${tc.id}.tex`);

    if (UPDATE || !fs.existsSync(snapFile)) {
      fs.writeFileSync(snapFile, latex, 'utf8');
      console.log(`SNAPSHOT SAVED (${latex.length} chars)`);
    } else {
      const existing = fs.readFileSync(snapFile, 'utf8');
      if (existing !== latex) {
        // Find first diff line for context
        const oldLines = existing.split('\n');
        const newLines = latex.split('\n');
        const diffLine = oldLines.findIndex((l, i) => l !== newLines[i]);
        throw new Error(`LaTeX snapshot mismatch at line ${diffLine + 1}:\n  was: ${oldLines[diffLine]}\n  now: ${newLines[diffLine]}`);
      }
      console.log(`OK (${result.repairs.length} repairs, ${result.warnings.length} warnings, ${latex.length} chars)`);
    }
    passed++;
  } catch (err: any) {
    console.log(`FAIL — ${err.message}`);
    failures.push(`[${tc.id}] ${err.message}`);
    failed++;
  }
}

console.log(`\n═══════════════════════════════════════════`);
console.log(`RESULT: ${passed} passed, ${failed} failed`);
if (failures.length) {
  console.log('\nFailures:');
  failures.forEach(f => console.log(`  ✗ ${f}`));
  process.exit(1);
}
