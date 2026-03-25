import { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { useToast } from '@/hooks/use-toast';
import { useAuth } from '@/hooks/useAuth';
import { apiRequest, queryClient } from '@/lib/queryClient';
import { FileText, Download, Eye, Plus, Trash2, Edit, BookOpen, Award, Briefcase, GraduationCap, Sparkles, Lock, Crown, Wand2, Code2, Building2, RefreshCw, Copy, CheckCheck, CheckCircle2, AlertTriangle, Zap, Upload, BarChart3, Clock, TrendingUp, ClipboardList, Scissors, X, Save, BookMarked, FolderOpen, ChevronDown } from 'lucide-react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';

interface CVTemplate {
  id: number;
  templateKey: string;
  name: string;
  description: string;
  category: string;
  subscriptionTier: string;
  literaryFocus: boolean;
  thumbnailUrl: string;
}

// Simplified review model — user-facing fields only, decoupled from internal schema
interface ReviewModel {
  name: string;
  email: string;
  phone: string;
  location: string;
  linkedin: string;
  website: string;
  experience: Array<{ title: string; company: string; location: string; dates: string; bullets: string[] }>;
  education:  Array<{ school: string;  degree: string;  location: string; dates: string }>;
}

function toReviewModel(json: any): ReviewModel {
  return {
    name:     json?.basics?.name      ?? '',
    email:    json?.basics?.email     ?? '',
    phone:    json?.basics?.phone     ?? '',
    location: json?.basics?.location  ?? '',
    linkedin: json?.basics?.linkedin  ?? '',
    website:  json?.basics?.website   ?? '',
    experience: (json?.experience ?? []).map((e: any) => ({
      title:    e.role      ?? e.title    ?? '',
      company:  e.company   ?? '',
      location: e.location  ?? '',
      dates:    e.start ? (e.end ? `${e.start} – ${e.end}` : e.start) : '',
      bullets:  e.bullets   ?? [],
    })),
    education: (json?.education ?? []).map((e: any) => ({
      school:   e.institution  ?? e.school  ?? '',
      degree:   e.degree       ?? '',
      location: e.location     ?? '',
      dates:    e.start ? (e.end ? `${e.start} – ${e.end}` : e.start) : '',
    })),
  };
}

function fromReviewModel(model: ReviewModel, originalJson: any): any {
  return {
    basics: {
      name:     model.name,
      email:    model.email,
      phone:    model.phone,
      location: model.location,
      linkedin: model.linkedin,
      website:  model.website,
    },
    experience: model.experience.map(e => ({
      title:    e.title,
      company:  e.company,
      location: e.location,
      dates:    e.dates,
      bullets:  e.bullets,
    })),
    education: model.education.map(e => ({
      institution: e.school,
      degree:      e.degree,
      location:    e.location,
      dates:       e.dates,
    })),
    activities:     originalJson?.activities     ?? [],
    skills:         originalJson?.skills         ?? {},
    certifications: originalJson?.certifications ?? [],
  };
}

interface CVDocument {
  id: number;
  templateId: number;
  title: string;
  contentData: any;
  status: string;
  pdfFilePath?: string;
  generationCount: number;
  createdAt: string;
  updatedAt: string;
}

interface CVData {
  personalInfo: {
    fullName: string;
    email: string;
    phone?: string;
    location?: string;
    website?: string;
    linkedin?: string;
  };
  summary?: string;
  publications: Array<{
    title: string;
    publisher?: string;
    publicationDate?: string;
    isbn?: string;
    genre?: string;
  }>;
  awards: Array<{
    name: string;
    description: string;
    dateEarned: string;
  }>;
  experience: Array<{
    title: string;
    organization?: string;
    startDate?: string;
    endDate?: string;
    description?: string;
  }>;
  education: Array<{
    degree: string;
    institution: string;
    graduationDate?: string;
    field?: string;
  }>;
  skills: string[];
  platformAchievements?: {
    subscriptionTier?: string;
    totalBooks?: number;
    totalAchievements?: number;
  };
}

const INDUSTRIES = [
  { value: 'investment-banking', label: 'Investment Banking & Finance' },
  { value: 'technology', label: 'Technology & Software' },
  { value: 'consulting', label: 'Management Consulting' },
  { value: 'law', label: 'Law & Legal' },
  { value: 'medicine', label: 'Medicine & Healthcare' },
  { value: 'academia', label: 'Academia & Research' },
  { value: 'marketing', label: 'Marketing & Advertising' },
  { value: 'engineering', label: 'Engineering' },
  { value: 'creative', label: 'Creative & Design' },
  { value: 'publishing', label: 'Publishing & Literary' },
  { value: 'venture-capital', label: 'Venture Capital & Private Equity' },
  { value: 'data-science', label: 'Data Science & AI' },
];

function extractBraceContent(str: string, start: number): [string, number] {
  let depth = 0, result = '', i = start;
  while (i < str.length) {
    const ch = str[i];
    if (ch === '{') { depth++; if (depth === 1) { i++; continue; } }
    else if (ch === '}') { depth--; if (depth === 0) return [result, i + 1]; }
    if (depth > 0) result += ch;
    i++;
  }
  return [result, i];
}

function parseDeedyLatex(latex: string): string {
  const esc = (s: string) => s
    .replace(/\\&/g, '&').replace(/\\%/g, '%').replace(/\\\$/g, '$')
    .replace(/\\#/g, '#').replace(/\\_/g, '_')
    .replace(/\\textbf\{([^}]*)\}/g, '<strong>$1</strong>')
    .replace(/\\textit\{([^}]*)\}/g, '<em>$1</em>')
    .replace(/---/g, '\u2014').replace(/--/g, '\u2013')
    .replace(/``/g, '\u201C').replace(/''/g, '\u201D');

  const parseHref = (s: string) => s.replace(/\\href\{([^}]*)\}\{([^}]*)\}/g,
    '<a href="$1" style="color:#4a90d9;text-decoration:none;" target="_blank">$2</a>');

  const processText = (s: string) => parseHref(esc(s)).replace(/\\\\/g, '<br/>').trim();

  let c = latex;
  const docStart = c.indexOf('\\begin{document}');
  if (docStart !== -1) c = c.slice(docStart + 16);
  c = c.replace(/\\end\{document\}[\s\S]*$/, '');
  c = c.replace(/^%.*$/gm, '');
  c = c.replace(/\\pagestyle\{[^}]*\}/g, '');

  let headerHtml = '';
  const nsIdx = c.indexOf('\\namesection');
  if (nsIdx !== -1) {
    let pos = nsIdx + 12;
    while (pos < c.length && c[pos] !== '{') pos++;
    const [firstName, p1] = extractBraceContent(c, pos);
    const [lastName, p2] = extractBraceContent(c, p1);
    const [contact, p3] = extractBraceContent(c, p2);
    headerHtml = `<div style="border-bottom:1.5pt solid #444;padding-bottom:10px;margin-bottom:16px;text-align:center;">
      <div style="font-size:36px;font-weight:300;letter-spacing:2px;font-family:'Lato',Arial,sans-serif;line-height:1.1;">
        <b style="font-weight:800;">${esc(firstName)}</b>&nbsp;${esc(lastName)}
      </div>
      <div style="font-size:10px;color:#666;margin-top:6px;line-height:1.8;">${processText(contact)}</div>
    </div>`;
    c = c.slice(0, nsIdx) + c.slice(p3);
  }

  const extractMinipage = (content: string, widthPattern: string): string => {
    const re = new RegExp(`\\\\begin\\{minipage\\}\\[t\\]\\{${widthPattern}\\\\textwidth\\}([\\s\\S]*?)\\\\end\\{minipage\\}`);
    const m = content.match(re);
    return m ? m[1] : '';
  };

  const leftRaw = extractMinipage(c, '0\\.33');
  const rightRaw = extractMinipage(c, '0\\.66');

  const parseColumn = (raw: string, isLeft: boolean): string => {
    let html = '';
    const lines = raw.split('\n');
    let i = 0;
    let inList = false;

    const closeList = () => { if (inList) { html += '</ul>'; inList = false; } };

    while (i < lines.length) {
      const line = lines[i].trim();
      if (!line || line.startsWith('%')) { i++; continue; }

      const sectionMatch = line.match(/^\\section\{(.*)\}$/);
      if (sectionMatch) {
        closeList();
        const style = isLeft
          ? 'margin-top:10px;font-size:11px;letter-spacing:2px;text-transform:uppercase;border-bottom:0.5pt solid #aaa;padding-bottom:2px;font-weight:700;color:#333;'
          : 'margin-top:12px;font-size:13px;letter-spacing:1.5px;text-transform:uppercase;border-bottom:1pt solid #333;padding-bottom:2px;font-weight:700;';
        html += `<div style="${style}">${esc(sectionMatch[1])}</div>`;
        i++; continue;
      }

      const subMatch = line.match(/^\\subsection\{(.*)\}$/);
      if (subMatch) {
        closeList();
        html += `<div style="margin-top:6px;font-size:9.5px;letter-spacing:0.8px;text-transform:uppercase;font-weight:700;color:#555;">${esc(subMatch[1])}</div>`;
        i++; continue;
      }

      if (line === '\\sectionsep') { closeList(); html += '<div style="height:7px;"></div>'; i++; continue; }

      const runSubMatch = line.match(/^\\runsubsection\{(.*)\}$/);
      if (runSubMatch) {
        closeList();
        html += `<div style="margin-top:4px;"><span style="font-size:11.5px;font-weight:800;text-transform:uppercase;letter-spacing:0.2px;">${esc(runSubMatch[1])}</span>`;
        i++;
        if (i < lines.length) {
          const nextLine = lines[i].trim();
          const dMatch = nextLine.match(/^\\descript\{(.*)\}$/);
          if (dMatch) {
            html += `<span style="font-size:10px;color:#666;"> ${esc(dMatch[1])}</span>`;
            i++;
          }
        }
        html += '</div>';
        continue;
      }

      const descriptMatch = line.match(/^\\descript\{(.*)\}$/);
      if (descriptMatch) {
        html += `<span style="font-size:10px;color:#666;"> ${esc(descriptMatch[1])}</span><br/>`;
        i++; continue;
      }

      const locationMatch = line.match(/^\\location\{(.*)\}$/);
      if (locationMatch) {
        html += `<div style="font-size:9.5px;color:#888;font-style:italic;margin-bottom:3px;">${processText(locationMatch[1])}</div>`;
        i++; continue;
      }

      if (line === '\\begin{tightemize}') {
        html += '<ul style="margin:3px 0;padding-left:14px;list-style:disc;">';
        inList = true; i++; continue;
      }
      if (line === '\\end{tightemize}') { closeList(); i++; continue; }

      const itemMatch = line.match(/^\\item\s*(.*)/);
      if (itemMatch) {
        html += `<li style="font-size:10px;margin-bottom:2px;">${processText(itemMatch[1])}</li>`;
        i++; continue;
      }

      const cleaned = processText(line);
      if (cleaned) html += `<div style="font-size:10px;line-height:1.6;margin-bottom:1px;">${cleaned}</div>`;
      i++;
    }
    closeList();
    return html;
  };

  const leftHtml = parseColumn(leftRaw, true);
  const rightHtml = parseColumn(rightRaw, false);
  const hasColumns = leftHtml || rightHtml;

  return `<div style="font-family:'Lato',Arial,sans-serif;font-size:10.5px;line-height:1.5;color:#222;max-width:780px;margin:0 auto;padding:24px 28px;background:#fff;">
    ${headerHtml}
    ${hasColumns
      ? `<div style="display:flex;gap:0;align-items:flex-start;">
          <div style="width:33%;border-right:0.5pt solid #ccc;padding-right:16px;">${leftHtml}</div>
          <div style="width:67%;padding-left:16px;">${rightHtml}</div>
        </div>`
      : `<pre style="font-size:10px;white-space:pre-wrap;color:#444;">${latex.replace(/</g, '&lt;')}</pre>`
    }
  </div>`;
}

// ── Event label helpers — UI text derived from stable type enums ───────────────
// These functions are the ONLY place that converts event types to human text.
// Backend never stores display strings; frontend derives them here.
type RepairEvent = { type: string; field: string; count?: number; detail?: string };
type WarnEvent   = { type: string; field: string; count?: number; detail?: string; omitted?: string[]; context?: string };

function repairLabel(ev: RepairEvent): string {
  const n = ev.count ?? 1;
  switch (ev.type) {
    case 'key_mapped':      return `Accepted "${ev.detail}" as the standard field name`;
    case 'dates_extracted': return `Date range parsed from combined "${ev.detail}" string`;
    case 'dropped_empty':   return `${n} empty/null value${n !== 1 ? 's' : ''} removed`;
    case 'string_split':    return `Comma-separated text split into ${n} item${n !== 1 ? 's' : ''}`;
    case 'key_remapped':    return `Top-level key "${ev.detail}" mapped to standard name`;
    case 'defaulted_value': return `Missing field defaulted to "${ev.detail}"`;
    default:                return ev.type;
  }
}

function warnLabel(ev: WarnEvent): string {
  const n = ev.count ?? 1;
  switch (ev.type) {
    case 'truncated_for_one_page': return `${n} item${n !== 1 ? 's' : ''} removed to fit one page — review if critical`;
    case 'section_omitted':        return `${n} entr${n !== 1 ? 'ies' : 'y'} dropped from this section to fit page`;
    case 'date_inferred':          return `Date inferred from "${ev.detail}" — verify this is correct`;
    case 'low_confidence_parse':   return `Low-confidence parse — check this field manually`;
    default:                       return ev.type;
  }
}

const FIT_STATUS_CONFIG = {
  fit:         { label: 'Fits cleanly',  tooltip: 'No content was removed — everything fits on one page.',              cls: 'bg-green-100  dark:bg-green-900/40  text-green-700  dark:text-green-300',  iconEl: CheckCircle2, iconCls: 'text-green-500' },
  compressed:  { label: 'Compressed',   tooltip: 'Minor content was reordered or condensed to fit one page.',           cls: 'bg-amber-100  dark:bg-amber-900/40  text-amber-700  dark:text-amber-300',  iconEl: Zap,          iconCls: 'text-amber-500' },
  best_effort: { label: 'Best effort',  tooltip: 'Some content was trimmed to fit one page. Try multi-page for full CV.',cls: 'bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300', iconEl: AlertTriangle, iconCls: 'text-orange-500' },
} as const;

function SacrificeLog({ events, fitStatus }: { events: WarnEvent[]; fitStatus: 'fit' | 'compressed' | 'best_effort' | null }) {
  const [dismissed, setDismissed] = useState(false);

  const omissionEvents = events.filter(e => e.type === 'section_omitted' || e.type === 'truncated_for_one_page');

  if (!fitStatus || fitStatus === 'fit' || omissionEvents.length === 0 || dismissed) return null;

  const chips: string[] = [];
  for (const ev of omissionEvents) {
    if (ev.type === 'section_omitted') {
      if (ev.omitted && ev.omitted.length > 0) {
        ev.omitted.forEach(name => chips.push(name));
      } else {
        chips.push(`${ev.count ?? 1} ${ev.field} entr${(ev.count ?? 1) !== 1 ? 'ies' : 'y'}`);
      }
    } else if (ev.type === 'truncated_for_one_page') {
      const n = ev.count ?? 1;
      const subject = ev.field.startsWith('skills.')
        ? ev.field.replace('skills.', '') + ` (${n} skill${n !== 1 ? 's' : ''})`
        : ev.context
          ? `${ev.context} — ${n} bullet${n !== 1 ? 's' : ''}`
          : `${n} bullet${n !== 1 ? 's' : ''}`;
      chips.push(subject);
    }
  }

  if (chips.length === 0) return null;

  const isBestEffort = fitStatus === 'best_effort';
  const borderCls = isBestEffort
    ? 'border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/30 text-orange-800 dark:text-orange-200'
    : 'border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 text-amber-800 dark:text-amber-200';
  const chipCls = isBestEffort
    ? 'bg-orange-100 dark:bg-orange-900/50 text-orange-700 dark:text-orange-300'
    : 'bg-amber-100 dark:bg-amber-900/50 text-amber-700 dark:text-amber-300';

  return (
    <div className={`mx-4 mb-3 rounded-lg border px-3 py-2.5 text-xs ${borderCls}`}>
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-start gap-2 flex-1 min-w-0">
          <Scissors className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 opacity-70" />
          <div className="min-w-0">
            <span className="font-semibold">To meet 1-page target, the following were omitted: </span>
            <span className="flex flex-wrap gap-1 mt-1">
              {chips.map((chip, i) => (
                <span key={i} className={`inline-flex items-center px-1.5 py-0.5 rounded font-medium ${chipCls}`}>
                  {chip}
                </span>
              ))}
            </span>
          </div>
        </div>
        <button
          onClick={() => setDismissed(true)}
          className="flex-shrink-0 opacity-50 hover:opacity-100 transition-opacity mt-0.5"
          title="Dismiss"
        >
          <X className="w-3.5 h-3.5" />
        </button>
      </div>
    </div>
  );
}

export default function CVBuilder() {
  const { toast } = useToast();
  const { user } = useAuth();
  const isPlatformOwner = (user as any)?.subscriptionTier === 'platform_owner';
  const [selectedTemplate, setSelectedTemplate] = useState<CVTemplate | null>(null);
  const [cvData, setCVData] = useState<CVData | null>(null);
  const [cvTitle, setCVTitle] = useState('');
  const [editMode, setEditMode] = useState(false);
  const [editingCVId, setEditingCVId] = useState<number | null>(null);
  const [activeTab, setActiveTab] = useState('create');

  const [rawPasteText, setRawPasteText] = useState('');
  const [selectedIndustry, setSelectedIndustry] = useState('investment-banking');
  const [selectedTone, setSelectedTone] = useState('polished');
  const [selectedDensity, setSelectedDensity] = useState('balanced');
  const [selectedSeniority, setSelectedSeniority] = useState('mid');
  const [onePage, setOnePage] = useState(true);
  const [latexOutput, setLatexOutput] = useState('');
  const [pdfId, setPdfId] = useState<string | null>(null);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [pdfFrameError, setPdfFrameError] = useState(false);
  const [studioView, setStudioView] = useState<'pdf' | 'code'>('pdf');
  const [copied, setCopied] = useState(false);
  // Provenance of current output — tells the user what they are looking at
  const [genSource, setGenSource] = useState<'extracted' | 'review' | null>(null);
  const previewRef = useRef<HTMLDivElement>(null);

  // Reset iframe error whenever a new PDF is ready
  useEffect(() => { setPdfFrameError(false); }, [pdfId]);

  // Extracted data from the AI pipeline
  const [originalJson, setOriginalJson] = useState<any | null>(null);   // raw ResumeJSON for activities/skills/certs passthrough
  const [reviewModel, setReviewModel] = useState<ReviewModel | null>(null); // simplified model bound to the edit panel
  // Structured repair + warning events from the backend (type-derived UI text, not stored action strings)
  const [repairEvents, setRepairEvents] = useState<Array<{ type: string; field: string; count?: number; detail?: string }>>([]);
  const [warnEvents,   setWarnEvents]   = useState<WarnEvent[]>([]);
  const [fitStatus,    setFitStatus]    = useState<'fit' | 'compressed' | 'best_effort' | null>(null);
  const [showEditPanel, setShowEditPanel] = useState(false);

  // Animated compile stage for loading UI: 0=parsing, 1=templating, 2=compiling PDF
  const [compileStage, setCompileStage] = useState<0 | 1 | 2>(0);
  // Drag-over state for the paste zone lift effect
  const [dragOver, setDragOver] = useState(false);
  // Compile speed (ms) — surfaced from diagnostics for display in command bar
  const [compiledMs, setCompiledMs] = useState<number | null>(null);
  // Recompile diff feedback: did the output actually change?
  const [recompileChanged, setRecompileChanged] = useState<'changed' | 'unchanged' | null>(null);
  // Capture pre-recompile latex for diff comparison (ref avoids stale closure)
  const prevLatexRef = useRef<string>('');
  // Save dialog
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saveName, setSaveName] = useState('');
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved'>('idle');
  // Saved CVs panel
  const [showSavedCvs, setShowSavedCvs] = useState(false);

  const { data: templates = [], isLoading: templatesLoading } = useQuery<CVTemplate[]>({
    queryKey: ['/api/cv/templates/tier'],
  });

  const { data: cvDocuments = [], isLoading: documentsLoading } = useQuery<CVDocument[]>({
    queryKey: ['/api/cv/documents'],
  });

  const { data: autoPopulatedData, isLoading: autoPopulating } = useQuery({
    queryKey: ['/api/cv/auto-populate'],
    enabled: false,
  });

  const createCVMutation = useMutation({
    mutationFn: async (data: { templateId: number; title: string; contentData: CVData }) => {
      const response = await apiRequest('POST', '/api/cv/documents', data);
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'CV created successfully! View it in the My CVs tab.' });
      queryClient.invalidateQueries({ queryKey: ['/api/cv/documents'] });
      resetForm();
      setActiveTab('manage');
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to create CV';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    },
  });

  const generatePDFMutation = useMutation({
    mutationFn: async (cvId: number) => {
      const response = await apiRequest('POST', `/api/cv/documents/${cvId}/generate`);
      return await response.json();
    },
    onSuccess: (data: any) => {
      toast({ title: 'Success', description: 'PDF generated successfully!' });
      queryClient.invalidateQueries({ queryKey: ['/api/cv/documents'] });
      if (data?.pdfPath) {
        window.open(data.pdfPath, '_blank');
      }
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to generate PDF';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    },
  });

  const deleteCVMutation = useMutation({
    mutationFn: async (cvId: number) => {
      const response = await apiRequest('DELETE', `/api/cv/documents/${cvId}`);
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: 'Success', description: 'CV deleted successfully!' });
      queryClient.invalidateQueries({ queryKey: ['/api/cv/documents'] });
    },
    onError: (error: any) => {
      const message = error?.message || 'Failed to delete CV';
      toast({ title: 'Error', description: message, variant: 'destructive' });
    },
  });

  const convertToLatexMutation = useMutation({
    mutationFn: async (data: { rawText: string; industry: string; tone: string; density: string; seniority: string; onePage: boolean }) => {
      const response = await apiRequest('POST', '/api/cv/latex-convert', data);
      return await response.json();
    },
    onSuccess: (data: any) => {
      if (data?.latex) {
        setLatexOutput(data.latex);
        setPdfId(data.pdfId || null);
        setPdfError(data.pdfError || null);
        setStudioView(data.pdfId ? 'pdf' : 'code');
        setGenSource('extracted');
        setRecompileChanged(null);
        if (data.diagnostics?.totalMs) setCompiledMs(data.diagnostics.totalMs);
        if (data.resumeJson) {
          const j = data.resumeJson;
          setOriginalJson(j);
          setReviewModel(toReviewModel(j));
          setRepairEvents(data.repairs  ?? []);
          setWarnEvents(data.warnings   ?? []);
          setFitStatus(data.fitStatus   ?? null);
          setShowEditPanel(false);
        }
        if (data.pdfId) {
          toast({ title: 'CV Ready!', description: 'PDF compiled. Review & edit your data below if needed.' });
        } else {
          toast({ title: 'LaTeX Generated', description: data.pdfError || 'Open the LaTeX code tab. Use "Open in Overleaf" for a PDF preview.', variant: 'default' });
        }
      }
    },
    onError: (error: any) => {
      toast({ title: 'Conversion Failed', description: error?.message || 'Please try again.', variant: 'destructive' });
    },
  });

  const recompileMutation = useMutation({
    mutationFn: async (data: { resumeJson: any; density: string; onePage: boolean }) => {
      const response = await apiRequest('POST', '/api/cv/compile-json', data);
      return await response.json();
    },
    onSuccess: (data: any) => {
      if (data?.latex) {
        const changed = data.latex !== prevLatexRef.current;
        setRecompileChanged(changed ? 'changed' : 'unchanged');
        setLatexOutput(data.latex);
        setPdfId(data.pdfId || null);
        setPdfError(data.pdfError || null);
        setStudioView(data.pdfId ? 'pdf' : 'code');
        setGenSource('review');
        if (data.diagnostics?.totalMs) setCompiledMs(data.diagnostics.totalMs);
        if (data.repairs)   setRepairEvents(data.repairs);
        if (data.warnings)  setWarnEvents(data.warnings);
        if (data.fitStatus) setFitStatus(data.fitStatus);
        toast({ title: data.pdfId ? 'PDF Updated!' : 'LaTeX Updated', description: data.pdfId ? 'Recompiled with your edits.' : (data.pdfError || 'Check the LaTeX code tab.') });
      }
    },
    onError: () => {
      toast({ title: 'Recompile Failed', description: 'Please try again.', variant: 'destructive' });
    },
  });

  // Saved CVs list
  const { data: savedCvs = [], refetch: refetchSavedCvs } = useQuery<any[]>({
    queryKey: ['/api/cv/saves'],
  });

  const saveMutation = useMutation({
    mutationFn: async (payload: { name: string; latexSource: string; resumeJson: any; pdfId: string | null; fitStatus: string | null; industry: string; pageBudget: string; density: string }) => {
      const response = await apiRequest('POST', '/api/cv/saves', payload);
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: 'CV saved!', description: `"${saveName}" has been saved to your library.` });
      setSaveStatus('saved');
      setShowSaveDialog(false);
      refetchSavedCvs();
      setTimeout(() => setSaveStatus('idle'), 3000);
    },
    onError: () => {
      toast({ title: 'Save failed', description: 'Please try again.', variant: 'destructive' });
      setSaveStatus('idle');
    },
  });

  const deleteSaveMutation = useMutation({
    mutationFn: async (id: number) => {
      const response = await apiRequest('DELETE', `/api/cv/saves/${id}`);
      return await response.json();
    },
    onSuccess: () => {
      toast({ title: 'Deleted', description: 'Saved CV removed.' });
      refetchSavedCvs();
    },
  });

  const handleOpenSaveDialog = () => {
    const autoName = `${selectedIndustry.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase())} CV — ${new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}`;
    setSaveName(autoName);
    setSaveStatus('idle');
    setShowSaveDialog(true);
  };

  const handleConfirmSave = () => {
    if (!latexOutput || saveStatus === 'saving') return;
    setSaveStatus('saving');
    saveMutation.mutate({
      name: saveName.trim() || 'Untitled CV',
      latexSource: latexOutput,
      resumeJson: originalJson,
      pdfId: pdfId,
      fitStatus: fitStatus,
      industry: selectedIndustry,
      pageBudget: onePage ? 'one_page' : 'multi_page',
      density: selectedDensity,
    });
  };

  // Guard against overlapping compile requests — both generate and recompile checked together
  const anyCompilePending = convertToLatexMutation.isPending || recompileMutation.isPending;

  // Animate through compile stages while a compile is in flight
  // Must be declared AFTER anyCompilePending and the mutation hooks it depends on
  useEffect(() => {
    if (!anyCompilePending) { setCompileStage(0); return; }
    setCompileStage(recompileMutation.isPending ? 1 : 0);
    const t1 = setTimeout(() => setCompileStage(1), recompileMutation.isPending ? 1500 : 3500);
    const t2 = setTimeout(() => setCompileStage(2), recompileMutation.isPending ? 4000 : 9000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [anyCompilePending, recompileMutation.isPending]);

  const handleConvertToLatex = () => {
    if (anyCompilePending) return;  // race guard: block if any compile is already in flight
    if (!rawPasteText.trim() || rawPasteText.trim().length < 20) {
      toast({ title: 'Add more content', description: 'Paste at least a few lines of your CV to convert.', variant: 'destructive' });
      return;
    }
    setPdfId(null);
    setPdfError(null);
    setLatexOutput('');
    setGenSource(null);
    convertToLatexMutation.mutate({
      rawText: rawPasteText,
      industry: selectedIndustry,
      tone: selectedTone,
      density: selectedDensity,
      seniority: selectedSeniority,
      onePage,
    });
  };

  const handleOpenInOverleaf = () => {
    if (!latexOutput) return;
    const form = document.createElement('form');
    form.method = 'post';
    form.action = 'https://www.overleaf.com/docs';
    form.target = '_blank';
    const input = document.createElement('input');
    input.type = 'hidden';
    input.name = 'snip';
    input.value = latexOutput;
    const nameInput = document.createElement('input');
    nameInput.type = 'hidden';
    nameInput.name = 'snip_name';
    nameInput.value = 'BookBridge CV';
    form.appendChild(input);
    form.appendChild(nameInput);
    document.body.appendChild(form);
    form.submit();
    document.body.removeChild(form);
  };

  const handleCopyLatex = async () => {
    if (!latexOutput) return;
    await navigator.clipboard.writeText(latexOutput);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleDownloadZip = async () => {
    if (!latexOutput) return;
    try {
      const response = await apiRequest('POST', '/api/cv/export-zip', { latex: latexOutput });
      const data = await response.json();
      if (data.zipId) {
        const link = document.createElement('a');
        link.href = `/api/cv/download-zip/${data.zipId}`;
        link.download = 'cv-overleaf.zip';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
      } else {
        toast({ title: 'ZIP export failed', description: data.message || 'Please try again.', variant: 'destructive' });
      }
    } catch {
      toast({ title: 'ZIP export failed', description: 'Please try again.', variant: 'destructive' });
    }
  };

  const handleDownloadTex = () => {
    if (!latexOutput) return;
    const blob = new Blob([latexOutput], { type: 'text/plain;charset=utf-8' });
    const url  = URL.createObjectURL(blob);
    const a    = document.createElement('a');
    a.href     = url;
    a.download = 'cv.tex';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleCopyPlainText = async () => {
    if (!originalJson) return;
    const j = originalJson;
    const lines: string[] = [];
    if (j.basics?.name) lines.push(j.basics.name);
    const contacts = [j.basics?.email, j.basics?.phone, j.basics?.location, j.basics?.linkedin, j.basics?.website].filter(Boolean);
    if (contacts.length) lines.push(contacts.join(' | '));
    if (j.education?.length) {
      lines.push('\nEDUCATION');
      for (const e of j.education) {
        lines.push(`${e.degree || ''}, ${e.institution || ''}${e.gpa ? ` — GPA ${e.gpa}` : ''} (${e.start || ''} – ${e.end || ''})`);
        if (e.details?.length) e.details.forEach((d: string) => lines.push(`  • ${d}`));
      }
    }
    if (j.experience?.length) {
      lines.push('\nEXPERIENCE');
      for (const e of j.experience) {
        lines.push(`${e.role || ''} — ${e.company || ''}${e.location ? `, ${e.location}` : ''} (${e.start || ''} – ${e.end || ''})`);
        if (e.bullets?.length) e.bullets.forEach((b: string) => lines.push(`  • ${b}`));
      }
    }
    if (j.activities?.length) {
      lines.push('\nACTIVITIES & LEADERSHIP');
      for (const a of j.activities) {
        lines.push(`${a.role || ''} — ${a.name || ''} (${a.start || ''} – ${a.end || ''})`);
        if (a.bullets?.length) a.bullets.forEach((b: string) => lines.push(`  • ${b}`));
      }
    }
    if (j.skills && Object.keys(j.skills).length) {
      lines.push('\nSKILLS');
      for (const [cat, items] of Object.entries(j.skills as Record<string, string[]>)) {
        if (Array.isArray(items) && items.length) lines.push(`${cat}: ${items.join(', ')}`);
      }
    }
    if (j.certifications?.length) {
      lines.push('\nCERTIFICATIONS');
      j.certifications.forEach((c: string) => lines.push(`  • ${c}`));
    }
    await navigator.clipboard.writeText(lines.join('\n'));
    toast({ title: 'Plain text copied!', description: 'ATS-safe version copied to clipboard.' });
  };

  const handleAutoPopulate = async () => {
    const result = await queryClient.fetchQuery({
      queryKey: ['/api/cv/auto-populate'],
    });
    if (result) {
      setCVData(result as CVData);
      toast({ title: 'Success', description: 'CV data auto-populated from your profile!' });
    }
  };

  const handleCreateCV = () => {
    if (!selectedTemplate || !cvData || !cvTitle) {
      toast({ title: 'Error', description: 'Please select a template and fill in CV details', variant: 'destructive' });
      return;
    }

    createCVMutation.mutate({
      templateId: selectedTemplate.id,
      title: cvTitle,
      contentData: cvData,
    });
  };

  const handleGeneratePDF = (cvId: number) => {
    generatePDFMutation.mutate(cvId);
  };

  const handleDeleteCV = (cvId: number) => {
    if (confirm('Are you sure you want to delete this CV?')) {
      deleteCVMutation.mutate(cvId);
    }
  };

  const resetForm = () => {
    setSelectedTemplate(null);
    setCVData(null);
    setCVTitle('');
    setEditMode(false);
    setEditingCVId(null);
  };

  const addPublication = () => {
    if (!cvData) return;
    setCVData({
      ...cvData,
      publications: [
        ...cvData.publications,
        { title: '', publisher: '', publicationDate: '', isbn: '', genre: '' }
      ]
    });
  };

  const removePublication = (index: number) => {
    if (!cvData) return;
    setCVData({
      ...cvData,
      publications: cvData.publications.filter((_, i) => i !== index)
    });
  };

  const addAward = () => {
    if (!cvData) return;
    setCVData({
      ...cvData,
      awards: [
        ...cvData.awards,
        { name: '', description: '', dateEarned: '' }
      ]
    });
  };

  const removeAward = (index: number) => {
    if (!cvData) return;
    setCVData({
      ...cvData,
      awards: cvData.awards.filter((_, i) => i !== index)
    });
  };

  const getTierBadgeColor = (tier: string) => {
    const colors: Record<string, string> = {
      free: 'bg-gray-500',
      reader: 'bg-blue-500',
      author: 'bg-purple-500',
      self_publisher: 'bg-amber-500',
      publisher: 'bg-rose-500',
    };
    return colors[tier] || 'bg-gray-500';
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'literary':
        return <BookOpen className="w-4 h-4" />;
      case 'academic':
        return <GraduationCap className="w-4 h-4" />;
      case 'business':
        return <Briefcase className="w-4 h-4" />;
      case 'creative':
        return <Sparkles className="w-4 h-4" />;
      default:
        return <FileText className="w-4 h-4" />;
    }
  };

  return (
    <>
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <FileText className="w-8 h-8 text-amber-600" />
            Professional CV Builder
          </h1>
          <p className="mt-2 text-gray-600 dark:text-gray-400">
            Create beautiful, literary-focused CVs powered by professional templates
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4 lg:w-auto">
            <TabsTrigger value="create" data-testid="tab-create-cv">
              <Plus className="w-4 h-4 mr-2" />
              Create New CV
            </TabsTrigger>
            <TabsTrigger value="latex-studio" data-testid="tab-latex-studio">
              <Wand2 className="w-4 h-4 mr-2" />
              AI LaTeX Studio
            </TabsTrigger>
            <TabsTrigger value="manage" data-testid="tab-manage-cvs">
              <FileText className="w-4 h-4 mr-2" />
              My CVs ({cvDocuments.length})
            </TabsTrigger>
            {isPlatformOwner && (
              <TabsTrigger value="metrics" data-testid="tab-metrics">
                <BarChart3 className="w-4 h-4 mr-2" />
                Studio Metrics
              </TabsTrigger>
            )}
          </TabsList>

          <TabsContent value="create" className="space-y-6">
            {/* Template Selection */}
            <Card data-testid="card-template-selection">
              <CardHeader>
                <CardTitle>Step 1: Select a Template</CardTitle>
                <CardDescription>Choose from our literary-focused professional CV templates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {templatesLoading ? (
                    <div className="col-span-full text-center py-8 text-gray-500">Loading templates...</div>
                  ) : (
                    templates.map((template: CVTemplate) => (
                      <div
                        key={template.id}
                        onClick={() => setSelectedTemplate(template)}
                        className={`cursor-pointer rounded-lg border-2 p-4 transition-all hover:shadow-md ${
                          selectedTemplate?.id === template.id
                            ? 'border-amber-500 bg-amber-50 dark:bg-amber-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-amber-300'
                        }`}
                        data-testid={`template-${template.templateKey}`}
                      >
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex items-center gap-2">
                            {getCategoryIcon(template.category)}
                            <h3 className="font-semibold text-gray-900 dark:text-white">{template.name}</h3>
                          </div>
                          <Badge className={`${getTierBadgeColor(template.subscriptionTier)} text-white`}>
                            {template.subscriptionTier}
                          </Badge>
                        </div>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3">{template.description}</p>
                        <div className="flex items-center gap-2 text-xs">
                          {template.literaryFocus && (
                            <Badge variant="outline" className="text-amber-600 border-amber-600">
                              Literary Focus
                            </Badge>
                          )}
                          <Badge variant="outline" className="capitalize">
                            {template.category}
                          </Badge>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>

            {/* CV Details */}
            {selectedTemplate && (
              <>
                <Card data-testid="card-cv-details">
                  <CardHeader className="flex flex-row items-center justify-between">
                    <div>
                      <CardTitle>Step 2: Fill in Your CV Details</CardTitle>
                      <CardDescription>Auto-populate from your profile or enter manually</CardDescription>
                    </div>
                    <Button 
                      onClick={handleAutoPopulate} 
                      variant="outline" 
                      disabled={autoPopulating}
                      data-testid="button-auto-populate"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Auto-Populate
                    </Button>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {/* CV Title */}
                    <div>
                      <Label htmlFor="cv-title">CV Title *</Label>
                      <Input
                        id="cv-title"
                        value={cvTitle}
                        onChange={(e) => setCVTitle(e.target.value)}
                        placeholder="e.g., Author Professional CV 2025"
                        data-testid="input-cv-title"
                      />
                    </div>

                    {/* Personal Information */}
                    {cvData && (
                      <>
                        <div>
                          <h3 className="text-lg font-semibold mb-3">Personal Information</h3>
                          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            <div>
                              <Label htmlFor="full-name">Full Name *</Label>
                              <Input
                                id="full-name"
                                value={cvData.personalInfo.fullName}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, fullName: e.target.value }
                                })}
                                data-testid="input-full-name"
                              />
                            </div>
                            <div>
                              <Label htmlFor="email">Email *</Label>
                              <Input
                                id="email"
                                type="email"
                                value={cvData.personalInfo.email}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, email: e.target.value }
                                })}
                                data-testid="input-email"
                              />
                            </div>
                            <div>
                              <Label htmlFor="phone">Phone</Label>
                              <Input
                                id="phone"
                                value={cvData.personalInfo.phone || ''}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, phone: e.target.value }
                                })}
                                data-testid="input-phone"
                              />
                            </div>
                            <div>
                              <Label htmlFor="location">Location</Label>
                              <Input
                                id="location"
                                value={cvData.personalInfo.location || ''}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, location: e.target.value }
                                })}
                                data-testid="input-location"
                              />
                            </div>
                            <div>
                              <Label htmlFor="website">Website</Label>
                              <Input
                                id="website"
                                value={cvData.personalInfo.website || ''}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, website: e.target.value }
                                })}
                                data-testid="input-website"
                              />
                            </div>
                            <div>
                              <Label htmlFor="linkedin">LinkedIn</Label>
                              <Input
                                id="linkedin"
                                value={cvData.personalInfo.linkedin || ''}
                                onChange={(e) => setCVData({
                                  ...cvData,
                                  personalInfo: { ...cvData.personalInfo, linkedin: e.target.value }
                                })}
                                data-testid="input-linkedin"
                              />
                            </div>
                          </div>
                        </div>

                        {/* Professional Summary */}
                        <div>
                          <Label htmlFor="summary">Professional Summary</Label>
                          <Textarea
                            id="summary"
                            value={cvData.summary || ''}
                            onChange={(e) => setCVData({ ...cvData, summary: e.target.value })}
                            rows={4}
                            placeholder="Brief overview of your professional background and expertise..."
                            data-testid="textarea-summary"
                          />
                        </div>

                        {/* Publications */}
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                              <BookOpen className="w-5 h-5 text-amber-600" />
                              Published Works
                            </h3>
                            <Button onClick={addPublication} size="sm" variant="outline" data-testid="button-add-publication">
                              <Plus className="w-4 h-4 mr-1" />
                              Add Publication
                            </Button>
                          </div>
                          <div className="space-y-4">
                            {cvData.publications.map((pub, index) => (
                              <div key={index} className="border rounded-lg p-4 relative">
                                <Button
                                  onClick={() => removePublication(index)}
                                  size="sm"
                                  variant="ghost"
                                  className="absolute top-2 right-2"
                                  data-testid={`button-remove-publication-${index}`}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-12">
                                  <div className="md:col-span-2">
                                    <Label>Title *</Label>
                                    <Input
                                      value={pub.title}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].title = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-title-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>Publisher</Label>
                                    <Input
                                      value={pub.publisher || ''}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].publisher = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-publisher-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>Publication Date</Label>
                                    <Input
                                      value={pub.publicationDate || ''}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].publicationDate = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-date-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>ISBN</Label>
                                    <Input
                                      value={pub.isbn || ''}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].isbn = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-isbn-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>Genre</Label>
                                    <Input
                                      value={pub.genre || ''}
                                      onChange={(e) => {
                                        const newPubs = [...cvData.publications];
                                        newPubs[index].genre = e.target.value;
                                        setCVData({ ...cvData, publications: newPubs });
                                      }}
                                      data-testid={`input-publication-genre-${index}`}
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        {/* Awards */}
                        <div>
                          <div className="flex items-center justify-between mb-3">
                            <h3 className="text-lg font-semibold flex items-center gap-2">
                              <Award className="w-5 h-5 text-amber-600" />
                              Awards & Recognition
                            </h3>
                            <Button onClick={addAward} size="sm" variant="outline" data-testid="button-add-award">
                              <Plus className="w-4 h-4 mr-1" />
                              Add Award
                            </Button>
                          </div>
                          <div className="space-y-4">
                            {cvData.awards.map((award, index) => (
                              <div key={index} className="border rounded-lg p-4 relative">
                                <Button
                                  onClick={() => removeAward(index)}
                                  size="sm"
                                  variant="ghost"
                                  className="absolute top-2 right-2"
                                  data-testid={`button-remove-award-${index}`}
                                >
                                  <Trash2 className="w-4 h-4 text-red-500" />
                                </Button>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-3 pr-12">
                                  <div className="md:col-span-2">
                                    <Label>Award Name *</Label>
                                    <Input
                                      value={award.name}
                                      onChange={(e) => {
                                        const newAwards = [...cvData.awards];
                                        newAwards[index].name = e.target.value;
                                        setCVData({ ...cvData, awards: newAwards });
                                      }}
                                      data-testid={`input-award-name-${index}`}
                                    />
                                  </div>
                                  <div className="md:col-span-2">
                                    <Label>Description</Label>
                                    <Textarea
                                      value={award.description}
                                      onChange={(e) => {
                                        const newAwards = [...cvData.awards];
                                        newAwards[index].description = e.target.value;
                                        setCVData({ ...cvData, awards: newAwards });
                                      }}
                                      rows={2}
                                      data-testid={`textarea-award-description-${index}`}
                                    />
                                  </div>
                                  <div>
                                    <Label>Date Earned</Label>
                                    <Input
                                      value={award.dateEarned}
                                      onChange={(e) => {
                                        const newAwards = [...cvData.awards];
                                        newAwards[index].dateEarned = e.target.value;
                                        setCVData({ ...cvData, awards: newAwards });
                                      }}
                                      data-testid={`input-award-date-${index}`}
                                    />
                                  </div>
                                </div>
                              </div>
                            ))}
                          </div>
                        </div>

                        <Separator />

                        <div className="flex gap-4">
                          <Button
                            onClick={handleCreateCV}
                            disabled={createCVMutation.isPending}
                            className="flex-1"
                            data-testid="button-create-cv"
                          >
                            <FileText className="w-4 h-4 mr-2" />
                            {createCVMutation.isPending ? 'Creating...' : 'Create CV'}
                          </Button>
                          <Button onClick={resetForm} variant="outline" data-testid="button-cancel-create">
                            Cancel
                          </Button>
                        </div>
                      </>
                    )}

                    {!cvData && (
                      <div className="text-center py-8">
                        <Button onClick={handleAutoPopulate} size="lg" data-testid="button-start-auto-populate">
                          <Sparkles className="w-5 h-5 mr-2" />
                          Start with Auto-Populate
                        </Button>
                        <p className="mt-3 text-sm text-gray-500">
                          Or manually enter your CV details below after clicking above
                        </p>
                      </div>
                    )}
                  </CardContent>
                </Card>
              </>
            )}
          </TabsContent>

          {/* ===================== AI CV STUDIO TAB ===================== */}
          <TabsContent value="latex-studio" className="space-y-4">

            {/* Header banner */}
            <div className="rounded-xl border border-amber-200 dark:border-amber-800 bg-gradient-to-br from-amber-50/60 to-orange-50/40 dark:from-amber-950/30 dark:to-orange-950/20 p-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-lg bg-gradient-to-br from-amber-500 to-orange-600 flex items-center justify-center flex-shrink-0">
                  <Wand2 className="w-5 h-5 text-white" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-gray-900 dark:text-white">AI CV Studio</h2>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Paste anything → AI extracts structured data → fills a controlled Deedy template → compiles a real PDF
                  </p>
                </div>
              </div>
            </div>

            {/* Controls row */}
            <Card>
              <CardContent className="pt-4 pb-4">
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3 items-end">
                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Industry</Label>
                    <Select value={selectedIndustry} onValueChange={setSelectedIndustry}>
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {INDUSTRIES.map(ind => (
                          <SelectItem key={ind.value} value={ind.value}>{ind.label}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Seniority</Label>
                    <Select value={selectedSeniority} onValueChange={setSelectedSeniority}>
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="entry">Entry Level</SelectItem>
                        <SelectItem value="mid">Mid Level</SelectItem>
                        <SelectItem value="senior">Senior</SelectItem>
                        <SelectItem value="executive">Executive</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Tone</Label>
                    <Select value={selectedTone} onValueChange={setSelectedTone}>
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="conservative">Conservative</SelectItem>
                        <SelectItem value="polished">Polished</SelectItem>
                        <SelectItem value="aggressive">High-Impact</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Density</Label>
                    <Select value={selectedDensity} onValueChange={setSelectedDensity}>
                      <SelectTrigger className="h-9 text-sm">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="compact">Compact</SelectItem>
                        <SelectItem value="balanced">Balanced</SelectItem>
                        <SelectItem value="spacious">Spacious</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500 mb-1 block">Target Length</Label>
                    <button
                      onClick={() => setOnePage(!onePage)}
                      className={`h-9 w-full px-3 rounded-md border text-sm font-medium transition-colors ${
                        onePage
                          ? 'bg-amber-600 text-white border-amber-600'
                          : 'bg-white dark:bg-gray-800 text-gray-700 dark:text-gray-300 border-gray-200 dark:border-gray-600'
                      }`}
                    >
                      {onePage ? '1 Page ✓' : 'Multi-page'}
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Pipeline flow hint */}
            <div className="flex items-center justify-center gap-1.5 text-xs text-gray-400 dark:text-gray-600 select-none py-1">
              <span className="flex items-center gap-1 font-medium text-gray-500 dark:text-gray-400"><Upload className="w-3 h-3" />Paste</span>
              <span>→</span>
              <span className="flex items-center gap-1"><Sparkles className="w-3 h-3 text-amber-400" />AI Structures</span>
              <span>→</span>
              <span className="flex items-center gap-1"><FileText className="w-3 h-3 text-blue-400" />PDF Output</span>
            </div>

            {/* Main split layout — expands to 3-column when output is ready. No CSS column-count transition: grid-cols can't animate cleanly, snap is preferred */}
            <div className={`grid gap-4 ${latexOutput && !anyCompilePending ? 'grid-cols-1 xl:grid-cols-3' : 'grid-cols-1 xl:grid-cols-2'}`} style={{ minHeight: '640px' }}>

              {/* LEFT: Paste zone */}
              <Card className={`flex flex-col transition-shadow duration-200 ${dragOver ? 'shadow-lg ring-2 ring-amber-400/60' : ''}`}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-base flex items-center gap-2">
                    <FileText className="w-4 h-4 text-amber-600" />
                    Freestyle Paste Zone
                  </CardTitle>
                  <CardDescription className="flex items-center gap-1.5">
                    <Upload className="w-3 h-3 shrink-0" />
                    Paste LinkedIn, old CV, plain notes — any format. AI structures it.
                  </CardDescription>
                </CardHeader>
                <CardContent className="flex-1 flex flex-col gap-3">
                  <Textarea
                    value={rawPasteText}
                    onChange={(e) => setRawPasteText(e.target.value)}
                    onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
                    onDragLeave={() => setDragOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setDragOver(false);
                      const text = e.dataTransfer.getData('text/plain');
                      if (text) setRawPasteText(p => p ? `${p}\n${text}` : text);
                    }}
                    placeholder={`Examples of what you can paste:\n\nAidan O'Shea · Dublin · aidan@email.com\nhttps://linkedin.com/in/aidanoshea1\n\nMSc Finance, UCD 2025–2026\nBSc Business & Finance, Univ. of Navarra 2021–2025, GPA 7.7/10\n\nUCD Student Managed Fund – Asst Manager, 2025–Present\n  Led equity research (DCF, comps) across Communications Services\n  Mentor analysts, deliver sector pitches\n\nIgniteXL VC Externship 2024 – evaluated 30+ startups\n\nSkills: Excel, Bloomberg, Power BI, R\nCerts: CFA Level I Candidate, BMC`}
                    className={`flex-1 min-h-[340px] font-mono text-sm resize-none transition-colors ${dragOver ? 'bg-amber-50 dark:bg-amber-950/20 border-amber-400' : ''}`}
                    data-testid="textarea-raw-paste"
                  />
                  <div className="flex items-center justify-between flex-wrap gap-2">
                    <span className="text-xs text-gray-400">
                      {rawPasteText.length > 0
                        ? `${rawPasteText.trim().split(/\s+/).length} words · AI will normalise, restructure and rewrite`
                        : 'Paste your raw CV content above'}
                    </span>
                    <div className="flex gap-2">
                      {rawPasteText && (
                        <Button variant="ghost" size="sm" onClick={() => setRawPasteText('')} className="text-gray-400 hover:text-red-500">
                          <Trash2 className="w-3 h-3 mr-1" /> Clear
                        </Button>
                      )}
                      <Button
                        onClick={handleConvertToLatex}
                        disabled={anyCompilePending || !rawPasteText.trim()}
                        className="bg-amber-600 hover:bg-amber-700 text-white"
                        data-testid="button-convert-latex"
                      >
                        {anyCompilePending ? (
                          <><RefreshCw className="w-4 h-4 mr-2 animate-spin" />Processing…</>
                        ) : (
                          <><Wand2 className="w-4 h-4 mr-2" />Generate CV</>
                        )}
                      </Button>
                    </div>
                  </div>
                  <div className="rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-800 p-3 text-xs text-blue-700 dark:text-blue-300">
                    <strong>How it works:</strong> AI extracts structured data → fills a controlled Deedy-style template → compiles a real PDF with pdflatex. No arbitrary LaTeX generation.
                  </div>
                </CardContent>
              </Card>

              {/* RIGHT: Output panel — the workspace centrepiece */}
              <div className={`flex flex-col rounded-xl overflow-hidden bg-white dark:bg-gray-900 shadow-xl ring-1 ring-gray-200 dark:ring-gray-700 ${latexOutput && !anyCompilePending ? 'xl:col-span-2' : ''}`}>

                {/* Command bar — left: status cluster · right: action toolbar */}
                <div className="flex items-center justify-between px-3 py-2 border-b dark:border-gray-700 bg-gray-50 dark:bg-gray-800 gap-2 flex-wrap">

                  {/* ── LEFT: view toggle / status / provenance ── */}
                  <div className="flex items-center gap-2 min-w-0 flex-wrap">

                    {/* Mobile tab toggle (xl:hidden) */}
                    {latexOutput && !anyCompilePending && (
                      <div className="flex gap-0.5 xl:hidden rounded-md border dark:border-gray-700 overflow-hidden">
                        <button
                          onClick={() => setStudioView('pdf')}
                          className={`px-2.5 py-1 text-xs font-medium transition-colors ${studioView === 'pdf' ? 'bg-amber-600 text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                        ><Eye className="w-3 h-3 inline mr-1" />PDF</button>
                        <button
                          onClick={() => setStudioView('code')}
                          className={`px-2.5 py-1 text-xs font-medium transition-colors ${studioView === 'code' ? 'bg-amber-600 text-white' : 'text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'}`}
                        ><Code2 className="w-3 h-3 inline mr-1" />LaTeX</button>
                      </div>
                    )}

                    {/* Desktop "LaTeX | PDF" label (hidden on mobile) */}
                    {latexOutput && !anyCompilePending && (
                      <span className="hidden xl:flex items-center gap-1.5 text-xs font-medium text-gray-400 dark:text-gray-500">
                        <Code2 className="w-3.5 h-3.5" />LaTeX
                        <span className="text-gray-300 dark:text-gray-700">·</span>
                        <Eye className="w-3.5 h-3.5" />PDF
                      </span>
                    )}

                    {/* No-output label */}
                    {!latexOutput && !anyCompilePending && (
                      <span className="text-xs font-medium text-gray-400 dark:text-gray-500 flex items-center gap-1">
                        <FileText className="w-3.5 h-3.5" />Output
                      </span>
                    )}

                    {/* Fit status badge — icon + label + tooltip */}
                    {fitStatus && !anyCompilePending && (() => {
                      const cfg = FIT_STATUS_CONFIG[fitStatus];
                      const Icon = cfg.iconEl;
                      return (
                        <span
                          title={cfg.tooltip}
                          className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-semibold cursor-default select-none ${cfg.cls}`}
                        >
                          <Icon className={`w-3 h-3 ${cfg.iconCls}`} />
                          {cfg.label}
                        </span>
                      );
                    })()}

                    {/* Provenance label */}
                    {genSource && !anyCompilePending && (
                      <span className="text-[10px] text-gray-400 dark:text-gray-500 italic hidden sm:inline">
                        {genSource === 'extracted' ? 'From extracted content' : 'Recompiled from review'}
                      </span>
                    )}

                    {/* Compile speed label */}
                    {compiledMs && !anyCompilePending && (
                      <span className="hidden sm:inline-flex items-center gap-1 text-[10px] text-gray-400 dark:text-gray-500">
                        <Clock className="w-2.5 h-2.5" />
                        {genSource === 'review' ? 'Recompiled' : 'Generated'} in {(compiledMs / 1000).toFixed(1)}s
                      </span>
                    )}

                    {/* Recompile diff feedback — conservative labels, no section-level claims */}
                    {recompileChanged && !anyCompilePending && (
                      <span className={`hidden sm:inline-flex items-center gap-1 text-[10px] font-medium px-1.5 py-0.5 rounded-full ${
                        recompileChanged === 'unchanged'
                          ? 'text-gray-500 dark:text-gray-400 bg-gray-100 dark:bg-gray-800'
                          : 'text-emerald-700 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950/40'
                      }`}>
                        {recompileChanged === 'unchanged' ? 'No output change' : 'Output updated'}
                      </span>
                    )}
                  </div>

                  {/* ── RIGHT: action toolbar pill group ── */}
                  {latexOutput && !anyCompilePending && (
                    <div className="flex items-center rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm overflow-hidden divide-x dark:divide-gray-700 shrink-0">
                      <button onClick={handleCopyLatex} title="Copy LaTeX source" className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors">
                        {copied ? <CheckCheck className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                        {copied ? 'Copied!' : 'Copy'}
                      </button>
                      {originalJson && (
                        <button onClick={handleCopyPlainText} title="Copy ATS-safe plain text version" className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-teal-600 dark:text-teal-400 hover:bg-teal-50 dark:hover:bg-teal-950/30 transition-colors">
                          <ClipboardList className="w-3 h-3" />Text
                        </button>
                      )}
                      <button onClick={handleDownloadTex} title="Download .tex source" className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-orange-600 dark:text-orange-400 hover:bg-orange-50 dark:hover:bg-orange-950/30 transition-colors">
                        <Code2 className="w-3 h-3" />.tex
                      </button>
                      <button onClick={handleDownloadZip} title="Download Overleaf-compatible ZIP" className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-violet-600 dark:text-violet-400 hover:bg-violet-50 dark:hover:bg-violet-950/30 transition-colors">
                        <Download className="w-3 h-3" />ZIP
                      </button>
                      <button onClick={handleOpenInOverleaf} title="Open directly in Overleaf" className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-green-700 dark:text-green-400 hover:bg-green-50 dark:hover:bg-green-950/30 transition-colors">
                        <Eye className="w-3 h-3" />Overleaf
                      </button>
                      {pdfId && (
                        <a href={`/api/cv/preview-pdf/${pdfId}`} download="cv.pdf" className="flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors">
                          <Download className="w-3 h-3" />PDF
                        </a>
                      )}
                      <button
                        onClick={handleOpenSaveDialog}
                        title="Save this CV to your library"
                        className={`flex items-center gap-1 px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                          saveStatus === 'saved'
                            ? 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-950/30'
                            : 'text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-950/30'
                        }`}
                      >
                        {saveStatus === 'saved' ? <CheckCheck className="w-3 h-3" /> : <Save className="w-3 h-3" />}
                        {saveStatus === 'saved' ? 'Saved!' : 'Save'}
                      </button>
                    </div>
                  )}
                </div>

                {/* Output body — opacity transition only (no layout/height animation) */}
                <div className={`flex-1 overflow-hidden transition-opacity duration-300 ${anyCompilePending ? 'opacity-60' : 'opacity-100'}`} style={{ minHeight: '560px' }}>

                  {/* Empty state */}
                  {!latexOutput && !anyCompilePending && (
                    <div className="flex flex-col items-center justify-center h-full min-h-[560px] text-center p-8">
                      <div className="w-20 h-20 rounded-full bg-amber-50 dark:bg-amber-950/30 flex items-center justify-center mb-4">
                        <FileText className="w-10 h-10 text-amber-300" />
                      </div>
                      <p className="font-medium text-gray-500 dark:text-gray-400 mb-1">PDF preview appears here</p>
                      <p className="text-sm text-gray-400">Set your options, paste your content, and click Generate CV</p>
                    </div>
                  )}

                  {/* Loading state — animated 3-step progress */}
                  {anyCompilePending && (() => {
                    const isRecompile = recompileMutation.isPending;
                    const stages = [
                      { icon: Sparkles, label: 'Parsing & rewriting content', desc: 'AI extracts your data and applies industry phrasing' },
                      { icon: Code2,    label: 'Filling LaTeX template',        desc: 'Deedy-style layout with page budget enforcement'   },
                      { icon: FileText, label: 'Compiling PDF',                 desc: 'pdflatex building your final document'             },
                    ];
                    return (
                      <div className="flex flex-col items-center justify-center h-full min-h-[560px] p-8">
                        <div className="w-16 h-16 rounded-2xl bg-amber-100 dark:bg-amber-950/40 flex items-center justify-center mb-6 shadow-inner">
                          <Wand2 className="w-8 h-8 text-amber-500 animate-pulse" />
                        </div>
                        <p className="font-semibold text-gray-800 dark:text-gray-200 mb-6 text-base">
                          {isRecompile ? 'Recompiling your CV…' : 'Generating your CV…'}
                        </p>
                        <div className="w-full max-w-xs space-y-3">
                          {stages.map((s, i) => {
                            const Icon = s.icon;
                            const isActive  = compileStage === i;
                            const isDone    = compileStage > i;
                            const isSkipped = isRecompile && i === 0;
                            if (isSkipped) return null;
                            return (
                              <div key={i} className={`flex items-start gap-3 rounded-xl px-3 py-2.5 transition-all duration-500 ${
                                isActive  ? 'bg-amber-50 dark:bg-amber-950/40 shadow-sm' :
                                isDone    ? 'opacity-50' : 'opacity-30'
                              }`}>
                                <div className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                                  isActive ? 'bg-amber-500 text-white' :
                                  isDone   ? 'bg-green-500 text-white' : 'bg-gray-200 dark:bg-gray-700'
                                }`}>
                                  {isDone
                                    ? <CheckCircle2 className="w-4 h-4" />
                                    : <Icon className={`w-3.5 h-3.5 ${isActive ? 'animate-spin' : ''}`} />}
                                </div>
                                <div>
                                  <p className={`text-sm font-medium ${isActive ? 'text-gray-900 dark:text-white' : 'text-gray-500 dark:text-gray-400'}`}>{s.label}</p>
                                  <p className="text-xs text-gray-400 dark:text-gray-500">{s.desc}</p>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Split-screen: LaTeX (left) | PDF (right) on desktop; stacked on mobile */}
                  {latexOutput && !anyCompilePending && (
                    <>
                    <SacrificeLog events={warnEvents} fitStatus={fitStatus} />
                    <div className="flex flex-col xl:flex-row h-full" style={{ minHeight: '560px' }}>

                      {/* LaTeX pane — full width on mobile (hidden if PDF tab active); 40% on xl */}
                      <div className={`${studioView === 'pdf' ? 'hidden xl:flex' : 'flex'} flex-col xl:w-2/5 border-b xl:border-b-0 xl:border-r dark:border-gray-700`}>
                        <div className="flex items-center justify-between px-3 py-1.5 bg-gray-950 border-b border-gray-800 shrink-0">
                          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">LaTeX Source</span>
                          <span className="text-[10px] font-mono text-gray-600 italic">editable</span>
                        </div>
                        <Textarea
                          value={latexOutput}
                          onChange={(e) => setLatexOutput(e.target.value)}
                          className="flex-1 min-h-[520px] font-mono text-xs rounded-none border-0 resize-none bg-gray-950 text-green-300 focus-visible:ring-0 leading-relaxed"
                          spellCheck={false}
                          data-testid="textarea-latex-output"
                        />
                      </div>

                      {/* PDF pane — full width on mobile (hidden if LaTeX tab active); 60% on xl */}
                      <div className={`${studioView === 'code' ? 'hidden xl:flex' : 'flex'} flex-col flex-1 min-w-0`}>
                        <div className="flex items-center justify-between px-3 py-1.5 bg-gray-800 border-b border-gray-700 shrink-0">
                          <span className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">PDF Preview</span>
                          {pdfId && (
                            <a href={`/api/cv/preview-pdf/${pdfId}`} download="cv.pdf" className="text-[10px] text-blue-400 hover:text-blue-300 flex items-center gap-0.5 transition-colors">
                              <Download className="w-2.5 h-2.5" />Download
                            </a>
                          )}
                        </div>
                        {pdfId && !pdfFrameError ? (
                          /* Paper-on-desk surface: grey desk + centered white sheet with shadow */
                          <div className="flex-1 bg-gray-200 dark:bg-gray-700 flex items-start justify-center py-6 px-4 overflow-auto" style={{ minHeight: '520px' }}>
                            <div className="w-full max-w-[620px] bg-white rounded-sm shadow-2xl ring-1 ring-black/5">
                              <iframe
                                key={pdfId}
                                src={`/api/cv/preview-pdf/${pdfId}`}
                                className="w-full border-0 block rounded-sm"
                                style={{ minHeight: '820px' }}
                                title="CV PDF Preview"
                                onError={() => {
                                  console.warn('[CV Studio] PDF iframe load failed — pdfId:', pdfId, '— delivery issue, not a compile failure');
                                  setPdfFrameError(true);
                                }}
                              />
                            </div>
                          </div>
                        ) : (
                          <div className="flex flex-col items-center justify-center flex-1 min-h-[520px] text-center p-8">
                            <div className="w-16 h-16 rounded-full bg-orange-50 dark:bg-orange-950/30 flex items-center justify-center mb-4">
                              <Code2 className="w-8 h-8 text-orange-400" />
                            </div>
                            {pdfFrameError ? (
                              <>
                                <p className="font-medium text-gray-700 dark:text-gray-300 mb-1">Preview failed to load</p>
                                <p className="text-xs text-gray-400 mb-4">Your PDF compiled successfully — use download or Overleaf below</p>
                              </>
                            ) : (
                              <>
                                <p className="font-medium text-gray-700 dark:text-gray-300 mb-2">LaTeX ready — PDF unavailable</p>
                                {pdfError && <p className="text-xs text-red-400 mb-4 max-w-sm font-mono">{pdfError}</p>}
                              </>
                            )}
                            <div className="flex gap-2 flex-wrap justify-center">
                              {pdfId && (
                                <a href={`/api/cv/preview-pdf/${pdfId}`} download="cv.pdf">
                                  <Button size="sm" variant="outline" className="text-blue-600 border-blue-300">
                                    <Download className="w-3 h-3 mr-1" />Download PDF
                                  </Button>
                                </a>
                              )}
                              <Button size="sm" className="bg-green-600 hover:bg-green-700 text-white" onClick={handleOpenInOverleaf}>
                                Open in Overleaf
                              </Button>
                              <Button size="sm" variant="outline" className="text-violet-600 border-violet-300" onClick={handleDownloadZip}>
                                Download ZIP
                              </Button>
                            </div>
                          </div>
                        )}
                      </div>

                    </div>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Review & Edit Panel — shown after extraction, bound to simplified ReviewModel */}
            {reviewModel && (
              <div className="border border-violet-200 dark:border-violet-800 rounded-xl overflow-hidden">
                <button
                  className="w-full flex items-center justify-between px-4 py-3 bg-violet-50 dark:bg-violet-950/40 hover:bg-violet-100 dark:hover:bg-violet-900/40 text-sm font-medium text-violet-700 dark:text-violet-300 transition-colors"
                  onClick={() => setShowEditPanel(p => !p)}
                >
                  <span className="flex items-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                    Review &amp; Edit Extracted Data
                    {repairEvents.length > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 rounded text-xs bg-amber-100 dark:bg-amber-900/40 text-amber-700 dark:text-amber-300">
                        {repairEvents.length} auto-fixed
                      </span>
                    )}
                    {warnEvents.length > 0 && (
                      <span className="ml-1 px-1.5 py-0.5 rounded text-xs bg-orange-100 dark:bg-orange-900/40 text-orange-700 dark:text-orange-300">
                        {warnEvents.length} trimmed
                      </span>
                    )}
                  </span>
                  <svg className={`w-4 h-4 transition-transform ${showEditPanel ? 'rotate-180' : ''}`} fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" /></svg>
                </button>

                {showEditPanel && (
                  <div className="p-4 space-y-5 bg-white dark:bg-gray-900">

                    {/* Auto-fixes applied (structural repairs) — text derived from event type enum */}
                    {repairEvents.length > 0 && (
                      <div className="rounded-lg border border-amber-200 dark:border-amber-800 bg-amber-50 dark:bg-amber-950/30 px-3 py-2 text-xs text-amber-700 dark:text-amber-300 space-y-1">
                        <p className="font-semibold">{repairEvents.length} field{repairEvents.length !== 1 ? 's' : ''} auto-corrected:</p>
                        <ul className="list-disc list-inside space-y-0.5">
                          {repairEvents.map((r, i) => (
                            <li key={i}>
                              <span className="font-mono text-amber-800 dark:text-amber-200">{r.field}</span>
                              {' — '}{repairLabel(r)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Quality warnings (truncations / inferred dates) — text derived from event type enum */}
                    {warnEvents.length > 0 && (
                      <div className="rounded-lg border border-orange-200 dark:border-orange-800 bg-orange-50 dark:bg-orange-950/30 px-3 py-2 text-xs text-orange-700 dark:text-orange-300 space-y-1">
                        <p className="font-semibold">{warnEvents.length} item{warnEvents.length !== 1 ? 's' : ''} to review:</p>
                        <ul className="list-disc list-inside space-y-0.5">
                          {warnEvents.map((w, i) => (
                            <li key={i}>
                              <span className="font-mono text-orange-800 dark:text-orange-200">{w.field}</span>
                              {' — '}{warnLabel(w)}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Contact Information — lighter normalization (name/email/linkedin preserved) */}
                    <div>
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">Contact Information</h4>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                        {(['name','email','phone','location','linkedin','website'] as const).map(field => (
                          <div key={field}>
                            <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1 capitalize">{field}</label>
                            <input
                              type="text"
                              className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                              value={reviewModel[field] ?? ''}
                              onChange={e => setReviewModel(m => m ? { ...m, [field]: e.target.value } : m)}
                            />
                          </div>
                        ))}
                      </div>
                    </div>

                    {/* Experience entries */}
                    {reviewModel.experience.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">Experience</h4>
                        <div className="space-y-3">
                          {reviewModel.experience.map((exp, i) => (
                            <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                              {(['title','company','location','dates'] as const).map(field => (
                                <div key={field}>
                                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1 capitalize">
                                    {field === 'title' ? 'Job Title' : field}
                                  </label>
                                  <input
                                    type="text"
                                    className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                    value={exp[field] ?? ''}
                                    onChange={e => setReviewModel(m => {
                                      if (!m) return m;
                                      const updated = [...m.experience];
                                      updated[i] = { ...updated[i], [field]: e.target.value };
                                      return { ...m, experience: updated };
                                    })}
                                  />
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Education entries */}
                    {reviewModel.education.length > 0 && (
                      <div>
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-gray-500 dark:text-gray-400 mb-3">Education</h4>
                        <div className="space-y-3">
                          {reviewModel.education.map((edu, i) => (
                            <div key={i} className="grid grid-cols-1 sm:grid-cols-2 gap-2 p-3 rounded-lg bg-gray-50 dark:bg-gray-800/50">
                              {(['school','degree','location','dates'] as const).map(field => (
                                <div key={field}>
                                  <label className="block text-xs text-gray-500 dark:text-gray-400 mb-1 capitalize">
                                    {field === 'school' ? 'Institution' : field}
                                  </label>
                                  <input
                                    type="text"
                                    className="w-full px-2.5 py-1.5 text-sm rounded-md border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 text-gray-900 dark:text-white focus:outline-none focus:ring-1 focus:ring-violet-500"
                                    value={edu[field] ?? ''}
                                    onChange={e => setReviewModel(m => {
                                      if (!m) return m;
                                      const updated = [...m.education];
                                      updated[i] = { ...updated[i], [field]: e.target.value };
                                      return { ...m, education: updated };
                                    })}
                                  />
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="flex justify-end gap-2 pt-1">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => originalJson && setReviewModel(toReviewModel(originalJson))}
                      >
                        Reset
                      </Button>
                      <Button
                        size="sm"
                        disabled={anyCompilePending}
                        className="bg-violet-600 hover:bg-violet-700 text-white"
                        onClick={() => {
                          if (!reviewModel) return;
                          prevLatexRef.current = latexOutput; // capture for diff
                          recompileMutation.mutate({
                            resumeJson: fromReviewModel(reviewModel, originalJson),
                            density: selectedDensity,
                            onePage,
                          });
                        }}
                      >
                        {recompileMutation.isPending ? 'Recompiling…' : 'Recompile PDF'}
                      </Button>
                    </div>
                  </div>
                )}
              </div>
            )}
          </TabsContent>

          <TabsContent value="manage" className="space-y-4">
            {documentsLoading ? (
              <Card>
                <CardContent className="py-8 text-center text-gray-500">
                  Loading your CVs...
                </CardContent>
              </Card>
            ) : cvDocuments.length === 0 ? (
              <Card>
                <CardContent className="py-12 text-center">
                  <FileText className="w-16 h-16 mx-auto mb-4 text-gray-400" />
                  <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                    No CVs yet
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">
                    Create your first professional CV to get started
                  </p>
                  <Button onClick={() => setActiveTab('create')} data-testid="button-create-first-cv">
                    <Plus className="w-4 h-4 mr-2" />
                    Create New CV
                  </Button>
                </CardContent>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {cvDocuments.map((cv: CVDocument) => (
                  <Card key={cv.id} data-testid={`cv-card-${cv.id}`}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        <span className="truncate">{cv.title}</span>
                        <Badge variant={cv.status === 'completed' ? 'default' : 'outline'}>
                          {cv.status}
                        </Badge>
                      </CardTitle>
                      <CardDescription>
                        Created {new Date(cv.createdAt).toLocaleDateString()}
                      </CardDescription>
                    </CardHeader>
                    <CardContent className="space-y-3">
                      <div className="flex flex-wrap gap-2">
                        <Button
                          onClick={() => handleGeneratePDF(cv.id)}
                          disabled={generatePDFMutation.isPending}
                          size="sm"
                          data-testid={`button-generate-pdf-${cv.id}`}
                        >
                          <Download className="w-4 h-4 mr-1" />
                          {cv.status === 'completed' ? 'Re-generate' : 'Generate PDF'}
                        </Button>
                        {cv.pdfFilePath && (
                          <Button
                            onClick={() => window.open(cv.pdfFilePath, '_blank')}
                            size="sm"
                            variant="outline"
                            data-testid={`button-view-pdf-${cv.id}`}
                          >
                            <Eye className="w-4 h-4 mr-1" />
                            View
                          </Button>
                        )}
                      </div>
                      <div className="text-xs text-gray-500">
                        Generated {cv.generationCount} time{cv.generationCount !== 1 ? 's' : ''}
                      </div>
                      <Separator />
                      <Button
                        onClick={() => handleDeleteCV(cv.id)}
                        disabled={deleteCVMutation.isPending}
                        variant="outline"
                        size="sm"
                        className="w-full text-red-600 hover:text-red-700"
                        data-testid={`button-delete-cv-${cv.id}`}
                      >
                        <Trash2 className="w-4 h-4 mr-1" />
                        Delete
                      </Button>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>

          {/* ── Metrics tab — internal analytics for platform_owner ── */}
          <TabsContent value="metrics" className="space-y-6">
            <MetricsDashboard />
          </TabsContent>

        </Tabs>

        {/* ── My Saved CVs panel ── */}
        {savedCvs.length > 0 && (
          <div className="mt-6 border border-indigo-200 dark:border-indigo-800 rounded-xl overflow-hidden">
            <button
              className="w-full flex items-center justify-between px-4 py-3 bg-indigo-50 dark:bg-indigo-950/40 hover:bg-indigo-100 dark:hover:bg-indigo-900/40 text-sm font-medium text-indigo-700 dark:text-indigo-300 transition-colors"
              onClick={() => setShowSavedCvs(p => !p)}
            >
              <span className="flex items-center gap-2">
                <BookMarked className="w-4 h-4" />
                My Saved CVs
                <span className="px-1.5 py-0.5 rounded text-xs bg-indigo-100 dark:bg-indigo-900/50 text-indigo-600 dark:text-indigo-400">
                  {savedCvs.length}
                </span>
              </span>
              <ChevronDown className={`w-4 h-4 transition-transform ${showSavedCvs ? 'rotate-180' : ''}`} />
            </button>
            {showSavedCvs && (
              <div className="p-4 bg-white dark:bg-gray-900 space-y-2">
                {savedCvs.map((s: any) => (
                  <div key={s.id} className="flex items-center justify-between gap-3 px-3 py-2.5 rounded-lg border border-gray-100 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 text-sm">
                    <div className="flex items-center gap-3 min-w-0">
                      <FileText className="w-4 h-4 text-indigo-400 flex-shrink-0" />
                      <div className="min-w-0">
                        <p className="font-medium text-gray-800 dark:text-gray-200 truncate">{s.name}</p>
                        <p className="text-xs text-gray-400 dark:text-gray-500">
                          {new Date(s.created_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                          {s.industry && ` · ${s.industry.replace(/-/g, ' ')}`}
                          {s.fit_status && s.fit_status !== 'fit' && ` · ${s.fit_status.replace('_', ' ')}`}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-1 flex-shrink-0">
                      {s.pdf_filename && (
                        <a
                          href={`/api/cv/saves/${s.id}/pdf`}
                          download="cv.pdf"
                          title="Download saved PDF"
                          className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors"
                        >
                          <Download className="w-3 h-3" />PDF
                        </a>
                      )}
                      <button
                        onClick={async () => {
                          try {
                            const res = await fetch(`/api/cv/saves/${s.id}`);
                            const data = await res.json();
                            if (data.latex_source) {
                              setLatexOutput(data.latex_source);
                              setPdfId(null);
                              setStudioView('code');
                              toast({ title: 'CV loaded', description: `"${s.name}" loaded into the editor. Click Recompile to rebuild the PDF.` });
                            }
                          } catch { toast({ title: 'Failed to load', variant: 'destructive' }); }
                        }}
                        title="Load LaTeX into editor"
                        className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
                      >
                        <FolderOpen className="w-3 h-3" />Load
                      </button>
                      <button
                        onClick={() => deleteSaveMutation.mutate(s.id)}
                        title="Delete this saved CV"
                        className="flex items-center gap-1 px-2 py-1 rounded text-xs font-medium text-red-500 hover:bg-red-50 dark:hover:bg-red-950/30 transition-colors"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>

    {/* ── Save CV dialog ── */}
    <Dialog open={showSaveDialog} onOpenChange={setShowSaveDialog}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Save className="w-4 h-4 text-indigo-500" />Save CV to Library
          </DialogTitle>
        </DialogHeader>
        <div className="space-y-3 py-2">
          <Label htmlFor="cv-save-name" className="text-sm font-medium">Name this CV</Label>
          <Input
            id="cv-save-name"
            value={saveName}
            onChange={e => setSaveName(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleConfirmSave()}
            placeholder="e.g. Software Engineer CV — March 2025"
            autoFocus
          />
          <p className="text-xs text-gray-400">Saves the LaTeX source and PDF. You can load it back into the editor at any time.</p>
        </div>
        <DialogFooter className="gap-2">
          <Button variant="outline" onClick={() => setShowSaveDialog(false)} disabled={saveStatus === 'saving'}>
            Cancel
          </Button>
          <Button
            onClick={handleConfirmSave}
            disabled={!saveName.trim() || saveStatus === 'saving'}
            className="bg-indigo-600 hover:bg-indigo-700 text-white"
          >
            {saveStatus === 'saving' ? (
              <><RefreshCw className="w-3 h-3 mr-1.5 animate-spin" />Saving…</>
            ) : (
              <><Save className="w-3 h-3 mr-1.5" />Save CV</>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
    </>
  );
}

type MetricsWindow = '24h' | '7d' | 'all';
const WINDOW_LABELS: Record<MetricsWindow, string> = { '24h': 'Last 24h', '7d': 'Last 7 days', 'all': 'All time' };

// ── Internal Metrics Dashboard (platform_owner only) ─────────────────────────
function MetricsDashboard() {
  const [metricsWindow, setMetricsWindow] = useState<MetricsWindow>('all');

  const { data, isLoading, error } = useQuery<any>({
    queryKey: ['/api/cv/metrics', metricsWindow],
    queryFn: async () => {
      const res = await fetch(`/api/cv/metrics?window=${metricsWindow}`, { credentials: 'include' });
      if (!res.ok) throw new Error('Metrics fetch failed');
      return res.json();
    },
    refetchInterval: 60_000,
  });

  if (isLoading) return (
    <div className="flex items-center justify-center h-48 text-gray-400 gap-2">
      <BarChart3 className="w-5 h-5 animate-pulse" />Loading metrics…
    </div>
  );
  if (error || !data) return (
    <div className="flex flex-col items-center justify-center h-48 text-gray-400 gap-2">
      <AlertTriangle className="w-8 h-8 text-amber-400" />
      <p className="font-medium">Metrics unavailable</p>
      <p className="text-sm">Restricted to platform owner account.</p>
    </div>
  );

  const s = data.summary;
  const total   = Number(s.total   || 0);
  const success = Number(s.successes || 0);
  const fitCount = Number(s.fit_count || 0);
  const compCount = Number(s.compressed_count || 0);
  const bestCount = Number(s.best_effort_count || 0);
  const successRate = total ? Math.round((success / total) * 100) : 0;

  const statCards = [
    { label: 'Total Compiles',    value: total,                         icon: BarChart3,    color: 'text-blue-600 dark:text-blue-400',  bg: 'bg-blue-50 dark:bg-blue-950/30'  },
    { label: 'Success Rate',      value: `${successRate}%`,             icon: TrendingUp,   color: 'text-emerald-600 dark:text-emerald-400', bg: 'bg-emerald-50 dark:bg-emerald-950/30' },
    { label: 'Avg Total Time',    value: s.avg_total_ms ? `${(s.avg_total_ms/1000).toFixed(1)}s` : '—', icon: Clock, color: 'text-amber-600 dark:text-amber-400', bg: 'bg-amber-50 dark:bg-amber-950/30' },
    { label: 'Avg AI Time',       value: s.avg_ai_ms ? `${(s.avg_ai_ms/1000).toFixed(1)}s` : '—',      icon: Sparkles, color: 'text-violet-600 dark:text-violet-400', bg: 'bg-violet-50 dark:bg-violet-950/30' },
    { label: 'Avg Compile Time',  value: s.avg_compile_ms ? `${(s.avg_compile_ms/1000).toFixed(1)}s` : '—', icon: Wand2, color: 'text-orange-600 dark:text-orange-400', bg: 'bg-orange-50 dark:bg-orange-950/30' },
    { label: 'Avg Repairs/Run',   value: s.avg_repairs ? Number(s.avg_repairs).toFixed(1) : '0',       icon: CheckCircle2, color: 'text-teal-600 dark:text-teal-400', bg: 'bg-teal-50 dark:bg-teal-950/30' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3 flex-wrap">
        <div className="flex items-center gap-3">
          <div className="p-2 rounded-lg bg-amber-100 dark:bg-amber-950/40">
            <BarChart3 className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 dark:text-gray-100">AI CV Studio — Internal Metrics</h3>
            <p className="text-sm text-gray-500 dark:text-gray-400">
              {WINDOW_LABELS[metricsWindow]} · {total} events
              {metricsWindow === 'all' && s.first_event ? ` · since ${new Date(s.first_event).toLocaleDateString()}` : ''}
            </p>
          </div>
        </div>
        {/* Time-window selector */}
        <div className="flex items-center rounded-lg border dark:border-gray-700 bg-white dark:bg-gray-900 shadow-sm overflow-hidden divide-x dark:divide-gray-700">
          {(['24h', '7d', 'all'] as MetricsWindow[]).map(w => (
            <button
              key={w}
              onClick={() => setMetricsWindow(w)}
              className={`px-3 py-1.5 text-xs font-medium transition-colors ${
                metricsWindow === w
                  ? 'bg-amber-600 text-white'
                  : 'text-gray-600 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800'
              }`}
            >
              {WINDOW_LABELS[w]}
            </button>
          ))}
        </div>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {statCards.map(({ label, value, icon: Icon, color, bg }) => (
          <Card key={label} className="text-center">
            <CardContent className="pt-4 pb-4 px-3">
              <div className={`w-8 h-8 rounded-lg ${bg} flex items-center justify-center mx-auto mb-2`}>
                <Icon className={`w-4 h-4 ${color}`} />
              </div>
              <p className="text-xl font-bold text-gray-900 dark:text-gray-100">{String(value)}</p>
              <p className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">{label}</p>
            </CardContent>
          </Card>
        ))}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Fit status distribution */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-emerald-500" />Fit Status Distribution
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {[
              { label: 'Fits cleanly', count: fitCount, color: 'bg-emerald-500' },
              { label: 'Compressed',   count: compCount, color: 'bg-amber-500' },
              { label: 'Best effort',  count: bestCount, color: 'bg-orange-500' },
            ].map(({ label, count, color }) => (
              <div key={label}>
                <div className="flex justify-between text-xs mb-1">
                  <span className="text-gray-600 dark:text-gray-400">{label}</span>
                  <span className="font-medium text-gray-900 dark:text-gray-100">{count} ({total ? Math.round((count/total)*100) : 0}%)</span>
                </div>
                <div className="w-full bg-gray-100 dark:bg-gray-800 rounded-full h-1.5">
                  <div className={`${color} h-1.5 rounded-full transition-all duration-700`} style={{ width: total ? `${(count/total)*100}%` : '0%' }} />
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Industry breakdown */}
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <Briefcase className="w-4 h-4 text-blue-500" />Top Industries
            </CardTitle>
          </CardHeader>
          <CardContent>
            {data.byIndustry?.length ? (
              <div className="space-y-1.5">
                {data.byIndustry.slice(0, 6).map((row: any) => (
                  <div key={row.industry} className="flex justify-between items-center text-xs">
                    <span className="text-gray-600 dark:text-gray-400 capitalize">{(row.industry || 'unknown').replace(/-/g, ' ')}</span>
                    <span className="font-semibold text-gray-900 dark:text-gray-100 tabular-nums">{row.count}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-gray-400 text-center py-4">No industry data yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Recent errors */}
      {data.recentErrors?.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2 text-red-600 dark:text-red-400">
              <AlertTriangle className="w-4 h-4" />Recent Failures ({data.recentErrors.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-1 font-mono text-xs">
              {data.recentErrors.map((e: any, i: number) => (
                <div key={i} className="flex items-center gap-3 text-gray-600 dark:text-gray-400 py-0.5 border-b dark:border-gray-800 last:border-0">
                  <span className="text-red-500">✗</span>
                  <span className="text-gray-400">{e.req_id}</span>
                  <span>{e.event_type}</span>
                  {e.total_ms && <span className="ml-auto text-gray-400">{(e.total_ms/1000).toFixed(1)}s</span>}
                  <span className="text-gray-400">{new Date(e.created_at).toLocaleString()}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 30-day activity */}
      {data.last30Days?.length > 0 && (
        <Card>
          <CardHeader className="pb-2">
            <CardTitle className="text-sm flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-blue-500" />Last 30 Days
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
              {data.last30Days.slice(0, 12).map((d: any) => (
                <div key={d.day} className="text-center p-2 rounded-lg bg-gray-50 dark:bg-gray-800">
                  <p className="text-xs font-semibold text-gray-900 dark:text-gray-100">{d.total}</p>
                  <p className="text-[10px] text-gray-400">{new Date(d.day).toLocaleDateString('en', { month: 'short', day: 'numeric' })}</p>
                  <p className="text-[10px] text-emerald-500">{d.ok} ok</p>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
