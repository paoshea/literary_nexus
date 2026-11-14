import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, MessageCircle, Users, TrendingUp, Plus, Star, Clock, ArrowRight,
  Library, WifiOff, Smartphone, BarChart2, GraduationCap, Trophy, Sparkles,
  Lightbulb, Mic, Brain, Tag, Search, Compass, Rss, Newspaper, MessageSquare,
  HelpCircle, BookMarked, Timer, PlayCircle, User, Palette, Globe, Bell, Gift,
  Download, Bookmark, Target, Heart, Share2, Activity, BarChart3, Layers, Radio
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { canShowFeature } from "@/lib/feature-availability";
import { useLocation } from "wouter";
import { Link } from "wouter";
import SubscriptionStatusCard from "@/components/subscription-status-card";
import { PersistentContinueReading } from "@/components/persistent-continue-reading";

type RNavItem = { href: string; label: string; desc: string; Icon: React.ElementType; cls: string; icls: string; tc: string; sc: string };

const READING_HUB: RNavItem[] = [
  { href: '/books', label: 'Library', desc: 'Your books & reading list', Icon: Library, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/offline-library', label: 'Offline Library', desc: 'Read without internet', Icon: WifiOff, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/mobile-reader', label: 'Mobile Reader', desc: 'PWA optimised reading', Icon: Smartphone, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/reading-timer', label: 'Session Timer', desc: 'Track your reading time', Icon: Clock, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/reader-analytics', label: 'Reader Analytics', desc: 'Detailed reading patterns & habits', Icon: BarChart3, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/reader-author-interaction', label: 'Author Interactions', desc: 'Message & engage with authors', Icon: MessageCircle, cls: 'from-sky-50 to-sky-100 border-sky-200', icls: 'bg-sky-500', tc: 'text-sky-900', sc: 'text-sky-700' },
  { href: '/learning-center', label: 'Learning Center — Coming soon', desc: 'Reading practice is not available yet', Icon: GraduationCap, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/reader-motivation', label: 'Reader Motivation', desc: 'Engagement & motivation tools', Icon: Lightbulb, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
];

const READER_ACHIEVEMENTS: RNavItem[] = [
  { href: '/reader-gamification', label: 'Reading Achievements', desc: 'Goals, badges & progress', Icon: Trophy, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/achievements', label: 'Achievements', desc: 'Unlock milestones & badges', Icon: Star, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/achievements-dashboard', label: 'Achievement Dashboard', desc: 'Detailed progress & milestones', Icon: BarChart2, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/reading-wrapped', label: 'Reading Wrapped', desc: `${new Date().getFullYear()-1} year in books`, Icon: Sparkles, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/reading-stats', label: 'Reading Stats', desc: 'Progress tracking & insights', Icon: TrendingUp, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
];

const READER_AI_TOOLS: RNavItem[] = [
  { href: '/narration', label: 'Narration', desc: 'Listen to your library & private manuscripts. No AI credits.', Icon: BookOpen, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-600', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/voice-ai', label: 'Voice AI', desc: 'Text-to-speech & voice commands', Icon: Mic, cls: 'from-violet-50 to-violet-100 border-violet-200', icls: 'bg-violet-500', tc: 'text-violet-900', sc: 'text-violet-700' },
  { href: '/ai-personalities', label: 'AI Personalities', desc: 'AI persona reading companions', Icon: Brain, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/tag-recommendations', label: 'Tag Discovery', desc: 'Find books by relevant tags', Icon: Tag, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/tag-explorer', label: 'Tag Explorer', desc: 'Browse & discover content tags', Icon: Search, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/predictive-analytics', label: 'Predictive Analytics', desc: 'AI-powered reading recommendations', Icon: Activity, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/real-time-analytics', label: 'Real-Time Analytics', desc: 'Live reading metrics', Icon: Radio, cls: 'from-red-50 to-red-100 border-red-200', icls: 'bg-red-500', tc: 'text-red-900', sc: 'text-red-700' },
];

const READER_COMMUNITY: RNavItem[] = [
  { href: '/discover', label: 'Discover', desc: 'Explore books, authors & clubs', Icon: Compass, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/feed', label: 'Activity Feed', desc: 'Live activity from people you follow', Icon: Rss, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/featuring-now', label: 'Featuring Now', desc: 'Platform highlights & featured authors', Icon: Newspaper, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/community-forum', label: 'Forum', desc: 'Community discussions', Icon: MessageSquare, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/book-clubs', label: 'Book Clubs', desc: 'Community reading groups', Icon: Users, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/co-reading', label: 'Co-Reading', desc: 'Read together with live chat', Icon: BookOpen, cls: 'from-violet-50 to-violet-100 border-violet-200', icls: 'bg-violet-500', tc: 'text-violet-900', sc: 'text-violet-700' },
  { href: '/author-qa', label: 'Author Q&A', desc: 'Live Q&A with authors & AMAs', Icon: HelpCircle, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/social-gamification', label: 'Social Gamification', desc: 'Leaderboards, badges & challenges', Icon: Trophy, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/collaboration-hub', label: 'Collaboration Hub', desc: 'Work together on projects', Icon: Layers, cls: 'from-sky-50 to-sky-100 border-sky-200', icls: 'bg-sky-500', tc: 'text-sky-900', sc: 'text-sky-700' },
  { href: '/family', label: 'Family Plan', desc: 'Manage your family account & members', Icon: Users, cls: 'from-emerald-50 to-emerald-100 border-emerald-200', icls: 'bg-emerald-500', tc: 'text-emerald-900', sc: 'text-emerald-700' },
];

const READER_WRITING: RNavItem[] = [
  { href: '/writing-sprints', label: 'Writing Sprints', desc: 'Timed distraction-free writing', Icon: Timer, cls: 'from-cyan-50 to-cyan-100 border-cyan-200', icls: 'bg-cyan-500', tc: 'text-cyan-900', sc: 'text-cyan-700' },
  { href: '/writing-challenges', label: 'Writing Challenges', desc: 'Community writing contests', Icon: Target, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/bullet-journal', label: 'Bullet Journal', desc: 'Organise thoughts & notes', Icon: BookMarked, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/journal-library', label: 'Journal Library', desc: 'Personal journal & writing notes', Icon: Bookmark, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/quote-books', label: 'Quote Books', desc: 'Personal quote collections', Icon: BookOpen, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/writing-goals', label: 'Writing Goals', desc: 'Set reading & writing targets', Icon: Star, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
];

const READER_ACCOUNT: RNavItem[] = [
  { href: '/profile', label: 'Profile', desc: 'Account settings & public page', Icon: User, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/theme-settings', label: 'Theme Settings', desc: 'Personalise your colour scheme', Icon: Palette, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/language-settings', label: 'Language & Region', desc: 'Display language preferences', Icon: Globe, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/author-notification-settings', label: 'Notifications', desc: 'Customise reading alerts', Icon: Bell, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/referral-dashboard', label: 'Referral Dashboard', desc: 'Referrals, rewards & Founders points', Icon: Gift, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/data-export-center', label: 'Data Export', desc: 'Export your platform data', Icon: Download, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/onboarding-showcase', label: 'Platform Showcase', desc: 'Interactive tour of all features', Icon: PlayCircle, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/plans', label: 'Subscription Plans', desc: 'Browse & upgrade your plan', Icon: Star, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
];

/* ---- Add minimal types for query results ---- */
interface OwnedBook {
  id: string | number;
  book?: {
    title?: string;
    author?: string;
    category?: string;
  };
}

interface ReadingProgress {
  id: string | number;
  book?: { title?: string; author?: string };
  currentChapter: number;
  progressPercentage: number;
  conceptsApplied: number;
}

interface RecentMessage {
  id: string | number;
  fromUser?: { firstName?: string; lastName?: string };
  content?: string;
  createdAt: string;
  isRead?: boolean;
}

export default function ReaderDashboard() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();

  const { data: ownedBooks } = useQuery<OwnedBook[]>({
    queryKey: ["/api/user/owned-books"],
  });

  const { data: readingProgress } = useQuery<ReadingProgress[]>({
    queryKey: ["/api/user/reading-progress"],
  });

  const { data: recentMessages } = useQuery<RecentMessage[]>({
    queryKey: ["/api/user/messages"],
  });

  return (
    <div className="min-h-screen bg-literary pt-20 lg:pt-16">
      <div className="container mx-auto px-6 py-8">
      {/* Enhanced Header with Literary Glassmorphic Styling */}
      <div className="flex flex-col gap-4 sm:flex-row sm:justify-between sm:items-center mb-8 content-reveal">
        <div className="min-w-0">
          <h1 className="font-display text-3xl font-bold text-primary-amber">Welcome back, {user?.firstName || 'Reader'}!</h1>
          <p className="font-body text-text-secondary">Continue your learning journey</p>
        </div>
        <Button 
          className="glass-button touch-target font-body font-semibold self-start shrink-0"
          onClick={() => setLocation("/verify-book")}
        >
          <Plus className="h-4 w-4 mr-2" />
          Verify New Book
        </Button>
      </div>

      {/* Subscription Status Card */}
      <div className="mb-8 content-reveal">
        <SubscriptionStatusCard compact showUpgradePrompts />
      </div>

      {/* Reading Session Continuity */}
      <div className="mb-8 content-reveal">
        <PersistentContinueReading variant="full" showTodayProgress showStreakStatus />
      </div>

      {/* Enhanced Quick Stats with Glassmorphic Styling */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card className="relative min-w-0 glass-card group hover:glass-hover-effect content-reveal swipeable">
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Books Owned</CardTitle>
            <div className="w-8 h-8 glass-widget bg-gradient-to-br from-blue-100/80 to-blue-200/60 rounded-lg flex items-center justify-center">
              <BookOpen className="h-4 w-4 text-blue-600" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-2xl font-bold text-primary-amber">{ownedBooks?.length ?? 0}</div>
            <p className="font-body text-xs text-text-secondary">Verified books</p>
          </CardContent>
        </Card>

        <Card className="relative min-w-0 glass-card group hover:glass-hover-effect content-reveal swipeable">
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Reading Progress</CardTitle>
            <div className="w-8 h-8 glass-widget bg-gradient-to-br from-green-100/80 to-green-200/60 rounded-lg flex items-center justify-center">
              <TrendingUp className="h-4 w-4 text-green-600" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-2xl font-bold text-primary-amber">78%</div>
            <p className="font-body text-xs text-text-secondary">Average completion</p>
          </CardContent>
        </Card>

        <Card className="relative min-w-0 glass-card group hover:glass-hover-effect content-reveal swipeable">
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Author Chats</CardTitle>
            <div className="w-8 h-8 glass-widget bg-gradient-to-br from-purple-100/80 to-purple-200/60 rounded-lg flex items-center justify-center">
              <MessageCircle className="h-4 w-4 text-purple-600" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-2xl font-bold text-primary-amber">{recentMessages?.length ?? 0}</div>
            <p className="font-body text-xs text-text-secondary">Active conversations</p>
          </CardContent>
        </Card>

        <Card className="relative min-w-0 glass-card group hover:glass-hover-effect content-reveal swipeable">
          <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
            <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
          </div>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 relative z-10">
            <CardTitle className="font-body text-sm font-medium text-text-primary">Community Points</CardTitle>
            <div className="w-8 h-8 glass-widget bg-gradient-to-br from-amber-100/80 to-amber-200/60 rounded-lg flex items-center justify-center">
              <Star className="h-4 w-4 text-amber-600" />
            </div>
          </CardHeader>
          <CardContent className="relative z-10">
            <div className="font-display text-2xl font-bold text-primary-amber">2,340</div>
            <p className="font-body text-xs text-text-secondary">From discussions</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="library" className="space-y-6">
        <TabsList className="glass-card grid h-auto w-full grid-cols-2 sm:inline-flex sm:w-auto">
          <TabsTrigger value="library" className="font-body touch-target">My Library</TabsTrigger>
          <TabsTrigger value="progress" className="font-body touch-target">Reading Progress</TabsTrigger>
          <TabsTrigger value="messages" className="font-body touch-target">Messages</TabsTrigger>
          <TabsTrigger value="community" className="font-body touch-target">Community</TabsTrigger>
        </TabsList>

        <TabsContent value="library" className="space-y-6">
          <div className="flex justify-between items-center">
            <h2 className="font-display text-2xl font-semibold text-primary-amber">Your Books</h2>
            <Button variant="outline" className="glass-button border-primary-amber/50 text-primary-amber hover:bg-primary-amber/10 font-body touch-target">
              <Plus className="h-4 w-4 mr-2" />
              Add Book
            </Button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {(ownedBooks?.length ?? 0) > 0 ? (
              (ownedBooks ?? []).map((ownership: OwnedBook) => (
                <Card key={ownership.id} className="relative min-w-0 glass-card group hover:glass-hover-effect content-reveal swipeable">
                  <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-[inherit]" aria-hidden="true">
                    <div className="shimmer-loading absolute inset-0 group-hover:active"></div>
                  </div>
                  <CardContent className="p-6 relative z-10">
                    <div className="flex items-start gap-4">
                      <div className="w-16 h-20 shrink-0 glass-widget bg-gradient-to-br from-blue-100/80 to-purple-200/60 rounded-lg flex items-center justify-center shadow-lg">
                        <BookOpen className="h-8 w-8 text-blue-600" />
                      </div>
                      <div className="min-w-0 flex-1 break-words">
                        <h3 className="font-display font-semibold mb-1 text-primary-amber">{ownership.book?.title}</h3>
                        <p className="font-body text-sm text-text-secondary mb-2">{ownership.book?.author}</p>
                        <Badge variant="secondary" className="glass-widget bg-primary-amber/20 text-primary-amber border-primary-amber/30 font-body mb-3">
                          {ownership.book?.category}
                        </Badge>
                        <div className="space-y-2">
                          <Button size="sm" className="w-full">
                            <MessageCircle className="h-4 w-4 mr-2" />
                            Chat with AI
                          </Button>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card className="col-span-full">
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <BookOpen className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No books yet</h3>
                  <p className="text-muted-foreground mb-4">Verify your first book to get started</p>
                  <Button onClick={() => setLocation("/verify-book")}>
                    <Plus className="h-4 w-4 mr-2" />
                    Verify Your First Book
                  </Button>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <h2 className="text-2xl font-semibold">Reading Progress</h2>

          <div className="space-y-4">
            {(readingProgress?.length ?? 0) > 0 ? (
              (readingProgress ?? []).map((progress: ReadingProgress) => (
                <Card key={progress.id}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h3 className="font-semibold">{progress.book?.title}</h3>
                        <p className="text-sm text-muted-foreground">{progress.book?.author}</p>
                      </div>
                      <Badge variant="outline">Chapter {progress.currentChapter}</Badge>
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between text-sm">
                        <span>Progress</span>
                        <span>{progress.progressPercentage}%</span>
                      </div>
                      <Progress value={progress.progressPercentage} className="w-full" />
                    </div>
                    <div className="flex justify-between items-center mt-4">
                      <span className="text-sm text-muted-foreground">
                        {progress.conceptsApplied} concepts applied
                      </span>
                      <Button size="sm" variant="outline">
                        Continue Reading
                        <ArrowRight className="h-4 w-4 ml-2" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <TrendingUp className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Start reading to track progress</h3>
                  <p className="text-muted-foreground">Your reading progress will appear here</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="messages" className="space-y-6">
          <h2 className="text-2xl font-semibold">Recent Conversations</h2>

          <div className="space-y-4">
            {(recentMessages?.length ?? 0) > 0 ? (
              (recentMessages ?? []).map((message: RecentMessage) => (
                <Card key={message.id} className="hover:shadow-md transition-shadow cursor-pointer">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                          <span className="text-white text-sm font-semibold">
                            {message.fromUser?.firstName?.[0] || 'A'}
                          </span>
                        </div>
                        <div>
                          <p className="font-medium">{message.fromUser?.firstName} {message.fromUser?.lastName}</p>
                          <p className="text-sm text-muted-foreground truncate max-w-md">
                            {message.content}
                          </p>
                        </div>
                      </div>
                      <div className="text-right">
                        <p className="text-xs text-muted-foreground">
                          {new Date(message.createdAt).toLocaleDateString()}
                        </p>
                        {!message.isRead && (
                          <Badge variant="destructive" className="mt-1">New</Badge>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))
            ) : (
              <Card>
                <CardContent className="flex flex-col items-center justify-center py-12">
                  <MessageCircle className="h-12 w-12 text-muted-foreground mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No conversations yet</h3>
                  <p className="text-muted-foreground">Start chatting with authors about your books</p>
                </CardContent>
              </Card>
            )}
          </div>
        </TabsContent>

        <TabsContent value="community" className="space-y-6">
          <h2 className="text-2xl font-semibold">Community Activity</h2>

          <Card>
            <CardContent className="flex flex-col items-center justify-center py-12">
              <Users className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold mb-2">Join the conversation</h3>
              <p className="text-muted-foreground mb-4">Connect with other readers and discuss your favorite books</p>
              <Button asChild>
                <Link href="/discover">
                  <Users className="h-4 w-4 mr-2" />
                  Explore Communities
                </Link>
              </Button>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* ─────────────────────────────────────────────────── */}
      {/* 📚  READING HUB — every Reading sidebar item        */}
      {/* ─────────────────────────────────────────────────── */}
      <div className="mt-12 mb-12">
        <h2 className="font-display text-2xl font-semibold text-primary-amber mb-2 flex items-center gap-2">
          <Library className="h-6 w-6" />
          Reading Hub
        </h2>
        <p className="font-body text-text-secondary mb-6">Every reading tool and space available to you</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {READING_HUB.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
            <Card key={href} className={`bg-gradient-to-br ${cls} hover:shadow-md transition-shadow cursor-pointer glass-card-gradient`}>
              <Link href={href}>
                <CardContent className="p-4 gradient-text-enhancement">
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 ${icls} rounded-lg flex items-center justify-center shadow`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`font-semibold text-sm ${tc} leading-tight`}>{label}</h3>
                      <p className={`text-xs ${sc} truncate`}>{desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </div>

      {/* 🏆  ACHIEVEMENTS & GROWTH */}
      <div className="mb-12">
        <h2 className="font-display text-2xl font-semibold text-primary-amber mb-2 flex items-center gap-2">
          <Trophy className="h-6 w-6" />
          Achievements & Growth
        </h2>
        <p className="font-body text-text-secondary mb-6">Gamification, milestones, wrapped stats & progress tracking</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {READER_ACHIEVEMENTS.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
            <Card key={href} className={`bg-gradient-to-br ${cls} hover:shadow-md transition-shadow cursor-pointer glass-card-gradient`}>
              <Link href={href}>
                <CardContent className="p-4 gradient-text-enhancement">
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 ${icls} rounded-lg flex items-center justify-center shadow`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`font-semibold text-sm ${tc} leading-tight`}>{label}</h3>
                      <p className={`text-xs ${sc} truncate`}>{desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </div>

      {/* 🤖  AI & VOICE TOOLS */}
      <div className="mb-12">
        <h2 className="font-display text-2xl font-semibold text-primary-amber mb-2 flex items-center gap-2">
          <Mic className="h-6 w-6" />
          AI & Voice Tools
        </h2>
        <p className="font-body text-text-secondary mb-6">Voice reading, AI companions, tag discovery & smart recommendations</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {READER_AI_TOOLS.filter(item => canShowFeature(user, item.href)).map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
            <Card key={href} className={`bg-gradient-to-br ${cls} hover:shadow-md transition-shadow cursor-pointer glass-card-gradient`}>
              <Link href={href}>
                <CardContent className="p-4 gradient-text-enhancement">
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 ${icls} rounded-lg flex items-center justify-center shadow`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`font-semibold text-sm ${tc} leading-tight`}>{label}</h3>
                      <p className={`text-xs ${sc} truncate`}>{desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </div>

      {/* 🌍  COMMUNITY HUB */}
      <div className="mb-12">
        <h2 className="font-display text-2xl font-semibold text-primary-amber mb-2 flex items-center gap-2">
          <Compass className="h-6 w-6" />
          Community Hub
        </h2>
        <p className="font-body text-text-secondary mb-6">Forums, book clubs, co-reading, Q&A, feeds & social features</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {READER_COMMUNITY.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
            <Card key={href} className={`bg-gradient-to-br ${cls} hover:shadow-md transition-shadow cursor-pointer glass-card-gradient`}>
              <Link href={href}>
                <CardContent className="p-4 gradient-text-enhancement">
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 ${icls} rounded-lg flex items-center justify-center shadow`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`font-semibold text-sm ${tc} leading-tight`}>{label}</h3>
                      <p className={`text-xs ${sc} truncate`}>{desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </div>

      {/* ✍️  WRITING & JOURNALLING */}
      <div className="mb-12">
        <h2 className="font-display text-2xl font-semibold text-primary-amber mb-2 flex items-center gap-2">
          <BookMarked className="h-6 w-6" />
          Writing & Journalling
        </h2>
        <p className="font-body text-text-secondary mb-6">Sprints, challenges, journals & quote collections — for readers who also write</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {READER_WRITING.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
            <Card key={href} className={`bg-gradient-to-br ${cls} hover:shadow-md transition-shadow cursor-pointer glass-card-gradient`}>
              <Link href={href}>
                <CardContent className="p-4 gradient-text-enhancement">
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 ${icls} rounded-lg flex items-center justify-center shadow`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`font-semibold text-sm ${tc} leading-tight`}>{label}</h3>
                      <p className={`text-xs ${sc} truncate`}>{desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </div>

      {/* 👤  ACCOUNT & SETTINGS */}
      <div className="mb-12">
        <h2 className="font-display text-2xl font-semibold text-primary-amber mb-2 flex items-center gap-2">
          <User className="h-6 w-6" />
          Account & Settings
        </h2>
        <p className="font-body text-text-secondary mb-6">Profile, theme, language, notifications, referrals & platform showcase</p>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {READER_ACCOUNT.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
            <Card key={href} className={`bg-gradient-to-br ${cls} hover:shadow-md transition-shadow cursor-pointer glass-card-gradient`}>
              <Link href={href}>
                <CardContent className="p-4 gradient-text-enhancement">
                  <div className="flex items-center space-x-3">
                    <div className={`w-9 h-9 ${icls} rounded-lg flex items-center justify-center shadow`}>
                      <Icon className="w-4 h-4 text-white" />
                    </div>
                    <div className="min-w-0">
                      <h3 className={`font-semibold text-sm ${tc} leading-tight`}>{label}</h3>
                      <p className={`text-xs ${sc} truncate`}>{desc}</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          ))}
        </div>
      </div>

      </div>
    </div>
  );
}
