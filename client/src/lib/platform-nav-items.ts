import {
  Library, BookOpen, Bookmark, BookMarked, Archive, Share2, Target, Trophy,
  Clock, Heart, Lightbulb, Mic, Brain, Film, GitBranch, Mail, Tag, Tags,
  Search, BarChart2, Download, LineChart, Activity, Radio, Store, Globe,
  PieChart, CreditCard, Receipt, Compass, Rss, Newspaper, MessageSquare,
  HelpCircle, User, Palette, Bell, Gift, PlayCircle, Timer, Layers,
  DollarSign, Users, TrendingUp, BarChart3, Star, FileText, Sparkles, Wand2,
  Camera, Zap, Upload, Smartphone, GraduationCap, WifiOff
} from "lucide-react";
import type { ElementType } from "react";

export type PlatformNavItem = {
  href: string;
  label: string;
  desc: string;
  Icon: ElementType;
  cls: string;
  icls: string;
  tc: string;
  sc: string;
};

export const WRITING_WORKSPACE: PlatformNavItem[] = [
  { href: '/writer-dashboard', label: "Author's Library", desc: "Your full writing workspace", Icon: Library, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/author-books', label: 'Book Editor', desc: 'Edit all your books', Icon: BookOpen, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/quote-books', label: 'Quote Books', desc: 'Personal quote collections', Icon: Bookmark, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/photo-stories', label: 'Photo Story Books', desc: 'Multimedia narratives', Icon: Camera, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/bullet-journal', label: 'Bullet Journal', desc: 'Writing organisation', Icon: BookMarked, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/journal-library', label: 'Journal Library', desc: 'Personal journal entries', Icon: Archive, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/journal-sharing', label: 'Journal Sharing', desc: 'Publish entries as blog posts', Icon: Share2, cls: 'from-sky-50 to-sky-100 border-sky-200', icls: 'bg-sky-500', tc: 'text-sky-900', sc: 'text-sky-700' },
];

export const GOALS_GROWTH: PlatformNavItem[] = [
  { href: '/writing-goals', label: 'Writing Goals', desc: 'Set & track your targets', Icon: Target, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/writing-challenges', label: 'Writing Challenges', desc: 'Community writing contests', Icon: Trophy, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/writing-sprints', label: 'Writing Sprints', desc: 'Timed distraction-free sessions', Icon: Timer, cls: 'from-cyan-50 to-cyan-100 border-cyan-200', icls: 'bg-cyan-500', tc: 'text-cyan-900', sc: 'text-cyan-700' },
  { href: '/author-gamification', label: 'Author Gamification', desc: 'XP, levels & achievements', Icon: Zap, cls: 'from-yellow-50 to-yellow-100 border-yellow-200', icls: 'bg-yellow-500', tc: 'text-yellow-900', sc: 'text-yellow-700' },
  { href: '/writing-mood', label: 'Mood Tracker', desc: 'Log energy & motivation', Icon: Heart, cls: 'from-pink-50 to-pink-100 border-pink-200', icls: 'bg-pink-500', tc: 'text-pink-900', sc: 'text-pink-700' },
  { href: '/writing-session-timer', label: 'Session Timer', desc: 'Timed sessions with word count', Icon: Clock, cls: 'from-slate-50 to-slate-100 border-slate-200', icls: 'bg-slate-500', tc: 'text-slate-900', sc: 'text-slate-700' },
  { href: '/writer-motivation', label: 'Writer Motivation', desc: 'Daily inspiration & prompts', Icon: Lightbulb, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
];

export const POWER_TOOLS: PlatformNavItem[] = [
  { href: '/voice-ai', label: 'Voice AI', desc: 'Text-to-speech & commands', Icon: Mic, cls: 'from-violet-50 to-violet-100 border-violet-200', icls: 'bg-violet-500', tc: 'text-violet-900', sc: 'text-violet-700' },
  { href: '/ai-personalities', label: 'AI Personalities', desc: 'Create AI persona characters', Icon: Brain, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/ai-book-generation', label: 'AI Book Generation', desc: 'Generate complete books with AI', Icon: Sparkles, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/ai-editing-suggestions', label: 'AI Editing', desc: 'AI-powered editing recommendations', Icon: Wand2, cls: 'from-cyan-50 to-cyan-100 border-cyan-200', icls: 'bg-cyan-500', tc: 'text-cyan-900', sc: 'text-cyan-700' },
  { href: '/multimedia-tools', label: 'Media Tools', desc: 'Professional media processing', Icon: Film, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/cv-builder', label: 'CV Builder', desc: 'Literary-focused professional CV', Icon: FileText, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/workflow-automation', label: 'Workflow Automation', desc: 'Automate publishing tasks', Icon: GitBranch, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/marketing', label: 'Marketing Automation', desc: 'Email campaigns & engagement', Icon: Mail, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/reading-timer', label: 'Session Timer', desc: 'Track reading & writing time', Icon: Clock, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
];

export const TAGS_ORG: PlatformNavItem[] = [
  { href: '/tag-recommendations', label: 'Tag Discovery', desc: 'Find relevant tags for content', Icon: Tag, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/tag-management', label: 'Tag Management', desc: 'Organise & manage content tags', Icon: Tags, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/tag-explorer', label: 'Tag Explorer', desc: 'Browse & discover tags', Icon: Search, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/custom-reporting-dashboard', label: 'Custom Reporting', desc: 'Advanced analytics & custom reports', Icon: BarChart2, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/data-export-center', label: 'Data Export Centre', desc: 'Export & analyse platform data', Icon: Download, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/repository', label: 'Repository', desc: 'Family book quotes & exports', Icon: Bookmark, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
];

export const ANALYTICS_HUB: PlatformNavItem[] = [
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

export const PUBLISHING_REVENUE: PlatformNavItem[] = [
  { href: '/self-publishing-marketplace', label: 'Marketplace', desc: 'Publish & sell your books', Icon: Store, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/book-submission', label: 'Book Submission', desc: 'Submit books for publishing', Icon: Upload, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/self-publishing-workflow', label: 'Publishing Workflow', desc: 'Automated process & templates', Icon: Globe, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/payment-analytics', label: 'Payment Analytics', desc: 'Revenue insights & optimisation', Icon: PieChart, cls: 'from-emerald-50 to-emerald-100 border-emerald-200', icls: 'bg-emerald-500', tc: 'text-emerald-900', sc: 'text-emerald-700' },
  { href: '/advanced-payment', label: 'Advanced Payment', desc: 'Advanced payment processing', Icon: CreditCard, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/subscription-management', label: 'Billing & Subscription', desc: 'Manage plan, payments & billing', Icon: Receipt, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
];

export const COMMUNITY_HUB: PlatformNavItem[] = [
  { href: '/discover', label: 'Discover', desc: 'Explore books, authors & clubs', Icon: Compass, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/feed', label: 'Activity Feed', desc: 'Live activity from people you follow', Icon: Rss, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/featuring-now', label: 'Featuring Now', desc: 'Platform highlights & featured authors', Icon: Newspaper, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/social-gamification', label: 'Social Gamification', desc: 'Community leaderboards & challenges', Icon: Trophy, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/collaboration-hub', label: 'Collaboration Hub', desc: 'Work together on projects', Icon: Layers, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/community-forum', label: 'Forum', desc: 'Community discussions', Icon: MessageSquare, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/author-qa', label: 'Author Q&A', desc: 'Live Q&A sessions & AMAs', Icon: HelpCircle, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
  { href: '/book-clubs', label: 'Book Clubs', desc: 'Community reading groups', Icon: Users, cls: 'from-sky-50 to-sky-100 border-sky-200', icls: 'bg-sky-500', tc: 'text-sky-900', sc: 'text-sky-700' },
  { href: '/co-reading', label: 'Co-Reading', desc: 'Read together with live chat', Icon: BookOpen, cls: 'from-violet-50 to-violet-100 border-violet-200', icls: 'bg-violet-500', tc: 'text-violet-900', sc: 'text-violet-700' },
];

export const PLATFORM_ACCOUNT: PlatformNavItem[] = [
  { href: '/profile', label: 'Profile', desc: 'Account settings & public page', Icon: User, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/theme-settings', label: 'Theme Settings', desc: 'Personalise your colour scheme', Icon: Palette, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/language-settings', label: 'Language & Region', desc: 'Display language preferences', Icon: Globe, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/author-notification-settings', label: 'Notifications', desc: 'Customise your alerts', Icon: Bell, cls: 'from-orange-50 to-orange-100 border-orange-200', icls: 'bg-orange-500', tc: 'text-orange-900', sc: 'text-orange-700' },
  { href: '/referral-dashboard', label: 'Referral Dashboard', desc: 'Referrals, rewards & Founders points', Icon: Gift, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/data-export-center', label: 'Data Export', desc: 'Export your platform data', Icon: Download, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/onboarding-showcase', label: 'Platform Showcase', desc: 'Interactive tour of all features', Icon: PlayCircle, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/plans', label: 'Subscription Plans', desc: 'Browse & upgrade your plan', Icon: Star, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
];

export const READING_HUB: PlatformNavItem[] = [
  { href: '/books', label: 'Library', desc: 'Your books & reading list', Icon: Library, cls: 'from-blue-50 to-blue-100 border-blue-200', icls: 'bg-blue-500', tc: 'text-blue-900', sc: 'text-blue-700' },
  { href: '/offline-library', label: 'Offline Library', desc: 'Read without internet', Icon: WifiOff, cls: 'from-green-50 to-green-100 border-green-200', icls: 'bg-green-500', tc: 'text-green-900', sc: 'text-green-700' },
  { href: '/mobile-reader', label: 'Mobile Reader', desc: 'PWA optimised reading', Icon: Smartphone, cls: 'from-purple-50 to-purple-100 border-purple-200', icls: 'bg-purple-500', tc: 'text-purple-900', sc: 'text-purple-700' },
  { href: '/reading-timer', label: 'Session Timer', desc: 'Track your reading time', Icon: Clock, cls: 'from-amber-50 to-amber-100 border-amber-200', icls: 'bg-amber-500', tc: 'text-amber-900', sc: 'text-amber-700' },
  { href: '/reader-analytics', label: 'Reader Analytics', desc: 'Detailed reading patterns & habits', Icon: BarChart3, cls: 'from-indigo-50 to-indigo-100 border-indigo-200', icls: 'bg-indigo-500', tc: 'text-indigo-900', sc: 'text-indigo-700' },
  { href: '/reader-author-interaction', label: 'Author Interactions', desc: 'Message & engage with authors', Icon: MessageSquare, cls: 'from-sky-50 to-sky-100 border-sky-200', icls: 'bg-sky-500', tc: 'text-sky-900', sc: 'text-sky-700' },
  { href: '/learning-center', label: 'Learning Center', desc: 'AI reading practice & vocabulary', Icon: GraduationCap, cls: 'from-teal-50 to-teal-100 border-teal-200', icls: 'bg-teal-500', tc: 'text-teal-900', sc: 'text-teal-700' },
  { href: '/reader-motivation', label: 'Reader Motivation', desc: 'Engagement & motivation tools', Icon: Lightbulb, cls: 'from-rose-50 to-rose-100 border-rose-200', icls: 'bg-rose-500', tc: 'text-rose-900', sc: 'text-rose-700' },
];
