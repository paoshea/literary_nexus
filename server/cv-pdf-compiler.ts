import { execSync } from 'child_process';
import fs from 'fs';
import path from 'path';
import os from 'os';
import crypto from 'crypto';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PDF_OUT_DIR = path.join(process.cwd(), 'tmp', 'cv-pdfs');
const CLS_FILE = path.join(__dirname, 'latex-templates', 'bookbridge-cv.cls');

// Ensure output directory exists
if (!fs.existsSync(PDF_OUT_DIR)) {
  fs.mkdirSync(PDF_OUT_DIR, { recursive: true });
}

export interface CompileResult {
  success: boolean;
  pdfPath?: string;
  pdfId?: string;
  error?: string;
  log?: string;
}

export async function compileLatexToPdf(latex: string, userId: string): Promise<CompileResult> {
  const id = `${userId}-${crypto.randomBytes(6).toString('hex')}`;
  const workDir = fs.mkdtempSync(path.join(os.tmpdir(), `cv-${id}-`));

  try {
    // Copy class file into work dir
    fs.copyFileSync(CLS_FILE, path.join(workDir, 'bookbridge-cv.cls'));

    // Write LaTeX source
    const texFile = path.join(workDir, 'cv.tex');
    fs.writeFileSync(texFile, latex, 'utf8');

    // Compile with pdflatex (two passes for cross-references)
    const pdflatexCmd = `pdflatex -interaction=nonstopmode -output-directory=${workDir} ${texFile}`;

    let log = '';
    try {
      log = execSync(pdflatexCmd, { timeout: 30000, encoding: 'utf8', stdio: 'pipe' });
    } catch (err: any) {
      log = err.stdout || err.stderr || err.message || '';
    }

    const compiledPdf = path.join(workDir, 'cv.pdf');

    if (!fs.existsSync(compiledPdf)) {
      // Try to extract meaningful error from log
      const errorLines = log.split('\n').filter(l =>
        l.includes('Error') || l.includes('error') || l.startsWith('!')
      ).slice(0, 5).join('\n');
      return { success: false, error: errorLines || 'Compilation failed', log };
    }

    // Move PDF to persistent output directory
    const outFileName = `${id}.pdf`;
    const outPath = path.join(PDF_OUT_DIR, outFileName);
    fs.copyFileSync(compiledPdf, outPath);

    // Cleanup work dir
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}

    return {
      success: true,
      pdfPath: outPath,
      pdfId: outFileName,
    };
  } catch (error: any) {
    try { fs.rmSync(workDir, { recursive: true, force: true }); } catch {}
    return { success: false, error: error.message };
  }
}

export function getPdfPath(pdfId: string): string | null {
  const p = path.join(PDF_OUT_DIR, path.basename(pdfId));
  return fs.existsSync(p) ? p : null;
}

// Clean up PDFs older than 2 hours
export function cleanOldPdfs(): void {
  try {
    const files = fs.readdirSync(PDF_OUT_DIR);
    const now = Date.now();
    for (const f of files) {
      if (!f.endsWith('.pdf')) continue;
      const fp = path.join(PDF_OUT_DIR, f);
      const stat = fs.statSync(fp);
      if (now - stat.mtimeMs > 2 * 60 * 60 * 1000) {
        fs.unlinkSync(fp);
      }
    }
  } catch {}
}
