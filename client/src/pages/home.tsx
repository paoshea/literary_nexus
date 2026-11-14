import { useState, useEffect } from "react";
import "@/components/home-card-polish.css";
import { nonNegativeFinite } from "@/lib/reader-state";
import { canShowFeature } from "@/lib/feature-availability";
import { challengeEndTime, isCurrentChallenge } from "@/lib/current-challenges";
import { BookInstructionsExcludedNotice } from "@/components/book-instruction-scope-notice";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { Link } from "wouter";
import { Progress } from "@/components/ui/progress";
import {
  BookOpen, Search, Play, Bot, Store, Camera, Quote, Users, BarChart3, Plus, Sparkles,
  Target, PenTool, MessageCircle, Zap, Flame, BookMarked, ChevronRight, Timer, Mic,
  GraduationCap, Globe, TrendingUp, Award, FileText, Newspaper, HeartHandshake,
  Library, Compass, Star, ScrollText, Video, Activity, Brain
} from "lucide-react";
import { DynamicStreakCelebration } from "@/components/dynamic-streak-celebration";
import { BookClubsStats } from "@/components/book-clubs-stats";

export default function Home() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  const navigate = (path: string) => setLocation(path);

  useEffect(() => {
    const isSafari = /^((?!chrome|android).)*safari/i.test(navigator.userAgent);
    if (isSafari) {
      const url = new URL(window.location.href);
      if (url.searchParams.has('_safari_fix')) {
        url.searchParams.delete('_safari_fix');
        window.history.replaceState({}, '', url.toString());
      }
    }
  }, []);

  const [quickQuoteDialog, setQuickQuoteDialog] = useState(false);
  const [streakCelebration, setStreakCelebration] = useState<{ isOpen: boolean; data: any }>({ isOpen: false, data: null });
  const [quickQuote, setQuickQuote] = useState({
    quoteText: "", author: "", customAuthor: "", source: "", theme: "", reflection: ""
  });

  const isFoundingMember = Boolean(user?.isFoundingAuthor || user?.isFoundingReader || user?.lifetimeMembership || user?.foundingMemberNumber);

  const { data: readingProgressData = [] } = useQuery<any[]>({
    queryKey: ['/api/my-reading-progress'],
    enabled: !!user
  });

  const { data: streakData } = useQuery<any>({
    queryKey: ['/api/gamification/streak'],
    enabled: !!user
  });

  const { data: recommendationsData } = useQuery<any>({
    queryKey: ['/api/recommendations/what-to-read-next'],
    enabled: !!user
  });

  const { data: communityChallenges = [], isLoading: challengesLoading, isError: challengesError, refetch: refetchChallenges } = useQuery<any[]>({
    queryKey: ['/api/community-challenges'],
    enabled: true
  });
  const challengeNow = Date.now();
  const currentChallenges = communityChallenges.filter(challenge => isCurrentChallenge(challenge, challengeNow));

  const { data: stories, isLoading: storiesLoading } = useQuery({
    queryKey: ['/api/photo-stories'],
    enabled: !!user
  });

  const quoteBooks = Array.isArray(stories) ? stories.filter((story: any) => story.template === 'quote_book') : [];

  const authors = [
    'Maya Angelou', 'Albert Einstein', 'Steve Jobs', 'Oprah Winfrey', 'Nelson Mandela',
    'Marie Curie', 'Martin Luther King Jr.', 'Gandhi', 'Winston Churchill', 'Theodore Roosevelt',
    'Ralph Waldo Emerson', 'Mark Twain', 'Oscar Wilde', 'Friedrich Nietzsche', 'Aristotle'
  ];

  const themes = ['inspiration', 'wisdom', 'love', 'courage', 'growth', 'gratitude', 'success', 'friendship', 'family', 'dreams'];

  const handleQuickQuoteSubmit = () => {
    if (!quickQuote.quoteText || !quickQuote.author || (quickQuote.author === "Custom" && !quickQuote.customAuthor)) {
      toast({ title: "Missing required fields", description: "Please fill in quote text and author.", variant: "destructive" });
      return;
    }
    quickQuoteMutation.mutate(quickQuote);
  };

  const quickQuoteMutation = useMutation({
    mutationFn: async (quoteData: typeof quickQuote) => {
      let targetBookId;
      if (isFoundingMember) {
        const familyBook = Array.isArray(stories) ? stories.find((story: any) =>
          story.template === 'quote_book' && story.title?.toLowerCase().includes('family')
        ) : null;
        targetBookId = familyBook ? familyBook.id : 12;
      } else {
        if (quoteBooks && quoteBooks.length > 0) {
          targetBookId = quoteBooks[0].id;
        } else {
          const response = await fetch('/api/photo-stories', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ title: 'My Quote Collection', template: 'quote_book', storyData: { quotes: [] } })
          });
          if (!response.ok) throw new Error('Failed to create quote book');
          const newBook = await response.json();
          targetBookId = newBook.id;
        }
      }
      const { submitQuote } = await import('@/lib/quote-submission');
      const finalAuthor = quoteData.author === "Custom" ? quoteData.customAuthor : quoteData.author;
      return await submitQuote(
        { quoteText: quoteData.quoteText, author: finalAuthor, source: quoteData.source, reflection: quoteData.reflection, theme: quoteData.theme || 'inspiration', tags: [] },
        { bookId: targetBookId, user, enableAIReflection: !quoteData.reflection || quoteData.reflection.trim() === '' }
      );
    },
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      setQuickQuoteDialog(false);
      setQuickQuote({ quoteText: "", author: "", customAuthor: "", source: "", theme: "", reflection: "" });
      if (data.streak) {
        setStreakCelebration({ isOpen: true, data: data.streak });
      } else {
        toast({ title: "Quote added successfully", description: "Your quote has been added to the Family Book of Favorite Quotes." });
        setTimeout(() => navigate('/community'), 1000);
      }
    },
    onError: (error: any) => {
      if (error.message === 'AUTHENTICATION_REQUIRED') {
        toast({ title: "Authentication Required", description: "Your session has expired. Please log in again.", variant: "destructive" });
        setTimeout(() => { window.location.href = '/login'; }, 2000);
        return;
      }
      toast({ title: "Failed to add quote", description: error.message || "Please try again later.", variant: "destructive" });
    }
  });

  const spotlightFeatures = [
    { icon: FileText, label: "AI CV Studio", description: "One-page CVs powered by Nexus One AI with LaTeX typesetting", href: "/cv-builder", color: "from-indigo-500 to-violet-600", badge: "New" },
    { icon: Timer, label: "Writing Sprints", description: "Timed distraction-free sessions to unlock your best writing", href: "/writing-sprints", color: "from-orange-500 to-amber-500", badge: "New" },
    { icon: Users, label: "Co-Reading Mode", description: "Read live with friends — shared progress and group chat", href: "/co-reading", color: "from-teal-500 to-cyan-600", badge: "New" },
    { icon: Mic, label: "Author Q&A", description: "Live Q&A sessions between authors and their readers", href: "/author-qa", color: "from-pink-500 to-rose-600", badge: "New" },
    { icon: Sparkles, label: "Reading Wrapped", description: "Your year in books — Spotify-style reading review", href: "/reading-wrapped", color: "from-purple-500 to-violet-600", badge: "New" },
    { icon: GraduationCap, label: "Learning Center", description: "Reading practice and vocabulary tools are not available yet.", href: "/learning-center", color: "from-emerald-500 to-green-600", badge: "Coming soon" },
   ];

  const createFeatures = [
    { icon: Bot, label: "AI Writing Assistant", description: "Smart writing help, style improvement, and genre suggestions", href: "/ai-assistant", color: "from-purple-400 to-purple-600" },
    { icon: BookOpen, label: "Create Book", description: "Start a new book with AI-assisted chapter building", href: "/create-book", color: "from-amber-400 to-amber-600" },
    { icon: Target, label: "Bullet Journal", description: "Goals, reflections, and daily prompts with AI insights", href: "/bullet-journal", color: "from-blue-400 to-blue-600" },
    { icon: Camera, label: "Photo Story Book", description: "Multimedia stories with photos, quotes, and rich layouts", href: "/photo-story-creation", color: "from-rose-400 to-rose-600" },
    { icon: ScrollText, label: "Writing Goals", description: "Set targets, track daily words, and build writing habits", href: "/writing-goals", color: "from-green-400 to-green-600" },
    { icon: Brain, label: "Nexus One AI", description: "Your personal AI literary companion — customise your persona", href: "/nexus-one/customize-persona", color: "from-slate-400 to-slate-700" },
  ];

  const readFeatures = [
    { icon: BookOpen, label: "Narration", description: "Listen to your library and private manuscripts with your device voice. No AI credits.", href: "/narration", color: "from-teal-500 to-cyan-600" },
    { icon: Library, label: "Library", description: "Browse all books with enhanced reading experience", href: "/books", color: "from-emerald-400 to-emerald-600" },
    { icon: Compass, label: "Discover", description: "Find books, authors, and clubs tailored to your taste", href: "/discover", color: "from-sky-400 to-sky-600" },
    { icon: Quote, label: "Quote Collection", description: "Capture and organise your favourite literary quotes", href: "/quote-books", color: "from-amber-400 to-yellow-600" },
    { icon: Activity, label: "Reading Stats", description: "Deep reading analytics: pace, genres, and milestones", href: "/reading-stats", color: "from-blue-400 to-indigo-600" },
    { icon: Globe, label: "Activity Feed", description: "Follow authors and readers — see what the community is doing", href: "/feed", color: "from-violet-400 to-purple-600" },
    { icon: BookMarked, label: "Offline Library", description: "Download books and read anywhere, even without internet", href: "/offline-library", color: "from-slate-400 to-slate-600" },
  ];

  const connectFeatures = [
    { icon: HeartHandshake, label: "Book Clubs", description: "Join or create reading communities with live discussions", href: "/book-clubs", color: "from-indigo-400 to-indigo-600" },
    { icon: MessageCircle, label: "Connect", description: "Real-time messaging and collaboration with other writers", href: "/connect", color: "from-teal-400 to-teal-600" },
    { icon: Store, label: "Marketplace", description: "Publish and monetise your writing", href: "/self-publishing-marketplace", color: "from-purple-400 to-purple-600" },
    { icon: Award, label: "Achievements", description: "Badges, streaks, leaderboards, and challenges", href: "/author-gamification", color: "from-orange-400 to-amber-500" },
    { icon: TrendingUp, label: "Analytics", description: "Platform-wide insights into your writing and reading", href: "/analytics", color: "from-cyan-400 to-cyan-600" },
    { icon: Star, label: "VIP Lounge", description: "Exclusive perks, early access, and founding member benefits", href: "/vip-lounge", color: "from-yellow-400 to-amber-600" },
  ];

  return (
    <div className="home-workspace min-h-screen glass-bg">
      <div style={{ display: 'none' }} data-component="authenticated-home-2025-06-17" data-user-role={user?.platformRole} />

      <div className="max-w-7xl mx-auto px-4 py-6 space-y-10">

        {/* ── Quick Quote for Founding Members ── */}
        {user && isFoundingMember && !storiesLoading && (
          <section className="home-quick-quote relative overflow-hidden rounded-2xl border border-amber-200/40 dark:border-amber-700/30 bg-amber-50 dark:bg-slate-900 p-6">
            <div className="flex flex-col sm:flex-row items-center gap-4 justify-between">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Badge className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100 border-0 text-xs">Founding Member</Badge>
                </div>
                <h2 className="text-xl font-serif font-bold text-slate-900 dark:text-slate-100">Quick Quote</h2>
                <p className="text-sm text-slate-900 dark:text-slate-100">Add an inspiring quote to the shared Family Book</p>
              </div>
              <div className="flex min-w-0 max-w-full flex-wrap gap-3">
                <Dialog open={quickQuoteDialog} onOpenChange={setQuickQuoteDialog}>
                  <DialogTrigger asChild>
                    <Button className="home-banner-primary glass-button bg-gradient-to-r from-amber-600 to-orange-600 hover:from-amber-700 hover:to-orange-700 text-white border-0 shadow-lg font-semibold">
                      <Plus className="mr-2 w-4 h-4" />Add Quote<Sparkles className="ml-2 w-4 h-4" />
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto mx-4 bg-white/10 dark:bg-gray-900/10 backdrop-blur-md border border-white/20 dark:border-gray-700/30">
                    <DialogHeader><DialogTitle>Add Quick Quote</DialogTitle></DialogHeader>
                    <div className="space-y-4 pb-4">
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Quote Text *</label>
                        <Textarea placeholder="Enter the quote..." value={quickQuote.quoteText} onChange={(e) => setQuickQuote(prev => ({ ...prev, quoteText: e.target.value }))} className="min-h-20" />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Author *</label>
                        <Select value={quickQuote.author} onValueChange={(value) => setQuickQuote(prev => ({ ...prev, author: value }))}>
                          <SelectTrigger><SelectValue placeholder="Select or type author name" /></SelectTrigger>
                          <SelectContent>
                            {authors.map((a) => <SelectItem key={a} value={a}>{a}</SelectItem>)}
                            <SelectItem value="Custom">Custom Author</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      {quickQuote.author === "Custom" && (
                        <div>
                          <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Custom Author *</label>
                          <Input placeholder="Enter author name..." value={quickQuote.customAuthor} onChange={(e) => setQuickQuote(prev => ({ ...prev, customAuthor: e.target.value }))} />
                        </div>
                      )}
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Source</label>
                        <Input placeholder="Book, speech, etc. (optional)" value={quickQuote.source} onChange={(e) => setQuickQuote(prev => ({ ...prev, source: e.target.value }))} />
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Theme</label>
                        <Select value={quickQuote.theme} onValueChange={(value) => setQuickQuote(prev => ({ ...prev, theme: value }))}>
                          <SelectTrigger><SelectValue placeholder="Select a theme (optional)" /></SelectTrigger>
                          <SelectContent>
                            {themes.map((t) => <SelectItem key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</SelectItem>)}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <label className="text-sm font-medium text-gray-900 dark:text-gray-100">Your Reflection</label>
                        <BookInstructionsExcludedNotice />
                        <Textarea placeholder="Why does this quote inspire you? (Leave blank for AI reflection)" value={quickQuote.reflection} onChange={(e) => setQuickQuote(prev => ({ ...prev, reflection: e.target.value }))} className="min-h-20" />
                      </div>
                      <Button onClick={handleQuickQuoteSubmit} disabled={!quickQuote.quoteText || !quickQuote.author || (quickQuote.author === "Custom" && !quickQuote.customAuthor) || quickQuoteMutation.isPending} className="w-full glass-button bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0">
                        {quickQuoteMutation.isPending ? "Adding..." : "Add Quote"}
                      </Button>
                      <p className="text-xs text-gray-500 text-center">
                        {isFoundingMember ? "Will be added to the Family Book of Favorite Quotes" : quoteBooks?.length > 0 ? `Will be added to "${quoteBooks[0].title}"` : "Will create a new quote collection for you"}
                      </p>
                    </div>
                  </DialogContent>
                </Dialog>
                <Link href="/connect">
                  <Button variant="outline" className="glass-button border-amber-300/50 hover:border-amber-600">
                    <MessageCircle className="mr-2 w-4 h-4" />Quick Connect<Zap className="ml-2 w-4 h-4" />
                  </Button>
                </Link>
              </div>
            </div>
          </section>
        )}

        {/* ── Hero ── */}
        <section className="home-welcome relative overflow-hidden rounded-2xl py-10 px-6 text-center" style={{ background: 'linear-gradient(135deg, rgba(59,130,246,0.12) 0%, rgba(139,92,246,0.12) 50%, rgba(236,72,153,0.08) 100%)' }}>
          <div className="absolute inset-0 glass-bg opacity-40 rounded-2xl" />
          <div className="relative z-10 max-w-3xl mx-auto">
            {user ? (
              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 dark:text-gray-100 leading-tight">
                  Welcome back to <span className="home-welcome-brand bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">BookBridge</span>
                </h1>
                <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                  Your AI-powered literary platform — write, read, connect, and grow.
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button size="lg" className="home-banner-primary glass-button bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg font-semibold" asChild>
                    <Link href="/dashboard"><BookOpen className="mr-2 w-5 h-5" />Go to Dashboard</Link>
                  </Button>
                  <Button size="lg" variant="outline" className="glass-button backdrop-blur-md font-semibold" asChild>
                    <Link href="/discover"><Search className="mr-2 w-5 h-5" />Discover</Link>
                  </Button>
                  <Button size="lg" variant="outline" className="glass-button backdrop-blur-md font-semibold" asChild>
                    <Link href="/cv-builder"><FileText className="mr-2 w-5 h-5" />AI CV Studio</Link>
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <h1 className="text-3xl sm:text-4xl font-serif font-bold text-gray-900 dark:text-gray-100">
                  Welcome to <span className="home-welcome-brand bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">BookBridge</span>
                </h1>
                <p className="text-base sm:text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                  The AI-enhanced literary platform for authors, readers, and publishers. Write better. Read deeper. Connect wider.
                </p>
                <div className="flex flex-wrap gap-3 justify-center">
                  <Button size="lg" className="home-banner-primary glass-button bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg font-semibold" asChild>
                    <Link href="/onboarding-showcase"><Play className="mr-2 w-5 h-5" />Explore the Platform</Link>
                  </Button>
                  <Button size="lg" variant="outline" className="glass-button backdrop-blur-md font-semibold" asChild>
                    <Link href="/auth-register">Create Free Account</Link>
                  </Button>
                </div>
              </div>
            )}
          </div>
        </section>

        {/* ── Personalised: Streak + Continue Reading ── */}
        {user && (streakData || readingProgressData.length > 0) && (
          <section className="space-y-4">
            {streakData && (streakData.currentStreak > 0 || streakData.readingStreak > 0) && (
              <div className="flex items-center gap-3 rounded-xl border border-orange-200 dark:border-orange-800 bg-orange-50/80 dark:bg-orange-900/20 px-4 py-3">
                <Flame className="w-5 h-5 text-orange-500 shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-semibold text-orange-800 dark:text-orange-200">
                    {streakData.currentStreak > 0 && `${streakData.currentStreak}-day writing streak`}
                    {streakData.currentStreak > 0 && streakData.readingStreak > 0 && ' · '}
                    {streakData.readingStreak > 0 && `${streakData.readingStreak}-day reading streak`}
                  </p>
                  <p className="text-xs text-orange-600 dark:text-orange-300">{streakData.celebrationMessage}</p>
                </div>
                <Link href="/author-gamification">
                  <Button size="sm" variant="outline" className="border-orange-300 text-orange-700 hover:bg-orange-100 shrink-0">
                    View <ChevronRight className="w-3 h-3 ml-1" />
                  </Button>
                </Link>
              </div>
            )}

            {readingProgressData.length > 0 && (
              <div>
                <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
                  <BookMarked className="w-5 h-5 text-blue-600" />Continue Reading
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                  {readingProgressData.slice(0, 3).map((item: any) => (
                    <Card key={item.id} className="hover:shadow-md transition-shadow">
                      <CardContent className="p-4">
                        <div className="flex items-start justify-between mb-2">
                          <div className="flex-1 min-w-0 pr-2">
                            <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 truncate">{item.book?.title || 'Untitled Book'}</h3>
                            <p className="text-xs text-gray-500 dark:text-gray-400">
                              {item.totalChapters != null && nonNegativeFinite(item.totalChapters) === 0
                                ? "No chapters yet"
                                : `Chapter ${Math.max(1, Math.floor(nonNegativeFinite(item.currentChapter)))} of ${nonNegativeFinite(item.totalChapters) || '?'}`}
                            </p>
                          </div>
                          <BookOpen className="w-4 h-4 text-blue-500 shrink-0 mt-0.5" />
                        </div>
                        <Progress value={Math.min(100, nonNegativeFinite(item.progressPercentage))} className="h-1.5 mb-3" />
                        <div className="flex items-center justify-between">
                          <span className="text-xs text-gray-500">{Math.round(Math.min(100, nonNegativeFinite(item.progressPercentage)))}% complete</span>
                          <Link href={`/books/${item.bookId}/read`}>
                            <Button size="sm" className="h-7 text-xs px-3">Continue</Button>
                          </Link>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            )}
          </section>
        )}

        {/* ── What to Read Next ── */}
        {user && recommendationsData?.recommendations?.length > 0 && (
          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Sparkles className="w-5 h-5 text-purple-500" />What to Read Next
              {recommendationsData.basedOn?.length > 0 && <span className="text-xs font-normal text-gray-500">based on your reading history</span>}
            </h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {recommendationsData.recommendations.slice(0, 3).map((book: any) => (
                <Card key={book.id} className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4">
                    <div className="flex items-start gap-3 mb-2">
                      <div className="w-10 h-14 bg-gradient-to-br from-purple-100 to-pink-100 dark:from-purple-900/40 dark:to-pink-900/40 rounded flex items-center justify-center shrink-0">
                        {book.coverImageUrl ? <img src={book.coverImageUrl} alt={book.title} className="w-full h-full object-cover rounded" /> : <BookOpen className="w-5 h-5 text-purple-400" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 line-clamp-2">{book.title}</h3>
                        <p className="text-xs text-gray-500">{book.authorName}</p>
                        <p className="text-xs text-purple-600 dark:text-purple-400 mt-0.5">{book.reason}</p>
                      </div>
                    </div>
                    <Link href={`/books/${book.id}/read`}>
                      <Button size="sm" variant="outline" className="w-full h-7 text-xs">Read Now</Button>
                    </Link>
                  </CardContent>
                </Card>
              ))}
            </div>
            <div className="mt-2 text-right">
              <Link href="/discover">
                <Button variant="link" size="sm" className="text-xs text-gray-500 hover:text-purple-600">
                  See more recommendations <ChevronRight className="w-3 h-3 ml-0.5" />
                </Button>
              </Link>
            </div>
          </section>
        )}

        {/* ── Community Challenges ── */}
          <section>
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-3 flex items-center gap-2">
              <Target className="w-5 h-5 text-orange-500" />Community Challenges
              {!challengesLoading && !challengesError && <span className="text-xs font-normal text-gray-500">{currentChallenges.length} active</span>}
            </h2>
            {challengesLoading ? (
              <div className="h-28 rounded-xl bg-muted animate-pulse" aria-label="Loading community challenges" />
            ) : challengesError ? (
              <Card><CardContent className="p-4 space-y-3">
                <p className="text-sm text-foreground">We couldn't load community challenges.</p>
                <Button variant="outline" size="sm" onClick={() => void refetchChallenges()}>Try again</Button>
              </CardContent></Card>
            ) : currentChallenges.length === 0 ? (
              <Card><CardContent className="p-5">
                <p className="font-medium text-foreground">No current challenges just now</p>
                <p className="text-sm text-muted-foreground mt-1">Check back soon for a new reading challenge to share with the community.</p>
              </CardContent></Card>
            ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {currentChallenges.slice(0, 4).map((challenge: any) => {
                const daysLeft = Math.ceil((challengeEndTime(challenge) - challengeNow) / 86400000);
                return (
                  <Card key={challenge.id} className="hover:shadow-md transition-shadow border-l-4 border-l-orange-400">
                    <CardContent className="p-3">
                      <div className="flex items-start justify-between mb-1.5">
                        <span className="text-xl">{challenge.badge_icon || "📚"}</span>
                        <span className="text-xs text-gray-400">{daysLeft}d left</span>
                      </div>
                      <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100 line-clamp-1">{challenge.title}</h3>
                      <p className="text-xs text-gray-500 line-clamp-2 mb-2">{challenge.description}</p>
                      <div className="flex items-center justify-between">
                        <span className="text-xs text-gray-400">{challenge.participant_count || 0} readers</span>
                        <Link href="/writing-challenges">
                          <Button size="sm" variant="outline" className="h-6 text-xs px-2">Join</Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
            )}
          </section>

        {/* ── Platform Spotlight — recently shipped features ── */}
        <section>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 flex items-center gap-2">
              <Zap className="w-5 h-5 text-indigo-500" />Platform Spotlight
              <Badge className="bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-100 border-0 text-xs">Newly Added</Badge>
            </h2>
            <Link href="/whats-new">
              <Button variant="link" size="sm" className="text-xs text-gray-500 hover:text-indigo-600">
                What's New <ChevronRight className="w-3 h-3 ml-0.5" />
              </Button>
            </Link>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {spotlightFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Link key={feature.href} href={feature.href}>
                  <Card className="group cursor-pointer hover:shadow-lg transition-all duration-200 border border-gray-200/60 dark:border-gray-700/60 hover:border-indigo-300/60 dark:hover:border-indigo-600/60 h-full">
                    <CardContent className="p-4 flex items-start gap-4">
                      <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center shrink-0 shadow-md group-hover:scale-105 transition-transform duration-200`}>
                        <Icon className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-0.5">
                          <h3 className="font-semibold text-sm text-gray-900 dark:text-gray-100">{feature.label}</h3>
                          <Badge className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100 border-0 text-[10px] px-1.5 py-0">{feature.badge}</Badge>
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2">{feature.description}</p>
                      </div>
                      <ChevronRight className="w-4 h-4 text-gray-400 group-hover:text-indigo-500 shrink-0 mt-0.5 transition-colors" />
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </section>

        {/* ── Create & Write ── */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <PenTool className="w-5 h-5 text-amber-500" />Create &amp; Write
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {createFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.href} className="glass-card group hover:glass-hover-effect">
                  <CardHeader className="pb-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-3 shadow-md group-hover:scale-105 transition-transform duration-200`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100">{feature.label}</CardTitle>
                    <CardDescription className="text-xs">{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Link href={feature.href}>
                      <Button className="w-full glass-button text-sm font-semibold" size="sm">Open</Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ── Read & Discover ── */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <BookOpen className="w-5 h-5 text-emerald-500" />Read &amp; Discover
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {readFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.href} className="glass-card group hover:glass-hover-effect">
                  <CardHeader className="pb-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-3 shadow-md group-hover:scale-105 transition-transform duration-200`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100">{feature.label}</CardTitle>
                    <CardDescription className="text-xs">{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Link href={feature.href}>
                      <Button className="w-full glass-button text-sm font-semibold" size="sm">Open</Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ── Connect & Grow ── */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <Users className="w-5 h-5 text-indigo-500" />Connect &amp; Grow
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {connectFeatures.filter(feature => canShowFeature(user, feature.href)).map((feature) => {
              const Icon = feature.icon;
              return (
                <Card key={feature.href} className="glass-card group hover:glass-hover-effect">
                  <CardHeader className="pb-3">
                    <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-3 shadow-md group-hover:scale-105 transition-transform duration-200`}>
                      <Icon className="w-5 h-5 text-white" />
                    </div>
                    <CardTitle className="text-base font-semibold text-gray-900 dark:text-gray-100">{feature.label}</CardTitle>
                    <CardDescription className="text-xs">{feature.description}</CardDescription>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <Link href={feature.href}>
                      <Button className="w-full glass-button text-sm font-semibold" size="sm">Open</Button>
                    </Link>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </section>

        {/* ── Book Clubs Live Stats ── */}
        <section>
          <h2 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-4 flex items-center gap-2">
            <Activity className="w-5 h-5 text-blue-500" />Community Activity
          </h2>
          <BookClubsStats />
        </section>

      </div>

      {/* Celebration Modal */}
      {streakCelebration.data && (
        <DynamicStreakCelebration
          isOpen={streakCelebration.isOpen}
          onClose={() => setStreakCelebration({ isOpen: false, data: null })}
          streakData={streakCelebration.data}
        />
      )}
    </div>
  );
}
