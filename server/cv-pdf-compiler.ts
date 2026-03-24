import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PDF_OUT_DIR = path.join(process.cwd(), 'tmp', 'cv-pdfs');
const ZIP_OUT_DIR = path.join(process.cwd(), 'tmp', 'cv-zips');

// Ensure output directories exist
for (const dir of [PDF_OUT_DIR, ZIP_OUT_DIR]) {
  if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
}

export interface CompileResult {
  success: boolean;
  pdfPath?: string;
  pdfId?: string;
  error?: string;
  log?: string;
}

export interface ZipResult {
  success: boolean;
  zipPath?: string;
  zipId?: string;
  error?: string;
}

// ── Compiler configuration ─────────────────────────────────────────────────────
// Explicitly locked to pdflatex — xelatex is not currently available in this
// environment. Changing this value requires updating makeEsc() in cv-latex-generator
// AND regenerating all regression snapshots (SNAPSHOT_UPDATE=1).
const CV_COMPILER = 'pdflatex' as const;

// Compile self-contained LaTeX to PDF.
// No external .cls needed — the generator now produces a fully inline preamble.
// reqId is a short hex string that links all log lines for a single user request together.
// If the caller does not supply one, we generate one here (so logs are still correlated).
export async function compileLatexToPdf(latex: string, userId: string, reqId?: string): Promise<CompileResult> {
  const rid     = reqId ?? crypto.randomBytes(4).toString('hex');
  const id      = `${userId}-${crypto.randomBytes(6).toString('hex')}`;
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), `cv-${id}-`));
  const t0      = Date.now();

  console.log(`[CV Compiler] START  req=${rid} compiler=${CV_COMPILER} user=${userId.slice(0, 8)} chars=${latex.length}`);

  try {
    const texFile = path.join(workDir, 'cv.tex');
    fs.writeFileSync(texFile, latex, 'utf8');

    // Two-pass compile for cross-references; -halt-on-error gives cleaner log output
    const cmd = `${CV_COMPILER} -interaction=nonstopmode -halt-on-error -output-directory=${workDir} ${texFile}`;

    let log = '';
    try {
      log = execSync(cmd, { timeout: 30000, encoding: 'utf8', stdio: 'pipe' });
      // Second pass for any references
      execSync(cmd, { timeout: 30000, encoding: 'utf8', stdio: 'pipe' });
    } catch (err: any) {
      log = err.stdout || err.stderr || err.message || '';
    }

    const compiledPdf = path.join(workDir, 'cv.pdf');

    if (!fs.existsSync(compiledPdf)) {
      const errorLines = log.split('\n')
        .filter(l => l.startsWith('!') || l.toLowerCase().includes('error'))
        .slice(0, 6)
        .join('\n');
      console.warn(`[CV Compiler] FAIL   req=${rid} compiler=${CV_COMPILER} user=${userId.slice(0, 8)} elapsed=${Date.now() - t0}ms error="${errorLines.split('\n')[0]}"`);
      return { success: false, error: errorLines || 'Compilation failed — see LaTeX code for details', log };
    }

    const outFileName = `${id}.pdf`;
    const outPath     = path.join(PDF_OUT_DIR, outFileName);
    fs.copyFileSync(compiledPdf, outPath);
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}

    const pdfKb = Math.round(fs.statSync(outPath).size / 1024);
    console.log(`[CV Compiler] OK     req=${rid} compiler=${CV_COMPILER} user=${userId.slice(0, 8)} file=${outFileName} size=${pdfKb}KB elapsed=${Date.now() - t0}ms`);

    return { success: true, pdfPath: outPath, pdfId: outFileName };
  } catch (error: any) {
    console.warn(`[CV Compiler] ERROR  req=${rid} compiler=${CV_COMPILER} user=${userId.slice(0, 8)} elapsed=${Date.now() - t0}ms msg="${error.message}"`);
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}
    return { success: false, error: error.message };
  }
}

// Build a downloadable Overleaf-compatible ZIP using jszip (no system zip binary needed).
export async function exportOverleafZip(latex: string, userId: string): Promise<ZipResult> {
  const id = `${userId}-${crypto.randomBytes(6).toString('hex')}`;
  try {
    const JSZip = (await import('jszip')).default;
    const zip = new JSZip();

    zip.file('main.tex', latex);
    zip.file('README.txt',
      'BookBridge CV Export\n' +
      '====================\n' +
      'Open main.tex in Overleaf or compile locally with:\n' +
      '  pdflatex main.tex\n\n' +
      'No external .cls or package files are needed — all layout\n' +
      'commands are defined inline in the document preamble.\n'
    );

    const zipBuffer = await zip.generateAsync({ type: 'nodebuffer', compression: 'DEFLATE' });
    const outFileName = `cv-${id}.zip`;
    const outPath = path.join(ZIP_OUT_DIR, outFileName);
    fs.writeFileSync(outPath, zipBuffer);

    return { success: true, zipPath: outPath, zipId: outFileName };
  } catch (error: any) {
    return { success: false, error: error.message };
  }
}

export function getPdfPath(pdfId: string): string | null {
  const p = path.join(PDF_OUT_DIR, path.basename(pdfId));
  return fs.existsSync(p) ? p : null;
}

export function getZipPath(zipId: string): string | null {
  const p = path.join(ZIP_OUT_DIR, path.basename(zipId));
  return fs.existsSync(p) ? p : null;
}

// ── Artifact retention policy ────────────────────────────────────────────────
// Max age for PDFs/ZIPs: 2 hours.  Max age for stale temp compile dirs: 1 hour.
// cleanOldArtifacts() is called by the scheduler in server/index.ts every 30 min.
const PDF_MAX_AGE_MS  = 2 * 60 * 60 * 1000;   // 2 hours
const ZIP_MAX_AGE_MS  = 2 * 60 * 60 * 1000;   // 2 hours
const TMPDIR_MAX_AGE_MS = 60 * 60 * 1000;     // 1 hour (catches crash-left dirs)

export function cleanOldArtifacts(): void {
  const now   = Date.now();
  const t0    = now;
  let pdfsRemoved  = 0;
  let zipsRemoved  = 0;
  let dirsRemoved  = 0;
  let oldestAgeMs  = 0;     // age of the single oldest artifact deleted

  const trackAge = (mtimeMs: number) => {
    const age = now - mtimeMs;
    if (age > oldestAgeMs) oldestAgeMs = age;
  };

  // PDFs
  try {
    for (const f of fs.readdirSync(PDF_OUT_DIR)) {
      if (!f.endsWith('.pdf')) continue;
      const fp = path.join(PDF_OUT_DIR, f);
      try {
        const stat = fs.statSync(fp);
        if (now - stat.mtimeMs > PDF_MAX_AGE_MS) {
          trackAge(stat.mtimeMs);
          fs.unlinkSync(fp);
          pdfsRemoved++;
        }
      } catch {}
    }
  } catch {}

  // ZIPs
  try {
    for (const f of fs.readdirSync(ZIP_OUT_DIR)) {
      if (!f.endsWith('.zip')) continue;
      const fp = path.join(ZIP_OUT_DIR, f);
      try {
        const stat = fs.statSync(fp);
        if (now - stat.mtimeMs > ZIP_MAX_AGE_MS) {
          trackAge(stat.mtimeMs);
          fs.unlinkSync(fp);
          zipsRemoved++;
        }
      } catch {}
    }
  } catch {}

  // Stale pdflatex temp compile directories (cv-<id>-XXXXXX pattern in os.tmpdir())
  // These are normally removed on success/failure but can linger if the process crashed.
  try {
    const tmpBase = os.tmpdir();
    for (const entry of fs.readdirSync(tmpBase)) {
      if (!entry.startsWith('cv-')) continue;
      const dp = path.join(tmpBase, entry);
      try {
        const stat = fs.statSync(dp);
        if (stat.isDirectory() && now - stat.mtimeMs > TMPDIR_MAX_AGE_MS) {
          trackAge(stat.mtimeMs);
          fs.rmSync(dp, { recursive: true, force: true });
          dirsRemoved++;
        }
      } catch {}
    }
  } catch {}

  const elapsed     = Date.now() - t0;
  const totalRemoved = pdfsRemoved + zipsRemoved + dirsRemoved;
  const oldestMin    = oldestAgeMs > 0 ? Math.round(oldestAgeMs / 60000) : 0;

  if (totalRemoved > 0 || elapsed > 500) {
    console.log(
      `[CV Cleanup] removed=${totalRemoved} (pdfs=${pdfsRemoved} zips=${zipsRemoved} tmpdirs=${dirsRemoved})` +
      ` oldestAge=${oldestMin}min elapsed=${elapsed}ms`
    );
  }
}

/** @deprecated Use cleanOldArtifacts instead */
export const cleanOldPdfs = cleanOldArtifacts;
