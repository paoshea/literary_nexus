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

// Compile self-contained LaTeX to PDF.
// No external .cls needed — the generator now produces a fully inline preamble.
export async function compileLatexToPdf(latex: string, userId: string): Promise<CompileResult> {
  const id = `${userId}-${crypto.randomBytes(6).toString('hex')}`;
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), `cv-${id}-`));

  try {
    const texFile = path.join(workDir, 'cv.tex');
    fs.writeFileSync(texFile, latex, 'utf8');

    // Two-pass compile for cross-references; -halt-on-error gives cleaner log output
    const cmd = `pdflatex -interaction=nonstopmode -halt-on-error -output-directory=${workDir} ${texFile}`;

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
      return { success: false, error: errorLines || 'Compilation failed — see LaTeX code for details', log };
    }

    const outFileName = `${id}.pdf`;
    const outPath = path.join(PDF_OUT_DIR, outFileName);
    fs.copyFileSync(compiledPdf, outPath);
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}

    return { success: true, pdfPath: outPath, pdfId: outFileName };
  } catch (error: any) {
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

// Clean up PDFs and ZIPs older than 2 hours
export function cleanOldPdfs(): void {
  for (const [dir, ext] of [[PDF_OUT_DIR, '.pdf'], [ZIP_OUT_DIR, '.zip']] as const) {
    try {
      const files = fs.readdirSync(dir);
      const now = Date.now();
      for (const f of files) {
        if (!f.endsWith(ext)) continue;
        const fp = path.join(dir, f);
        const stat = fs.statSync(fp);
        if (now - stat.mtimeMs > 2 * 60 * 60 * 1000) fs.unlinkSync(fp);
      }
    } catch {}
  }
}
