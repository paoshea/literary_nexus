import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { useAuth } from "@/hooks/useAuth";
import { canShowFeature } from "@/lib/feature-availability";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { CurrentlyWritingSection } from "@/components/currently-writing-section";
import { Link } from "wouter";
import SubscriptionStatusCard from "@/components/subscription-status-card";
import { 
  DollarSign, Users, BookOpen, MessageCircle, TrendingUp, Calendar,
  BarChart3, Eye, Star, FileText, Bot, Sparkles, PenTool, Wand2,
  Plus, Camera, Trash2, Send, Video, Upload, Zap,
  Library, Bookmark, BookMarked, Archive, Share2, Target, Trophy,
  Clock, Heart, Lightbulb, Mic, Brain, Film, GitBranch, Mail,
  Tag, Tags, Search, BarChart2, Download, LineChart, Activity,
  Radio, Store, Globe, PieChart, CreditCard, Receipt, Compass, Rss,
  Newspaper, MessageSquare, HelpCircle, User, Palette, Bell, Gift,
  PlayCircle, Timer, Gamepad2, Layers
} from "lucide-react";

type NavItem = { href: string; label: string; desc: string; Icon: React.ElementType; cls: string; icls: string; tc: string; sc: string };

const WRITING_WORKSPACE: NavItem[] = [
  { href: '/writer-dashboard', label: "Author's Library", desc: "Your full writing workspace", Icon: Library, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/author-books', label: 'Book Editor', desc: 'Edit all your books', Icon: BookOpen, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/quote-books', label: 'Quote Books', desc: 'Personal quote collections', Icon: Bookmark, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/photo-stories', label: 'Photo Story Books', desc: 'Multimedia narratives', Icon: Camera, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/bullet-journal', label: 'Bullet Journal', desc: 'Writing organisation', Icon: BookMarked, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/journal-library', label: 'Journal Library', desc: 'Personal journal entries', Icon: Archive, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/journal-sharing', label: 'Journal Sharing', desc: 'Publish entries as blog posts', Icon: Share2, cls: 'from-sky-50 to-sky-100 border-sky-200', icls: 'bg-sky-500', tc: 'text-sky-900', sc: 'text-sky-700' },
];

const GOALS_GROWTH: NavItem[] = [
  { href: '/writing-goals', label: 'Writing Goals', desc: 'Set & track your targets', Icon: Target, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/writing-challenges', label: 'Writing Challenges', desc: 'Community writing contests', Icon: Trophy, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/writing-sprints', label: 'Writing Sprints', desc: 'Timed distraction-free sessions', Icon: Timer, cls: 'from-cyan-50 to-cyan-100 border-cyan-200', icls: 'bg-cyan-500', tc: 'text-cyan-900', sc: 'text-cyan-700' },
  { href: '/author-gamification', label: 'Author Gamification', desc: 'XP, levels & achievements', Icon: Zap, cls: 'from-yellow-50 to-yellow-100 border-yellow-200', icls: 'bg-yellow-500', tc: 'text-yellow-900', sc: 'text-yellow-700' },
  { href: '/writing-mood', label: 'Mood Tracker', desc: 'Log energy & motivation', Icon: Heart, cls: 'from-pink-50 to-pink-100 border-pink-200', icls: 'bg-pink-500', tc: 'text-pink-900', sc: 'text-pink-700' },
  { href: '/writing-session-timer', label: 'Session Timer', desc: 'Timed sessions with word count', Icon: Clock, cls: 'from-slate-50 to-slate-100 border-slate-200', icls: 'bg-slate-500', tc: 'text-slate-900', sc: 'text-slate-700' },
  { href: '/writer-motivation', label: 'Writer Motivation', desc: 'Daily inspiration & prompts', Icon: Lightbulb, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
];

const POWER_TOOLS: NavItem[] = [
  { href: '/voice-ai', label: 'Voice AI', desc: 'Text-to-speech & commands', Icon: Mic, cls: 'from-violet-50 to-violet-100 border-violet-200', icls: 'bg-violet-500', tc: 'text-violet-900', sc: 'text-violet-700' },
  { href: '/narration', label: 'Narration', desc: 'Listen to your library & private drafts. No AI credits.', Icon: Mic, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-600', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/ai-personalities', label: 'AI Personalities', desc: 'Create AI persona characters', Icon: Brain, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/ai-book-generation', label: 'AI Book Generation', desc: 'Generate complete books with AI', Icon: Sparkles, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/ai-editing-suggestions', label: 'AI Editing', desc: 'AI-powered editing recommendations', Icon: Wand2, cls: 'from-cyan-50 to-cyan-100 border-cyan-200', icls: 'bg-cyan-500', tc: 'text-cyan-900', sc: 'text-cyan-700' },
  { href: '/multimedia-tools', label: 'Media Tools', desc: 'Professional media processing', Icon: Film, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/cv-builder', label: 'CV Builder', desc: 'Literary-focused professional CV', Icon: FileText, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/workflow-automation', label: 'Workflow Automation', desc: 'Automate publishing tasks', Icon: GitBranch, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/marketing', label: 'Marketing Automation', desc: 'Email campaigns & engagement', Icon: Mail, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/reading-timer', label: 'Session Timer', desc: 'Track reading & writing time', Icon: Clock, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
];

const TAGS_ORG: NavItem[] = [
  { href: '/tag-recommendations', label: 'Tag Discovery', desc: 'Find relevant tags for content', Icon: Tag, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/tag-management', label: 'Tag Management', desc: 'Organise & manage content tags', Icon: Tags, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/tag-explorer', label: 'Tag Explorer', desc: 'Browse & discover tags', Icon: Search, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/tag-intelligence-dashboard', label: 'Tag Intelligence', desc: 'Live tag performance & trends', Icon: Brain, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/custom-reporting-dashboard', label: 'Custom Reporting', desc: 'Advanced analytics & custom reports', Icon: BarChart2, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/data-export-center', label: 'Data Export Centre', desc: 'Export & analyse platform data', Icon: Download, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/repository', label: 'Repository', desc: 'Family book quotes & exports', Icon: Bookmark, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
];

const ANALYTICS_HUB: NavItem[] = [
  { href: '/writing-analytics', label: 'Writing Analytics', desc: 'Author insights & metrics', Icon: TrendingUp, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/blog-analytics', label: 'Blog Analytics', desc: 'Published journal post performance', Icon: BarChart3, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/revenue-analytics', label: 'Revenue Analytics', desc: 'Sales performance & insights', Icon: DollarSign, cls: 'from-emerald-50 to-emerald-100 border-emerald-200', icls: 'bg-emerald-500', tc: 'text-emerald-900', sc: 'text-emerald-700' },
  { href: '/predictive-analytics', label: 'Predictive Analytics', desc: 'AI-powered forecasting & trends', Icon: Brain, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/collaboration-analytics', label: 'Collaboration Analytics', desc: 'Community engagement metrics', Icon: Users, cls: 'from-sky-50 to-sky-100 border-sky-200', icls: 'bg-sky-500', tc: 'text-sky-900', sc: 'text-sky-700' },
  { href: '/prediction-reports', label: 'Prediction Reports', desc: 'ML prediction analysis', Icon: LineChart, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/writing-productivity', label: 'Writing Productivity', desc: 'Track productivity metrics', Icon: Activity, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/real-time-analytics', label: 'Real-Time Analytics', desc: 'Live platform performance', Icon: Radio, cls: 'from-red-50 to-red-100 border-red-200', icls: 'bg-red-500', tc: 'text-red-900', sc: 'text-red-700' },
  { href: '/reading-wrapped', label: 'Reading Wrapped', desc: `${new Date().getFullYear()-1} year-in-review`, Icon: Star, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/reading-stats', label: 'Reading Stats', desc: 'Reading progress & insights', Icon: BarChart2, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
];

const PUBLISHING_REVENUE: NavItem[] = [
  { href: '/enhanced-publisher-dashboard', label: 'Publishing Dashboard', desc: 'Overview, authors, revenue & submissions', Icon: Store, cls: 'from-violet-50 to-violet-100 border-violet-200', icls: 'bg-violet-500', tc: 'text-violet-900', sc: 'text-violet-700' },
  { href: '/publisher-org-dashboard', label: 'Org Dashboard', desc: 'Live roster, submissions, revenue', Icon: Store, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/self-publishing-marketplace', label: 'Marketplace', desc: 'Publish & sell your books', Icon: Store, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/book-submission', label: 'Book Submission', desc: 'Submit books for publishing', Icon: Upload, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/self-publishing-workflow', label: 'Publishing Workflow', desc: 'Automated process & templates', Icon: Globe, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/payment-analytics', label: 'Payment Analytics', desc: 'Revenue insights & optimisation', Icon: PieChart, cls: 'from-emerald-50 to-emerald-100 border-emerald-200', icls: 'bg-emerald-500', tc: 'text-emerald-900', sc: 'text-emerald-700' },
  { href: '/advanced-payment', label: 'Advanced Payment', desc: 'Advanced payment processing', Icon: CreditCard, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/subscription-management', label: 'Billing & Subscription', desc: 'Manage plan, payments & billing', Icon: Receipt, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
];

const COMMUNITY_HUB: NavItem[] = [
  { href: '/discover', label: 'Discover', desc: 'Explore books, authors & clubs', Icon: Compass, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/feed', label: 'Activity Feed', desc: 'Live activity from people you follow', Icon: Rss, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/featuring-now', label: 'Featuring Now', desc: 'Platform highlights & featured authors', Icon: Newspaper, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/social-gamification', label: 'Social Gamification', desc: 'Community leaderboards & challenges', Icon: Trophy, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/collaboration-hub', label: 'Collaboration Hub', desc: 'Work together on projects', Icon: Layers, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/community-forum', label: 'Forum', desc: 'Community discussions', Icon: MessageSquare, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/author-qa', label: 'Author Q&A', desc: 'Live Q&A sessions & AMAs', Icon: HelpCircle, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/book-clubs', label: 'Book Clubs', desc: 'Community reading groups', Icon: Users, cls: 'from-sky-50 to-sky-100 border-sky-200', icls: 'bg-sky-500', tc: 'text-sky-900', sc: 'text-sky-700' },
  { href: '/co-reading', label: 'Co-Reading', desc: 'Read together with live chat', Icon: BookOpen, cls: 'from-violet-50 to-violet-100 border-violet-200', icls: 'bg-violet-500', tc: 'text-violet-900', sc: 'text-violet-700' },
  { href: '/community', label: 'Collaborative Collections', desc: 'Family Book shared collections', Icon: Users, cls: 'from-emerald-50 to-emerald-100 border-emerald-200', icls: 'bg-emerald-500', tc: 'text-emerald-900', sc: 'text-emerald-700' },
];

const AUTHOR_ACCOUNT: NavItem[] = [
  { href: '/profile', label: 'Profile', desc: 'Account settings & public page', Icon: User, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/theme-settings', label: 'Theme Settings', desc: 'Personalise your colour scheme', Icon: Palette, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/language-settings', label: 'Language & Region', desc: 'Display language preferences', Icon: Globe, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/author-notification-settings', label: 'Notifications', desc: 'Customise writing alerts', Icon: Bell, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/referral-dashboard', label: 'Referral Dashboard', desc: 'Referrals, rewards & Founders points', Icon: Gift, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/onboarding-showcase', label: 'Platform Showcase', desc: 'Interactive tour of all features', Icon: PlayCircle, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/plans', label: 'Subscription Plans', desc: 'Browse & upgrade your plan', Icon: Star, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/marketplace', label: 'AI Marketplace', desc: 'Browse & sell AI content', Icon: Store, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
];
import { InspirationalQuote } from "@/components/inspirational-quote";
import { ExternalListingsPanel } from "@/components/external-listings-panel";
import { BookListingBadges } from "@/components/book-listing-badges";

export default function AuthorDashboard() {
  const { user } = useAuth();
  const { toast } = useToast();

  const { data: authorBooks = [], isLoading: booksLoading } = useQuery({
    queryKey: ["/api/author/books"],
    enabled: Boolean(user?.isAuthor),
  });

  // Delete book mutation
  const deleteBookMutation = useMutation({
    mutationFn: async (bookId: number) => {
      const response = await apiRequest("DELETE", `/api/books/${bookId}`);
      return response.json();
    },
    onSuccess: (data, bookId) => {
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      toast({
        title: "Book deleted",
        description: "The book has been permanently removed from your collection.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Delete failed",
        description: error.message || "Unable to delete the book. Please try again.",
        variant: "destructive",
      });
    },
  });

  const { data: messages = [], isLoading: messagesLoading } = useQuery({
    queryKey: ["/api/messages"],
    enabled: Boolean(user?.isAuthor),
  });

  const { data: liveSessions = [], isLoading: sessionsLoading } = useQuery({
    queryKey: ["/api/live-sessions", user?.id],
    enabled: Boolean(user?.isAuthor && user?.id),
  });

  const { data: analytics, isLoading: analyticsLoading } = useQuery({
    queryKey: ["/api/author/analytics"],
    enabled: Boolean(user?.isAuthor),
  });

  const makeAuthorMutation = useMutation({
    mutationFn: () => apiRequest("PATCH", "/api/user/make-author"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] });
      toast({
        title: "Success!",
        description: "You are now registered as an author. You can start claiming your books.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to register as author",
        variant: "destructive",
      });
    },
  });

  if (!user) {
    return <div>Loading...</div>;
  }

  if (!user.isAuthor) {
    return (
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <Card className="text-center">
          <CardContent className="p-8">
            <BookOpen className="w-16 h-16 text-primary mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-neutral-900 mb-4">Become an Author</h1>
            <p className="text-gray-600 mb-6">
              Join our platform as an author to connect with readers, monetize your expertise, 
              and create lasting impact through your books.
            </p>
            <Button 
              onClick={() => makeAuthorMutation.mutate()}
              disabled={makeAuthorMutation.isPending}
              size="lg"
            >
              {makeAuthorMutation.isPending ? "Registering..." : "Register as Author"}
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Use real analytics data from the database
  const stats = analytics || {
    monthlyRevenue: 0,
    activeReaders: 0,
    totalBooks: Array.isArray(authorBooks) ? authorBooks.length : 0,
    messagesSent: 0,
    messagesReceived: 0,
    upcomingSessions: 0
  };

  const recentMessages = (messages as any[])
    .filter((m: any) => m.toUserId === user.id)
    .slice(0, 5);

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 min-h-screen pt-16 lg:pt-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-neutral-900 mb-2 flex items-center gap-3">
            <PenTool className="w-8 h-8 text-blue-600" />
            Author Dashboard
          </h1>
          <p className="text-gray-600">Manage your books, connect with readers, and track your impact</p>
        </div>

        {/* Subscription Status Card */}
        <div className="mb-8">
          <SubscriptionStatusCard compact showUpgradePrompts />
        </div>

        {/* ✍️ CREATE SECTION */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 mb-6 flex items-center gap-2">
            <PenTool className="w-6 h-6 text-blue-600" />
            Create
          </h2>
          
          {/* Currently Writing */}
          <CurrentlyWritingSection />

          {/* Creation Options */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mt-8">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-md transition-shadow cursor-pointer glass-card-gradient">
              <Link href="/create-book">
                <CardContent className="p-6 gradient-text-enhancement">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center shadow-lg">
                      <BookOpen className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-blue-900 drop-shadow-sm">Book Project</h3>
                      <p className="text-sm text-blue-800 font-medium drop-shadow-sm">Traditional book publishing</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-md transition-shadow cursor-pointer glass-card-gradient">
              <Link href="/photo-story-creation?template=journal">
                <CardContent className="p-6 gradient-text-enhancement">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center shadow-lg">
                      <PenTool className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-green-900 drop-shadow-sm">Journal</h3>
                      <p className="text-sm text-green-800 font-medium drop-shadow-sm">Daily reflections & entries</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-md transition-shadow cursor-pointer glass-card-gradient">
              <Link href="/photo-story-creation">
                <CardContent className="p-6 gradient-text-enhancement">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center shadow-lg">
                      <Camera className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-purple-900 drop-shadow-sm">Photo Story</h3>
                      <p className="text-sm text-purple-800 font-medium drop-shadow-sm">Create multimedia narratives</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200 hover:shadow-md transition-shadow cursor-pointer glass-card-gradient">
              <Link href="/submissions">
                <CardContent className="p-6 gradient-text-enhancement">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-orange-500 rounded-lg flex items-center justify-center shadow-lg">
                      <Upload className="w-6 h-6 text-white" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-semibold text-orange-900 drop-shadow-sm">Self-Publishing</h3>
                        <Badge className="bg-orange-600 text-white text-xs shadow-sm">New</Badge>
                      </div>
                      <p className="text-sm text-orange-800 font-medium drop-shadow-sm">Publish directly to readers</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          </div>

          {/* Create Your First Book - Only show if no books */}
          {Array.isArray(authorBooks) && authorBooks.length === 0 && (
            <Card className="mt-6 border-2 border-dashed border-gray-300 bg-gray-50">
              <CardContent className="p-8 text-center">
                <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-700 mb-2">Create Your First Book</h3>
                <p className="text-gray-600 mb-4">No books yet</p>
                <p className="text-gray-500 mb-6">Start your writing journey by creating your first book.</p>
                <Button asChild>
                  <Link href="/create-book">
                    <Plus className="w-4 h-4 mr-2" />
                    Start Writing
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )}
        </div>

        {/* 🤖 AI WRITING TOOLS SECTION */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 mb-4 flex items-center gap-2">
            <Bot className="w-6 h-6 text-purple-600" />
            AI Writing Tools
          </h2>
          <p className="text-gray-600 mb-6">Enhance your content and streamline your process</p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="bg-gradient-to-br from-cyan-50 to-cyan-100 border-cyan-200 hover:shadow-md transition-shadow cursor-pointer glass-card-gradient">
              <Link href="/ai-writing">
                <CardContent className="p-6 gradient-text-enhancement">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-cyan-500 rounded-lg flex items-center justify-center shadow-lg">
                      <PenTool className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-cyan-900 drop-shadow-sm">Writing Assistant</h3>
                      <p className="text-sm text-cyan-800 font-medium drop-shadow-sm">Grammar, style & content enhancement</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="bg-gradient-to-br from-emerald-50 to-emerald-100 border-emerald-200 hover:shadow-md transition-shadow cursor-pointer glass-card-gradient">
              <Link href="/ai-assistant">
                <CardContent className="p-6 gradient-text-enhancement">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-emerald-500 rounded-lg flex items-center justify-center shadow-lg">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-emerald-900 drop-shadow-sm">Document Analysis</h3>
                      <p className="text-sm text-emerald-800 font-medium drop-shadow-sm">Comprehensive manuscript review</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="bg-gradient-to-br from-rose-50 to-rose-100 border-rose-200 hover:shadow-md transition-shadow cursor-pointer glass-card-gradient">
              <Link href="/ai-assistant">
                <CardContent className="p-6 gradient-text-enhancement">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-rose-500 rounded-lg flex items-center justify-center shadow-lg">
                      <Wand2 className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-rose-900 drop-shadow-sm">Content Enhancement</h3>
                      <p className="text-sm text-rose-800 font-medium drop-shadow-sm">AI-powered plot & character development</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          </div>

          {/* Premium AI Book Generator */}
          <Card className="bg-gradient-to-br from-purple-50 to-indigo-100 border-purple-200 hover:shadow-lg transition-shadow cursor-pointer glass-card-gradient">
            <Link href="/ai-assistant">
              <CardContent className="p-6 gradient-text-enhancement">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-600 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                      <Zap className="w-8 h-8 text-white" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-2">
                        <h3 className="text-xl font-bold text-purple-900 drop-shadow-sm">AI Book Generator</h3>
                        <Badge className="bg-gradient-to-r from-purple-600 to-indigo-600 text-white shadow-lg">Premium</Badge>
                      </div>
                      <p className="text-purple-800 mb-2 font-medium drop-shadow-sm">Generate complete books from a single prompt</p>
                      <div className="flex flex-wrap gap-3 text-sm text-purple-800 font-medium">
                        <span className="drop-shadow-sm">• Multiple genres</span>
                        <span className="drop-shadow-sm">• Custom chapters</span>
                        <span className="drop-shadow-sm">• Character development</span>
                        <span className="drop-shadow-sm">• Export formats</span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right">
                    <div className="text-2xl font-bold text-purple-900 drop-shadow-sm">NEW</div>
                    <div className="text-sm text-purple-800 font-medium drop-shadow-sm">Click to explore</div>
                  </div>
                </div>
              </CardContent>
            </Link>
          </Card>
        </div>

        {/* 📬 ENGAGE WITH READERS SECTION */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 mb-6 flex items-center gap-2">
            <Users className="w-6 h-6 text-green-600" />
            Engage with Readers
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/live-sessions">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                      <Video className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-blue-900">Live Sessions</h3>
                      <p className="text-sm text-blue-700">Schedule reader Q&As</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>

            {/* Connect Quick Access */}
            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200 hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/connect">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-purple-900">Connect</h3>
                      <p className="text-sm text-purple-700">Direct messaging</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/messages">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                      <MessageCircle className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-green-900">Messages</h3>
                      <p className="text-sm text-green-700">Connect with readers</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          </div>

          {/* Recent Messages */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageCircle className="w-5 h-5" />
                Recent Messages
              </CardTitle>
            </CardHeader>
            <CardContent>
              {recentMessages.length > 0 ? (
                <div className="space-y-4">
                  {recentMessages.map((message: any) => (
                    <div key={message.id} className="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                      <div>
                        <p className="font-medium">{message.fromUser?.firstName} {message.fromUser?.lastName}</p>
                        <p className="text-sm text-gray-600 truncate">{message.content}</p>
                      </div>
                      <Button size="sm" variant="outline" asChild>
                        <Link href="/messages">
                          <Send className="w-4 h-4" />
                        </Link>
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-8">
                  <MessageCircle className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No messages yet</p>
                  <p className="text-sm text-gray-500 mt-2">Messages from readers will appear here</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* 📤 SUBMISSIONS & PUBLISHING SECTION */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 mb-6 flex items-center gap-2">
            <Upload className="w-6 h-6 text-blue-600" />
            Submissions & Publishing
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200 hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/submissions">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center">
                      <FileText className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-blue-900">Submissions</h3>
                      <p className="text-sm text-blue-700">Track book review status</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>

            {/* My Books - Enhanced with preview and delete options */}
            <Card className="md:col-span-2">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="flex items-center space-x-2">
                    <BookOpen className="w-5 h-5 text-purple-600" />
                    <span>My Books</span>
                    <Badge variant="secondary">{Array.isArray(authorBooks) ? authorBooks.length : 0}</Badge>
                  </CardTitle>
                  <Button variant="outline" size="sm" asChild>
                    <Link href="/author-books">View All</Link>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {booksLoading ? (
                  <div className="animate-pulse space-y-4">
                    {[1, 2].map((i) => (
                      <div key={i} className="h-16 bg-gray-200 rounded"></div>
                    ))}
                  </div>
                ) : Array.isArray(authorBooks) && authorBooks.length > 0 ? (
                  <div className="space-y-4">
                    {(authorBooks as any[]).slice(0, 3).map((book: any) => (
                      <div key={book.id} className="flex items-center space-x-4 p-4 border rounded-lg hover:bg-gray-50">
                        <div className="w-12 h-16 bg-gradient-to-br from-purple-500 to-purple-600 rounded flex items-center justify-center">
                          <BookOpen className="w-6 h-6 text-white" />
                        </div>
                        <div className="flex-1">
                          <h3 className="font-semibold text-gray-900">{book.title}</h3>
                          {book.description && (
                            <p className="text-sm text-gray-600 truncate">{book.description}</p>
                          )}
                          <div className="flex items-center space-x-4 mt-1 text-xs text-gray-500">
                            <span>Created {new Date(book.createdAt).toLocaleDateString()}</span>
                            {book.status && <Badge variant="outline" className="text-xs">{book.status}</Badge>}
                          </div>
                          <BookListingBadges bookId={Number(book.id)} className="mt-2" />
                        </div>
                        <div className="flex items-center space-x-2">
                          <Button variant="ghost" size="sm" asChild>
                            <Link href={`/book-editor/${book.id}`}>
                              <Eye className="w-4 h-4" />
                            </Link>
                          </Button>
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button 
                                variant="ghost" 
                                size="sm"
                                className="text-red-600 hover:text-red-800 hover:bg-red-50"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Delete Book</AlertDialogTitle>
                                <AlertDialogDescription>
                                  Are you sure you want to delete "{book.title}"? This action cannot be undone.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Cancel</AlertDialogCancel>
                                <AlertDialogAction
                                  onClick={() => deleteBookMutation.mutate(book.id)}
                                  className="bg-red-600 hover:bg-red-700"
                                >
                                  Delete Book
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      </div>
                    ))}
                    {Array.isArray(authorBooks) && authorBooks.length > 3 && (
                      <div className="text-center pt-4 border-t">
                        <Button variant="ghost" size="sm" asChild>
                          <Link href="/author-books">
                            View {(authorBooks as any[]).length - 3} more books
                          </Link>
                        </Button>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-8">
                    <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-gray-600 mb-4">No books yet</p>
                    <Button asChild>
                      <Link href="/create-book">
                        <Plus className="w-4 h-4 mr-2" />
                        Create Your First Book
                      </Link>
                    </Button>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="md:col-span-2">
              <ExternalListingsPanel
                title="External listings"
                description="Status of every push of your books to Amazon KDP and Draft2Digital. Open a listing on the partner site or re-publish to retry a failed attempt."
                bookTitleById={
                  new Map(
                    (Array.isArray(authorBooks) ? (authorBooks as any[]) : [])
                      .map((b) => [Number(b.id), b.title as string]),
                  )
                }
              />
            </div>

            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200 hover:shadow-md transition-shadow cursor-pointer">
              <Link href="/create-book">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center">
                      <Plus className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-green-900">New Book</h3>
                      <p className="text-sm text-green-700">Start a new project quickly</p>
                    </div>
                  </div>
                </CardContent>
              </Link>
            </Card>
          </div>
        </div>

        {/* 📊 ANALYTICS SECTION */}
        <div className="mb-8">
          <h2 className="text-2xl font-semibold text-neutral-900 mb-6 flex items-center gap-2">
            <BarChart3 className="w-6 h-6 text-blue-600" />
            Analytics
          </h2>
          <p className="text-gray-600 mb-6">Track your performance across the platform:</p>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-green-600">Monthly Revenue</p>
                    <p className="text-2xl font-bold text-green-900">${(stats as any).monthlyRevenue || 0}</p>
                  </div>
                  <DollarSign className="w-8 h-8 text-green-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-blue-600">Active Readers</p>
                    <p className="text-2xl font-bold text-blue-900">{(stats as any).activeReaders || 0}</p>
                  </div>
                  <Users className="w-8 h-8 text-blue-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-purple-600">Published Books</p>
                    <p className="text-2xl font-bold text-purple-900">{(stats as any).totalBooks || 0}</p>
                  </div>
                  <BookOpen className="w-8 h-8 text-purple-500" />
                </div>
              </CardContent>
            </Card>

            <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-orange-600">Messages</p>
                    <p className="text-2xl font-bold text-orange-900">{recentMessages.length}</p>
                  </div>
                  <MessageCircle className="w-8 h-8 text-orange-500" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* ─────────────────────────────────────────────────────────────── */}
        {/* ✍️  WRITING WORKSPACE — every Writing sidebar item as a card     */}
        {/* ─────────────────────────────────────────────────────────────── */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-2">
            <Library className="w-6 h-6 text-blue-600" />
            Writing Workspace
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Every writing tool and space available to you</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {WRITING_WORKSPACE.filter(item => canShowFeature(user, item.href)).map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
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

        {/* 🎯  GOALS & GROWTH */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-2">
            <Target className="w-6 h-6 text-rose-600" />
            Goals & Growth
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Gamification, challenges, sprints, and motivation tools</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {GOALS_GROWTH.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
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

        {/* 🛠️  POWER TOOLS */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-2">
            <Zap className="w-6 h-6 text-violet-600" />
            Power Tools
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">AI, voice, automation, CV builder, media processing & more</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {POWER_TOOLS.filter(item => canShowFeature(user, item.href)).map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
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

        {/* 🏷️  TAGS & ORGANISATION */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-2">
            <Tags className="w-6 h-6 text-purple-600" />
            Tags & Organisation
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Tag management, reporting, data export & repository</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {TAGS_ORG.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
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

        {/* 📊  ANALYTICS HUB */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-2">
            <TrendingUp className="w-6 h-6 text-green-600" />
            Analytics Hub
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">All analytics, insights, forecasting & reporting tools</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {ANALYTICS_HUB.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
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

        {/* 📤  PUBLISHING & REVENUE */}
        <div className="mb-12">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-2">
            <Store className="w-6 h-6 text-blue-600" />
            Publishing & Revenue
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Marketplace, submissions, workflow, billing & payment tools</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {PUBLISHING_REVENUE.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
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
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-2">
            <Compass className="w-6 h-6 text-blue-600" />
            Community Hub
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Forums, book clubs, Q&A, co-reading, feeds & social features</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {COMMUNITY_HUB.filter(item => canShowFeature(user, item.href)).map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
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
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-white mb-2 flex items-center gap-2">
            <User className="w-6 h-6 text-blue-600" />
            Account & Settings
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6">Profile, theme, language, notifications, referrals & platform showcase</p>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {AUTHOR_ACCOUNT.map(({ href, label, desc, Icon, cls, icls, tc, sc }) => (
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