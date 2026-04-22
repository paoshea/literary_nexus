import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/hooks/useAuth";
import {
  Quote,
  Users,
  Bot,
  MessageCircle,
  Search,
  ArrowRight,
  BookOpen,
  Sparkles,
  FileText,
  Timer,
  Mic,
  PartyPopper,
  GraduationCap,
  Map
} from "lucide-react";

const RECENT_RELEASES = [
  {
    title: "AI CV Studio",
    href: "/cv-studio",
    description: "Generate polished LaTeX CVs from a single prompt — review panel, save library, and one-page sacrifice log.",
    icon: FileText,
    shippedOn: "April 2026",
    border: "border-amber-200 dark:border-amber-800",
    bg: "bg-amber-100 dark:bg-amber-900",
    iconColor: "text-amber-600 dark:text-amber-400",
  },
  {
    title: "Writing Sprints",
    href: "/writing-sprints",
    description: "Distraction-free timed writing sessions with live word-count tracking and streak credit.",
    icon: Timer,
    shippedOn: "April 2026",
    border: "border-emerald-200 dark:border-emerald-800",
    bg: "bg-emerald-100 dark:bg-emerald-900",
    iconColor: "text-emerald-600 dark:text-emerald-400",
  },
  {
    title: "Co-Reading Mode",
    href: "/co-reading",
    description: "Create or join shared live reading sessions with chat, participants, and synced book reader.",
    icon: Users,
    shippedOn: "April 2026",
    border: "border-blue-200 dark:border-blue-800",
    bg: "bg-blue-100 dark:bg-blue-900",
    iconColor: "text-blue-600 dark:text-blue-400",
  },
  {
    title: "Author Q&A",
    href: "/author-qa",
    description: "Live Q&A rooms between authors and readers, powered by free Jitsi Meet — no account required.",
    icon: Mic,
    shippedOn: "April 2026",
    border: "border-purple-200 dark:border-purple-800",
    bg: "bg-purple-100 dark:bg-purple-900",
    iconColor: "text-purple-600 dark:text-purple-400",
  },
  {
    title: "Reading Wrapped",
    href: "/reading-wrapped",
    description: "A Spotify-style year-in-review of your reading habits, top genres, and standout moments.",
    icon: PartyPopper,
    shippedOn: "April 2026",
    border: "border-pink-200 dark:border-pink-800",
    bg: "bg-pink-100 dark:bg-pink-900",
    iconColor: "text-pink-600 dark:text-pink-400",
  },
  {
    title: "Learning Center",
    href: "/learning-center",
    description: "AI-powered Reading Practice and Vocabulary Training modules with adaptive difficulty.",
    icon: GraduationCap,
    shippedOn: "April 2026",
    border: "border-indigo-200 dark:border-indigo-800",
    bg: "bg-indigo-100 dark:bg-indigo-900",
    iconColor: "text-indigo-600 dark:text-indigo-400",
  },
] as const;

export default function WhatsNew() {
  const { user } = useAuth();

  return (
    <div className="bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 min-h-screen pt-16 lg:pt-0">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="text-center mb-8 md:mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4 md:mb-6">
            <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
              <Sparkles className="text-white text-xl md:text-2xl" />
            </div>
            <h1 className="text-3xl md:text-4xl font-serif font-bold text-gray-900 dark:text-gray-100">
              What's New
            </h1>
          </div>
          <p className="text-lg md:text-xl text-gray-600 dark:text-gray-300 mb-6 md:mb-8 max-w-2xl mx-auto px-4">
            Discover the latest features and enhancements to transform your reading and writing experience
          </p>
        </div>

        {/* Featured Release - Collaborative Quote Book */}
        <div className="mb-8 md:mb-12 bg-gradient-to-r from-amber-100 via-yellow-50 to-orange-100 dark:from-amber-900/30 dark:via-yellow-900/20 dark:to-orange-900/30 rounded-2xl p-6 md:p-8 border border-amber-200 dark:border-amber-800 relative overflow-hidden">
          <div className="absolute top-3 md:top-4 right-3 md:right-4">
            <div className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white text-xs font-bold px-2 md:px-3 py-1 rounded-full shadow-lg animate-pulse">
              ✨ Featuring Now
            </div>
          </div>
          
          <div className="text-center">
            <div className="inline-flex items-center gap-1 md:gap-2 bg-amber-200 dark:bg-amber-800 text-amber-900 dark:text-amber-100 px-3 md:px-4 py-2 rounded-full text-xs md:text-sm font-semibold mb-3 md:mb-4">
              <Quote className="w-3 h-3 md:w-4 md:h-4" />
              New Feature Launch
            </div>
            
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-3 md:mb-4">
              Collaborative Quote Book
            </h2>
            
            <p className="text-sm md:text-lg text-gray-600 dark:text-gray-400 mb-4 md:mb-6 max-w-2xl mx-auto px-2">
              Group your favorite quotes into our interactive book. Perfect for families, teams, or classrooms to collect and reflect on meaningful quotes together.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3 md:gap-4 justify-center items-center mb-4 md:mb-6">
              <Link href="/collaborative-quote-book">
                <Button 
                  size="lg" 
                  className="w-full sm:w-auto bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold px-6 md:px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  onClick={() => {
                    if (typeof window !== 'undefined' && (window as any).gtag) {
                      (window as any).gtag('event', 'quote_book_cta_click', {
                        source: 'whats_new_page',
                        user_type: user ? 'authenticated' : 'guest'
                      });
                    }
                  }}
                >
                  Try It Now
                  <ArrowRight className="w-4 h-4 md:w-5 md:h-5 ml-2" />
                </Button>
              </Link>
              
              {!user && (
                <p className="text-xs md:text-sm text-gray-500 dark:text-gray-400">
                  No signup required to try it out
                </p>
              )}
            </div>
            
            <div className="grid grid-cols-2 md:flex md:flex-wrap justify-center gap-3 md:gap-6 text-xs md:text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center gap-1 md:gap-2">
                <Users className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>Multi-user</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <Bot className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>AI-powered</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <MessageCircle className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>Comment & discuss</span>
              </div>
              <div className="flex items-center gap-1 md:gap-2">
                <Search className="w-3 h-3 md:w-4 md:h-4 text-amber-600 dark:text-amber-400" />
                <span>Smart filtering</span>
              </div>
            </div>
          </div>
        </div>

        {/* Recently Shipped */}
        <div className="mb-8 md:mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-6 text-center">
            Recently Shipped
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {RECENT_RELEASES.map((release) => {
              const Icon = release.icon;
              return (
                <Link key={release.href} href={release.href}>
                  <Card className={`h-full hover:shadow-lg transition-shadow ${release.border} cursor-pointer`}>
                    <CardHeader>
                      <div className="flex items-center gap-3">
                        <div className={`w-8 h-8 ${release.bg} rounded-lg flex items-center justify-center`}>
                          <Icon className={`h-4 w-4 ${release.iconColor}`} />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{release.title}</CardTitle>
                          <p className="text-sm text-gray-500">{release.shippedOn}</p>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <CardDescription className="text-sm">
                        {release.description}
                      </CardDescription>
                    </CardContent>
                  </Card>
                </Link>
              );
            })}
          </div>
        </div>

        {/* What's Next - pointer to live roadmap */}
        <div className="mb-8 md:mb-12 bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 border border-gray-200 dark:border-gray-700">
          <div className="flex items-center gap-3 mb-4">
            <Map className="h-6 w-6 text-indigo-600 dark:text-indigo-400" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              What's Next
            </h2>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            We work in the open. Our active backlog — what's in progress, what's queued, and what just shipped — lives in the platform task registry. Browse the home page Platform Spotlight for the latest launches, or follow our roadmap below.
          </p>
          <ul className="text-sm text-gray-700 dark:text-gray-300 space-y-2 mb-2 list-disc pl-5">
            <li>Real publisher analytics rewrite (Tier 1) — shipped, see your <Link href="/publisher-dashboard" className="text-indigo-600 dark:text-indigo-400 underline">publisher dashboard</Link></li>
            <li>Persistent generation jobs — shipped, polling now survives restarts</li>
            <li>Streak milestone emails — now wired to the writing-streak update path</li>
            <li>Internationalisation (Phase 0) — scoped, kicks off next</li>
          </ul>
        </div>

        {/* Call to Action */}
        <div className="text-center bg-white dark:bg-gray-800 rounded-xl p-6 md:p-8 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-4">
            Ready to Explore?
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            Join thousands of readers and writers transforming their literary experience
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link href="/">
              <Button size="lg" className="w-full sm:w-auto">
                Get Started
                <ArrowRight className="w-4 h-4 ml-2" />
              </Button>
            </Link>
            <Link href="/collaborative-quote-book">
              <Button variant="outline" size="lg" className="w-full sm:w-auto">
                Try Quote Book
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}