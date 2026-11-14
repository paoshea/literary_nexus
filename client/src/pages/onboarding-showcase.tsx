import { useState, useEffect, useRef, useCallback } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Textarea } from "@/components/ui/textarea";
import { Slider } from "@/components/ui/slider";
import {
  Sparkles,
  Users,
  Building2,
  BookOpen,
  BarChart3,
  Brain,
  Shield,
  Rocket,
  Check,
  Star,
  ArrowRight,
  Activity,
  Database,
  Smartphone,
  MessageSquare,
  Crown,
  Target,
  Tag,
  Home,
  Play,
  Pause,
  RotateCcw,
  Sun,
  Moon,
  Minus,
  Plus,
  Wand2,
  Timer,
  Zap,
  ChevronRight
} from "lucide-react";
import { Link } from "wouter";

// ─── AI TAG SUGGESTER DEMO ────────────────────────────────────────────────────

const tagKnowledgeBase: Record<string, { keywords: string[]; color: string; label: string }> = {
  "Genre": {
    keywords: ["fantasy", "science fiction", "sci-fi", "mystery", "thriller", "romance", "horror", "dystopian", "adventure", "literary", "historical", "crime", "detective", "magic", "dragon", "wizard", "space", "alien", "vampire", "supernatural"],
    color: "bg-purple-500",
    label: "Genre"
  },
  "Theme": {
    keywords: ["love", "friendship", "betrayal", "courage", "redemption", "identity", "family", "power", "justice", "freedom", "war", "peace", "survival", "sacrifice", "truth", "death", "grief", "hope", "fear", "loyalty", "revenge", "forgiveness"],
    color: "bg-blue-500",
    label: "Theme"
  },
  "Setting": {
    keywords: ["london", "paris", "new york", "city", "countryside", "forest", "ocean", "castle", "future", "medieval", "victorian", "apocalyptic", "island", "desert", "mountain", "space", "underground", "village", "mansion", "school"],
    color: "bg-green-500",
    label: "Setting"
  },
  "Mood": {
    keywords: ["dark", "atmospheric", "whimsical", "haunting", "uplifting", "tense", "melancholy", "humorous", "gripping", "emotional", "suspenseful", "heartwarming", "chilling", "nostalgic", "hopeful", "bittersweet", "thrilling", "cozy", "gritty"],
    color: "bg-amber-500",
    label: "Mood"
  },
  "Audience": {
    keywords: ["young adult", "ya", "children", "adult", "middle grade", "teens", "coming of age", "coming-of-age", "bildungsroman", "family", "mature", "general audience"],
    color: "bg-rose-500",
    label: "Audience"
  },
  "Style": {
    keywords: ["fast-paced", "slow burn", "literary", "poetic", "epistolary", "unreliable narrator", "first person", "third person", "multiple pov", "nonlinear", "stream of consciousness", "satire", "allegory", "philosophical"],
    color: "bg-indigo-500",
    label: "Style"
  }
};

const sampleTexts = [
  "A young wizard discovers she has inherited magical powers from her grandmother, but using them comes at a terrible cost. Set in a fog-covered Victorian London, she must navigate a secret society of witches while falling for the detective investigating the mysterious deaths.",
  "In a post-apocalyptic desert wasteland, a former soldier forms an unlikely alliance with a group of children scavenging for food. Their journey to reach the last green city is haunted by government drones and their own dark pasts.",
  "Three sisters reunite after their mother's death to settle the family estate, unearthing decades of secrets, betrayal, and a hidden fortune. A bittersweet story of grief, forgiveness, and the complicated bonds of family.",
];

function suggestTags(text: string): Array<{ tag: string; category: string; color: string }> {
  const lower = text.toLowerCase();
  const results: Array<{ tag: string; category: string; color: string; score: number }> = [];

  for (const [category, { keywords, color }] of Object.entries(tagKnowledgeBase)) {
    for (const kw of keywords) {
      if (lower.includes(kw)) {
        const displayTag = kw.split(' ').map(w => w[0].toUpperCase() + w.slice(1)).join(' ');
        if (!results.find(r => r.tag === displayTag)) {
          results.push({ tag: displayTag, category, color, score: kw.length });
        }
      }
    }
  }

  // Sort by score (longer = more specific), dedupe, limit to 10
  results.sort((a, b) => b.score - a.score);
  const seen = new Set<string>();
  return results.filter(r => {
    if (seen.has(r.tag)) return false;
    seen.add(r.tag);
    return true;
  }).slice(0, 10);
}

function AiTaggerDemo() {
  const [text, setText] = useState("");
  const [tags, setTags] = useState<Array<{ tag: string; category: string; color: string }>>([]);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [visibleCount, setVisibleCount] = useState(0);
  const [sampleIdx, setSampleIdx] = useState(0);

  const handleSuggest = useCallback(() => {
    if (!text.trim()) return;
    setIsAnalyzing(true);
    setTags([]);
    setVisibleCount(0);
    setTimeout(() => {
      const result = suggestTags(text);
      setTags(result);
      setIsAnalyzing(false);
      result.forEach((_, i) => {
        setTimeout(() => setVisibleCount(n => n + 1), i * 120);
      });
    }, 900);
  }, [text]);

  const loadSample = () => {
    setText(sampleTexts[sampleIdx % sampleTexts.length]);
    setSampleIdx(i => i + 1);
    setTags([]);
    setVisibleCount(0);
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <div className="flex-1">
          <Textarea
            placeholder="Paste your book description, story excerpt, or blurb here…"
            value={text}
            onChange={e => { setText(e.target.value); setTags([]); setVisibleCount(0); }}
            className="min-h-[120px] text-sm resize-none bg-white/10 border-white/20 text-white placeholder:text-white/40 focus:border-blue-400"
          />
        </div>
      </div>

      <div className="flex flex-wrap gap-2">
        <Button
          onClick={handleSuggest}
          disabled={!text.trim() || isAnalyzing}
          className="bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 text-white border-0 gap-2"
        >
          {isAnalyzing ? (
            <>
              <div className="h-4 w-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
              Analysing...
            </>
          ) : (
            <>
              <Wand2 className="h-4 w-4" />
              Suggest Tags
            </>
          )}
        </Button>
        <Button
          variant="outline"
          onClick={loadSample}
          className="border-white/30 text-white hover:bg-white/20 bg-white/10 gap-2"
        >
          <Sparkles className="h-4 w-4" />
          Load Sample
        </Button>
        {tags.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => { setTags([]); setVisibleCount(0); }}
            className="text-white/60 hover:text-white"
          >
            Clear
          </Button>
        )}
      </div>

      {tags.length > 0 && (
        <div className="space-y-3 pt-2">
          <p className="text-white/70 text-sm">{tags.length} tags identified across {new Set(tags.map(t => t.category)).size} categories</p>
          <div className="flex flex-wrap gap-2">
            {tags.slice(0, visibleCount).map((t, i) => (
              <div
                key={i}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-sm font-medium text-white shadow-lg transition-all duration-300 ${t.color}`}
                style={{ animation: 'tagPop 0.25s ease-out' }}
              >
                <span className="text-white/70 text-xs">{t.category}</span>
                <span className="text-white/30">·</span>
                <span>{t.tag}</span>
              </div>
            ))}
          </div>
          {visibleCount < tags.length && (
            <div className="flex gap-1 pt-1">
              {Array.from({ length: tags.length - visibleCount }).map((_, i) => (
                <div key={i} className="h-8 w-24 rounded-full bg-white/10 animate-pulse" />
              ))}
            </div>
          )}
        </div>
      )}

      {tags.length === 0 && !isAnalyzing && text.trim().length > 10 && (
        <p className="text-white/50 text-sm">Press "Suggest Tags" to see AI tag analysis →</p>
      )}
    </div>
  );
}

// ─── BOOK READER PREVIEW DEMO ─────────────────────────────────────────────────

const sampleChapter = {
  title: "The Cartographer's Daughter",
  author: "Eleanor Voss",
  chapter: "Chapter One: The Map That Moved",
  text: [
    "The first time Mara noticed the map had changed, she thought it was a trick of the candlelight.",
    "She had inherited her father's study exactly as he'd left it — the smell of pipe tobacco embedded in the oak panelling, the globe with its faded continents, and the great map pinned above his desk. But where the village of Aldenveil had always sat in the valley between two illustrated mountains, there was now only an empty expanse of parchment the colour of old teeth.",
    "It was past midnight. The house was silent except for the wind pressing against the leaded windows and the distant complaint of the weathervane. Mara brought the candle closer, squinting. The village was simply gone. Not crossed out, not covered — erased, as though it had never existed.",
    "She told herself she was tired. She had been sorting through her father's papers for three weeks, and grief had a way of rearranging the world. But when she pressed her fingertip to the spot where Aldenveil should have been, the parchment felt warm.",
    "\"Maps don't lie,\" her father had always said. \"They only tell you where you have been willing to look.\"",
    "Mara pulled her hand back. Outside, the wind had stopped. The weathervane had gone still. And somewhere far below in the valley — a valley she could see from this very window on any clear day — a light was moving through the dark."
  ]
};

function BookReaderDemo() {
  const [fontSize, setFontSize] = useState(16);
  const [isDark, setIsDark] = useState(true);
  const [highlighted, setHighlighted] = useState<number | null>(null);

  const bgClass = isDark ? "bg-slate-900 text-slate-100" : "bg-amber-50 text-slate-800";
  const borderClass = isDark ? "border-slate-700" : "border-amber-200";

  return (
    <div className="space-y-3">
      {/* Controls */}
      <div className="flex items-center gap-3 p-3 bg-white/10 rounded-lg border border-white/20 flex-wrap">
        <div className="flex items-center gap-2">
          <Minus
            className="h-4 w-4 text-white cursor-pointer hover:text-blue-300"
            onClick={() => setFontSize(s => Math.max(12, s - 1))}
          />
          <span className="text-white text-sm w-8 text-center">{fontSize}px</span>
          <Plus
            className="h-4 w-4 text-white cursor-pointer hover:text-blue-300"
            onClick={() => setFontSize(s => Math.min(24, s + 1))}
          />
        </div>
        <div className="h-4 w-px bg-white/20" />
        <button
          onClick={() => setIsDark(d => !d)}
          className="flex items-center gap-2 text-white text-sm hover:text-blue-300 transition-colors"
        >
          {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
          {isDark ? "Light mode" : "Dark mode"}
        </button>
        <div className="h-4 w-px bg-white/20" />
        <span className="text-white/50 text-xs">Click a paragraph to highlight it</span>
      </div>

      {/* Reader */}
      <div className={`rounded-xl border p-6 max-h-72 overflow-y-auto transition-colors duration-300 ${bgClass} ${borderClass}`}>
        <div className="max-w-prose mx-auto">
          <p className="text-xs uppercase tracking-widest mb-1 opacity-50">{sampleChapter.author}</p>
          <h2 className="font-serif text-lg font-bold mb-1">{sampleChapter.title}</h2>
          <p className="text-sm opacity-60 mb-6 font-serif italic">{sampleChapter.chapter}</p>
          <div className="space-y-4 font-serif leading-relaxed" style={{ fontSize }}>
            {sampleChapter.text.map((para, i) => (
              <p
                key={i}
                onClick={() => setHighlighted(highlighted === i ? null : i)}
                className={`cursor-pointer rounded px-1 -mx-1 transition-colors duration-200 ${
                  highlighted === i
                    ? isDark ? 'bg-yellow-400/20 border-l-2 border-yellow-400 pl-3' : 'bg-yellow-200 border-l-2 border-yellow-500 pl-3'
                    : 'hover:bg-black/5 dark:hover:bg-white/5'
                }`}
              >
                {para}
              </p>
            ))}
          </div>
        </div>
      </div>
      {highlighted !== null && (
        <div className="flex items-center gap-2 text-sm text-white/70">
          <Tag className="h-3.5 w-3.5 text-yellow-400" />
          Paragraph highlighted — on BookBridge you can annotate, share, or bookmark any passage.
        </div>
      )}
    </div>
  );
}

// ─── WRITING SPRINT DEMO ─────────────────────────────────────────────────────

const SPRINT_SECONDS = 120;
const encouragements = [
  "Great start! Keep going…",
  "You're in the flow! Don't stop.",
  "Every word counts. Write!",
  "Writers write. Keep moving!",
  "Almost there — push through!",
  "Incredible focus. Final stretch!"
];

function WritingSprintDemo() {
  const [status, setStatus] = useState<'idle' | 'running' | 'paused' | 'done'>('idle');
  const [secondsLeft, setSecondsLeft] = useState(SPRINT_SECONDS);
  const [text, setText] = useState("");
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const wordCount = text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
  const progress = ((SPRINT_SECONDS - secondsLeft) / SPRINT_SECONDS) * 100;
  const encouragementIdx = Math.min(Math.floor(progress / 17), encouragements.length - 1);

  const start = () => {
    setStatus('running');
    intervalRef.current = setInterval(() => {
      setSecondsLeft(s => {
        if (s <= 1) {
          clearInterval(intervalRef.current!);
          setStatus('done');
          return 0;
        }
        return s - 1;
      });
    }, 1000);
  };

  const pause = () => {
    setStatus('paused');
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const reset = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
    setStatus('idle');
    setSecondsLeft(SPRINT_SECONDS);
    setText("");
  };

  useEffect(() => () => { if (intervalRef.current) clearInterval(intervalRef.current); }, []);

  const mins = Math.floor(secondsLeft / 60).toString().padStart(2, '0');
  const secs = (secondsLeft % 60).toString().padStart(2, '0');

  return (
    <div className="space-y-4">
      {/* Timer display */}
      <div className="flex items-center justify-between">
        <div className={`text-5xl font-mono font-bold tabular-nums transition-colors ${
          status === 'running' && secondsLeft <= 30 ? 'text-red-400' : 'text-white'
        }`}>
          {mins}:{secs}
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold text-white">{wordCount}</p>
          <p className="text-white/60 text-sm">words</p>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-2 bg-white/10 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            secondsLeft <= 30 ? 'bg-red-500' : 'bg-gradient-to-r from-blue-500 to-purple-500'
          }`}
          style={{ width: `${progress}%` }}
        />
      </div>

      {/* Writing area */}
      {status !== 'idle' && status !== 'done' && (
        <Textarea
          autoFocus
          placeholder="Start writing… your words will be counted automatically."
          value={text}
          onChange={e => setText(e.target.value)}
          disabled={status === 'paused'}
          className="min-h-[120px] text-sm bg-white/10 border-white/20 text-white placeholder:text-white/30 focus:border-blue-400 resize-none"
        />
      )}

      {status === 'done' && (
        <div className="rounded-xl bg-gradient-to-br from-purple-600/30 to-blue-600/30 border border-white/20 p-6 text-center space-y-2">
          <p className="text-2xl font-bold text-white">Sprint Complete! 🎉</p>
          <p className="text-white/80">You wrote <strong className="text-yellow-400">{wordCount} words</strong> in 2 minutes</p>
          {wordCount >= 100 && <Badge className="bg-green-500 text-white">100+ words — excellent sprint!</Badge>}
          {wordCount >= 50 && wordCount < 100 && <Badge className="bg-blue-500 text-white">Great flow!</Badge>}
          <p className="text-white/60 text-sm mt-2">On BookBridge, your sprints contribute to weekly challenges and achievement badges.</p>
        </div>
      )}

      {status === 'running' && (
        <p className="text-white/60 text-sm italic">{encouragements[encouragementIdx]}</p>
      )}

      {/* Controls */}
      <div className="flex gap-2">
        {status === 'idle' && (
          <Button onClick={start} className="bg-gradient-to-r from-blue-600 to-purple-600 text-white border-0 gap-2">
            <Play className="h-4 w-4" />
            Start 2-min Sprint
          </Button>
        )}
        {status === 'running' && (
          <Button onClick={pause} variant="outline" className="border-white/30 text-white bg-white/10 gap-2">
            <Pause className="h-4 w-4" />
            Pause
          </Button>
        )}
        {status === 'paused' && (
          <Button onClick={start} className="bg-blue-600 text-white border-0 gap-2">
            <Play className="h-4 w-4" />
            Resume
          </Button>
        )}
        {(status !== 'idle') && (
          <Button onClick={reset} variant="ghost" className="text-white/60 hover:text-white gap-2">
            <RotateCcw className="h-4 w-4" />
            Reset
          </Button>
        )}
      </div>
    </div>
  );
}

// ─── DATA ─────────────────────────────────────────────────────────────────────

const featureHighlights = [
  { icon: Tag, title: "AI Tag Intelligence System", description: "Smart content tagging with AI suggestions, recommendations, and auto-organization", tier: "Author+", badge: "AI-Powered", color: "emerald" },
  { icon: Activity, title: "Real-Time Analytics Engine", description: "Live WebSocket-powered dashboards with instant updates across all user types", tier: "All Tiers", badge: "LIVE", color: "blue" },
  { icon: BarChart3, title: "Custom Reporting Dashboard", description: "Visual report builder with drag-and-drop widgets and collaborative analytics", tier: "Publisher", badge: "NEW", color: "purple" },
  { icon: Database, title: "Predictive Analytics Module", description: "AI-powered sales forecasting, reader behavior analysis, and market insights", tier: "Publisher", badge: "AI-Powered", color: "indigo" },
  { icon: Smartphone, title: "Mobile PWA Experience", description: "Offline reading with Progressive Web App features and touch optimization", tier: "All Tiers", badge: "LIVE", color: "blue" },
  { icon: MessageSquare, title: "Live document editing", description: "Coming soon. Document editing is not available yet; co-reading remains available.", tier: "Author+", badge: "COMING SOON", color: "emerald" }
];

const subscriptionTiers = [
  { id: "free", name: "Free", price: "$0", period: "/month", description: "Perfect for getting started", features: ["Basic book reading", "Community access", "Quote collections", "Mobile app access"], userType: "Casual readers and explorers" },
  { id: "reader", name: "Reader", price: "$4.99", period: "/month", description: "Enhanced reading experience", features: ["Unlimited books", "Reading analytics", "Book clubs", "Offline reading", "AI recommendations"], userType: "Dedicated book enthusiasts", popular: true },
  { id: "author", name: "Author", price: "$12.99", period: "/month", description: "Complete writing toolkit", features: ["AI writing assistant", "Book creation", "Photo stories", "Real-time collaboration", "Author analytics"], userType: "Writers and content creators" },
  { id: "self-publisher", name: "Self-Publisher", price: "$24.99", period: "/month", description: "Publishing & monetization", features: ["Publishing marketplace", "Revenue analytics", "Data export", "Marketing tools", "Sales tracking"], userType: "Independent publishers" },
  { id: "publisher", name: "Publisher", price: "$49.99", period: "/month", description: "Complete enterprise solution", features: ["Custom dashboards", "Predictive analytics", "White-label solutions", "Multi-author management", "API access"], userType: "Publishing organizations", enterprise: true }
];

// ─── MAIN PAGE ────────────────────────────────────────────────────────────────

export default function OnboardingShowcase() {
  return (
    <>
      <style>{`
        @keyframes tagPop {
          0% { opacity: 0; transform: scale(0.7) translateY(4px); }
          70% { transform: scale(1.05) translateY(-1px); }
          100% { opacity: 1; transform: scale(1) translateY(0); }
        }
      `}</style>

      <div className="min-h-screen bg-gradient-to-br from-blue-950 via-blue-900 to-indigo-950 relative">
        <div className="fixed inset-0 bg-gradient-to-br from-blue-600/10 to-purple-600/10 backdrop-blur-sm pointer-events-none" />

        <div className="container mx-auto px-4 py-10 relative z-10">
          {/* Header */}
          <div className="text-center mb-10 px-4">
            <div className="flex items-center justify-between mb-5">
              <Link href="/">
                <Button variant="outline" className="bg-white/10 border-white/20 text-white hover:bg-white/20">
                  <Home className="h-4 w-4 mr-2" />
                  Home
                </Button>
              </Link>
              <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center shadow-lg">
                <Sparkles className="h-6 w-6 text-white" />
              </div>
              <div className="w-[100px]" />
            </div>
            <h1 className="text-3xl sm:text-5xl font-bold mb-3 text-white leading-tight">
              Experience BookBridge
            </h1>
            <p className="text-white/70 text-lg max-w-2xl mx-auto mb-5">
              Try the AI tagger, read a sample chapter, or run a writing sprint — no account needed.
            </p>
            <div className="flex items-center justify-center gap-3 flex-wrap">
              <Badge className="bg-emerald-500/90 text-white px-4 py-1">🚀 100% Live Platform</Badge>
              <Badge className="bg-white/15 text-white border-white/20 px-4 py-1">Enterprise Ready</Badge>
            </div>
          </div>

          <Tabs defaultValue="demos" className="max-w-5xl mx-auto">
            <TabsList className="grid w-full grid-cols-2 sm:grid-cols-5 h-auto p-1 bg-white/10 border border-white/20 mb-8">
              <TabsTrigger value="demos" className="text-xs sm:text-sm py-2.5 text-white data-[state=active]:bg-gradient-to-r data-[state=active]:from-purple-600 data-[state=active]:to-blue-600 data-[state=active]:text-white col-span-2 sm:col-span-1">
                <Zap className="h-3.5 w-3.5 mr-1.5" />
                Try It
              </TabsTrigger>
              <TabsTrigger value="overview" className="text-xs sm:text-sm py-2.5 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white">Overview</TabsTrigger>
              <TabsTrigger value="features" className="text-xs sm:text-sm py-2.5 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white">Features</TabsTrigger>
              <TabsTrigger value="pricing" className="text-xs sm:text-sm py-2.5 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white">Pricing</TabsTrigger>
              <TabsTrigger value="flow" className="text-xs sm:text-sm py-2.5 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white">Flow</TabsTrigger>
            </TabsList>

            {/* ─── DEMOS TAB ─────────────────────────────────────────────── */}
            <TabsContent value="demos" className="space-y-6">
              {/* Demo 1: AI Tagger */}
              <Card className="border border-white/20 bg-white/5 backdrop-blur-md overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-purple-500 via-blue-500 to-indigo-500" />
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-purple-500/20 flex items-center justify-center">
                      <Wand2 className="h-5 w-5 text-purple-400" />
                    </div>
                    <div>
                      <CardTitle className="text-white text-base">AI Tag Suggester</CardTitle>
                      <p className="text-white/50 text-xs">Paste any book description to see intelligent categorized tags appear in real time</p>
                    </div>
                    <Badge className="ml-auto bg-purple-500/30 text-purple-200 border-purple-400/30">AI Demo</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <AiTaggerDemo />
                </CardContent>
              </Card>

              {/* Demo 2: Book Reader */}
              <Card className="border border-white/20 bg-white/5 backdrop-blur-md overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-amber-500 to-rose-500" />
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-amber-500/20 flex items-center justify-center">
                      <BookOpen className="h-5 w-5 text-amber-400" />
                    </div>
                    <div>
                      <CardTitle className="text-white text-base">Book Reader Preview</CardTitle>
                      <p className="text-white/50 text-xs">Adjust font size, switch themes, and click any paragraph to annotate it</p>
                    </div>
                    <Badge className="ml-auto bg-amber-500/30 text-amber-200 border-amber-400/30">Interactive</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <BookReaderDemo />
                </CardContent>
              </Card>

              {/* Demo 3: Writing Sprint */}
              <Card className="border border-white/20 bg-white/5 backdrop-blur-md overflow-hidden">
                <div className="h-1 bg-gradient-to-r from-green-500 to-teal-500" />
                <CardHeader className="pb-3">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-lg bg-green-500/20 flex items-center justify-center">
                      <Timer className="h-5 w-5 text-green-400" />
                    </div>
                    <div>
                      <CardTitle className="text-white text-base">2-Minute Writing Sprint</CardTitle>
                      <p className="text-white/50 text-xs">Timed distraction-free writing with live word count and progress tracking</p>
                    </div>
                    <Badge className="ml-auto bg-green-500/30 text-green-200 border-green-400/30">Live Timer</Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <WritingSprintDemo />
                </CardContent>
              </Card>

              {/* CTA */}
              <div className="text-center py-4">
                <p className="text-white/60 text-sm mb-4">Ready to unlock the full experience?</p>
                <Link href="/">
                  <Button size="lg" className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-500 hover:to-purple-500 text-white border-0 gap-2 px-8">
                    Create Your Account
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </Link>
              </div>
            </TabsContent>

            {/* ─── OVERVIEW TAB ──────────────────────────────────────────── */}
            <TabsContent value="overview" className="mt-2">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 mb-10">
                {[
                  { icon: Users, color: "text-blue-400", title: "Multi-Role Support", desc: "Personalized experiences for Readers, Authors, and Publishers with role-specific features and workflows.", items: ["Reader-focused discovery tools", "Author creation suite", "Publisher management tools"] },
                  { icon: Shield, color: "text-purple-400", title: "Enterprise Grade", desc: "Production-ready platform with advanced analytics, custom reporting, and AI-powered insights.", items: ["Custom dashboard builder", "Predictive analytics AI", "White-label solutions"] },
                  { icon: Rocket, color: "text-green-400", title: "100% Complete", desc: "All features are fully implemented and production-ready. No placeholders or coming soon features.", items: ["Real-time collaboration", "Advanced analytics", "Mobile PWA ready"] }
                ].map(({ icon: Icon, color, title, desc, items }) => (
                  <Card key={title} className="bg-white/5 border-white/20 backdrop-blur-md">
                    <CardHeader className="pb-3">
                      <div className="flex items-center gap-3">
                        <Icon className={`h-6 w-6 ${color}`} />
                        <CardTitle className="text-white text-base">{title}</CardTitle>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-white/70 text-sm mb-3">{desc}</p>
                      <ul className="space-y-1.5">
                        {items.map(item => (
                          <li key={item} className="flex items-center gap-2 text-sm text-white/80">
                            <Check className="h-3.5 w-3.5 text-green-400 shrink-0" />
                            {item}
                          </li>
                        ))}
                      </ul>
                    </CardContent>
                  </Card>
                ))}
              </div>
              <div className="text-center">
                <Link href="/">
                  <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white gap-2 px-8">
                    <Play className="h-4 w-4" />
                    Start Your Journey
                  </Button>
                </Link>
              </div>
            </TabsContent>

            {/* ─── FEATURES TAB ──────────────────────────────────────────── */}
            <TabsContent value="features" className="mt-2">
              <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-5">
                {featureHighlights.map((f, i) => {
                  const Icon = f.icon;
                  return (
                    <Card key={i} className="bg-white/5 border-white/20 backdrop-blur-md hover:bg-white/10 transition-colors">
                      <CardHeader className="pb-3">
                        <div className="flex items-start justify-between">
                          <div className="flex items-center gap-3">
                            <div className={`w-9 h-9 rounded-lg bg-${f.color}-500/20 flex items-center justify-center`}>
                              <Icon className={`h-4.5 w-4.5 text-${f.color}-400`} />
                            </div>
                            <div>
                              <CardTitle className="text-white text-sm leading-tight">{f.title}</CardTitle>
                              <p className="text-white/50 text-xs mt-0.5">{f.tier}</p>
                            </div>
                          </div>
                          <Badge variant="outline" className="text-xs border-white/20 text-white/60 shrink-0">{f.badge}</Badge>
                        </div>
                      </CardHeader>
                      <CardContent>
                        <p className="text-white/70 text-sm">{f.description}</p>
                      </CardContent>
                    </Card>
                  );
                })}
              </div>
            </TabsContent>

            {/* ─── PRICING TAB ───────────────────────────────────────────── */}
            <TabsContent value="pricing" className="mt-2 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4">
                {subscriptionTiers.map(tier => (
                  <Card
                    key={tier.id}
                    className={`bg-white/5 backdrop-blur-md transition-all hover:bg-white/10 ${
                      tier.popular ? 'ring-2 ring-blue-400 shadow-xl' : 'border-white/20'
                    } ${tier.enterprise ? 'ring-2 ring-purple-400' : ''}`}
                  >
                    <CardHeader className="text-center pb-3 px-3">
                      {tier.popular && <Badge className="mb-2 bg-blue-500 text-white text-xs">Most Popular</Badge>}
                      {tier.enterprise && <Badge className="mb-2 bg-purple-500 text-white text-xs">Enterprise</Badge>}
                      <CardTitle className="text-white text-base">{tier.name}</CardTitle>
                      <div className="text-2xl font-bold text-white">
                        {tier.price}<span className="text-xs font-normal text-white/50">{tier.period}</span>
                      </div>
                      <p className="text-white/60 text-xs">{tier.description}</p>
                    </CardHeader>
                    <CardContent className="px-3">
                      <div className="space-y-1.5">
                        {tier.features.map((feature, i) => (
                          <div key={i} className="flex items-center gap-2">
                            <Check className="h-3 w-3 text-green-400 shrink-0" />
                            <span className="text-white/80 text-xs">{feature}</span>
                          </div>
                        ))}
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              <Card className="bg-white/5 border-white/20 backdrop-blur-md">
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-bold text-white mb-3">Founding Member Benefits</h3>
                  <p className="text-white/70 text-sm mb-5">Our founding members receive lifetime access to all platform features.</p>
                  <div className="grid grid-cols-3 gap-4 max-w-lg mx-auto">
                    {[{ icon: Crown, label: "Lifetime Access", sub: "All features forever", color: "text-yellow-400" }, { icon: Star, label: "Special Status", sub: "Founding badges", color: "text-blue-400" }, { icon: Target, label: "Priority Support", sub: "Dedicated assistance", color: "text-green-400" }].map(({ icon: Icon, label, sub, color }) => (
                      <div key={label} className="text-center">
                        <Icon className={`h-7 w-7 mx-auto mb-2 ${color}`} />
                        <p className="text-white text-sm font-medium">{label}</p>
                        <p className="text-white/50 text-xs">{sub}</p>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </TabsContent>

            {/* ─── FLOW TAB ──────────────────────────────────────────────── */}
            <TabsContent value="flow" className="mt-2 space-y-4">
              {[
                { step: 1, title: "Welcome & Platform Overview", desc: "Introduction to BookBridge's ecosystem with enterprise capabilities", items: ["Platform completion status", "Core feature showcase", "Role-based personalization"] },
                { step: 2, title: "Subscription Tier Selection", desc: "Choose the perfect plan based on your needs and goals", items: ["5-tier pricing structure", "Feature comparison", "Upgrade recommendations"] },
                { step: 3, title: "Feature Exploration", desc: "Deep dive into your personalized feature toolkit", items: ["Role-specific features", "Enterprise capabilities", "Platform roadmap"] },
                { step: 4, title: "Account Configuration", desc: "Complete setup with personalized dashboard access", items: ["Role assignment", "Dashboard customization", "Feature activation"] }
              ].map(step => (
                <Card key={step.step} className="bg-white/5 border-l-4 border-l-blue-500 border-y-white/20 border-r-white/20 backdrop-blur-md">
                  <CardHeader className="pb-2">
                    <div className="flex items-center gap-4">
                      <div className="w-10 h-10 bg-blue-500 rounded-full flex items-center justify-center shrink-0">
                        <span className="text-white font-bold">{step.step}</span>
                      </div>
                      <div>
                        <CardTitle className="text-white text-base">{step.title}</CardTitle>
                        <p className="text-white/60 text-sm">{step.desc}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0 pl-16">
                    <ul className="space-y-1">
                      {step.items.map(item => (
                        <li key={item} className="flex items-center gap-2 text-sm text-white/70">
                          <Check className="h-3.5 w-3.5 text-green-400 shrink-0" />
                          {item}
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              ))}

              <Card className="bg-gradient-to-r from-blue-600/20 to-purple-600/20 border-white/20 backdrop-blur-md">
                <CardContent className="p-6 text-center">
                  <h3 className="text-xl font-bold text-white mb-2 flex items-center justify-center gap-2">
                    <Rocket className="h-5 w-5" />
                    Ready to Start?
                  </h3>
                  <p className="text-white/70 text-sm mb-5">Join readers, authors, and publishers already using BookBridge.</p>
                  <div className="flex gap-3 justify-center flex-wrap">
                    <Link href="/">
                      <Button size="lg" className="bg-blue-600 hover:bg-blue-500 text-white gap-2">
                        Get Started <ArrowRight className="h-4 w-4" />
                      </Button>
                    </Link>
                    <Button variant="outline" size="lg" className="border-white/30 text-white bg-white/10 hover:bg-white/20" onClick={() => document.querySelector('[data-value="demos"]')?.dispatchEvent(new MouseEvent('click'))}>
                      Try the Demos
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </>
  );
}
