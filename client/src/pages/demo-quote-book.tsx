import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Separator } from "@/components/ui/separator";
import { 
  Quote, 
  Users, 
  MessageCircle, 
  Heart, 
  Share2, 
  Download,
  Sparkles,
  TrendingUp,
  User,
  Clock,
  BookOpen,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";

const mockQuotes = [
  {
    id: 1,
    quoteText: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
    source: "Stanford Commencement Address",
    theme: "inspiration",
    contributor: { name: "Sarah Chen", avatar: "/api/placeholder/32/32" },
    createdAt: "2024-01-15T10:30:00Z",
    reactions: [
      { type: "heart", user: "Alex Rodriguez" },
      { type: "heart", user: "Maria Silva" },
      { type: "star", user: "David Kim" }
    ],
    comments: [
      { user: "Alex Rodriguez", text: "This quote changed my perspective on career choices!" },
      { user: "Maria Silva", text: "Perfect for our team motivation board" }
    ]
  },
  {
    id: 2,
    quoteText: "In the middle of difficulty lies opportunity.",
    author: "Albert Einstein",
    source: "Personal Letters",
    theme: "wisdom",
    contributor: { name: "Dr. Michael Thompson", avatar: "/api/placeholder/32/32" },
    createdAt: "2024-01-14T15:45:00Z",
    reactions: [
      { type: "heart", user: "Sarah Chen" },
      { type: "star", user: "Jennifer Walsh" }
    ],
    comments: [
      { user: "Jennifer Walsh", text: "Reminds me of our startup journey - so relevant!" }
    ]
  },
  {
    id: 3,
    quoteText: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt",
    source: "My Day Column",
    theme: "dreams",
    contributor: { name: "Emma Johnson", avatar: "/api/placeholder/32/32" },
    createdAt: "2024-01-13T09:20:00Z",
    reactions: [
      { type: "heart", user: "Michael Thompson" },
      { type: "heart", user: "Sarah Chen" },
      { type: "star", user: "Alex Rodriguez" }
    ],
    comments: []
  }
];

const mockCollaborators = [
  { name: "Sarah Chen", role: "Owner", avatar: "/api/placeholder/32/32", quotesCount: 5 },
  { name: "Dr. Michael Thompson", role: "Editor", avatar: "/api/placeholder/32/32", quotesCount: 3 },
  { name: "Emma Johnson", role: "Contributor", avatar: "/api/placeholder/32/32", quotesCount: 2 },
  { name: "Alex Rodriguez", role: "Contributor", avatar: "/api/placeholder/32/32", quotesCount: 1 }
];

const mockInsights = {
  totalQuotes: 11,
  totalCollaborators: 4,
  mostPopularTheme: "Inspiration",
  engagementRate: "87%",
  weeklyInsight: "Your collection shows a strong focus on personal growth and motivation. Consider adding quotes about teamwork to balance perspectives."
};

export default function DemoQuoteBook() {
  const [selectedQuote, setSelectedQuote] = useState(mockQuotes[0]);
  const [activeTab, setActiveTab] = useState("quotes");

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric'
    });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 dark:from-gray-900 dark:to-gray-800">
      {/* Header */}
      <div className="bg-white/80 dark:bg-gray-900/80 backdrop-blur-sm border-b border-amber-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="container mx-auto px-3 sm:px-4 py-3 sm:py-4">
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2 sm:gap-4 min-w-0 flex-1">
              <Link href="/">
                <Button variant="ghost" size="sm" className="px-2 sm:px-3">
                  <ArrowLeft className="w-4 h-4 sm:mr-2" />
                  <span className="hidden sm:inline">Back to Home</span>
                </Button>
              </Link>
              <div className="flex items-center gap-2 min-w-0 flex-1">
                <div className="p-1.5 sm:p-2 bg-gradient-to-r from-amber-400 to-orange-500 rounded-lg flex-shrink-0">
                  <Quote className="w-4 h-4 sm:w-6 sm:h-6 text-white" />
                </div>
                <div className="min-w-0 flex-1">
                  <h1 className="text-base sm:text-xl font-bold truncate">Team Inspiration Collection</h1>
                  <p className="text-xs sm:text-sm text-muted-foreground hidden sm:block">Demo Quote Book</p>
                </div>
              </div>
            </div>
            <Badge className="bg-gradient-to-r from-emerald-400 to-teal-500 text-white animate-pulse text-xs sm:text-sm flex-shrink-0">
              ✨ DEMO
            </Badge>
          </div>
        </div>
      </div>

      <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-8">
        <div className="grid lg:grid-cols-3 gap-4 sm:gap-8">
          {/* Main Content */}
          <div className="lg:col-span-2 space-y-4 sm:space-y-6">
            {/* Navigation Tabs */}
            <div className="flex gap-1 sm:gap-2 bg-white/50 dark:bg-gray-800/50 rounded-lg p-1 backdrop-blur-sm overflow-x-auto">
              <Button
                variant={activeTab === "quotes" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("quotes")}
                className="flex-1 min-w-0 text-xs sm:text-sm px-2 sm:px-3"
              >
                <BookOpen className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">Quotes</span>
                <span className="sm:hidden">({mockQuotes.length})</span>
                <span className="hidden sm:inline"> ({mockQuotes.length})</span>
              </Button>
              <Button
                variant={activeTab === "insights" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("insights")}
                className="flex-1 min-w-0 text-xs sm:text-sm px-2 sm:px-3"
              >
                <TrendingUp className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">AI Insights</span>
                <span className="sm:hidden">AI</span>
              </Button>
              <Button
                variant={activeTab === "collaborators" ? "default" : "ghost"}
                size="sm"
                onClick={() => setActiveTab("collaborators")}
                className="flex-1 min-w-0 text-xs sm:text-sm px-2 sm:px-3"
              >
                <Users className="w-3 h-3 sm:w-4 sm:h-4 sm:mr-2" />
                <span className="hidden sm:inline">Team</span>
                <span className="sm:hidden">({mockCollaborators.length})</span>
                <span className="hidden sm:inline"> ({mockCollaborators.length})</span>
              </Button>
            </div>

            {/* Quotes Tab */}
            {activeTab === "quotes" && (
              <div className="space-y-4">
                {mockQuotes.map((quote) => (
                  <Card 
                    key={quote.id} 
                    className={`transition-all cursor-pointer hover:shadow-lg ${
                      selectedQuote?.id === quote.id ? 'ring-2 ring-amber-400 shadow-lg' : ''
                    }`}
                    onClick={() => setSelectedQuote(quote)}
                  >
                    <CardHeader className="pb-2 sm:pb-3">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2 sm:gap-3 min-w-0 flex-1">
                          <Avatar className="h-6 w-6 sm:h-8 sm:w-8 flex-shrink-0">
                            <AvatarImage src={quote.contributor.avatar} />
                            <AvatarFallback>{quote.contributor.name[0]}</AvatarFallback>
                          </Avatar>
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-medium truncate">{quote.contributor.name}</p>
                            <p className="text-xs text-muted-foreground">{formatDate(quote.createdAt)}</p>
                          </div>
                        </div>
                        <Badge variant="secondary" className="capitalize text-xs flex-shrink-0">
                          {quote.theme}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent className="pt-0">
                      <blockquote className="text-base sm:text-lg font-medium italic text-gray-800 dark:text-gray-200 mb-2 sm:mb-3 leading-relaxed">
                        "{quote.quoteText}"
                      </blockquote>
                      <p className="text-xs sm:text-sm text-gray-600 dark:text-gray-400 mb-3">
                        — {quote.author} {quote.source && `(${quote.source})`}
                      </p>
                      
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 sm:gap-4">
                          <div className="flex items-center gap-1">
                            <Button variant="ghost" size="sm" className="h-7 sm:h-8 px-1 sm:px-2 text-xs">
                              <Heart className="w-3 h-3 sm:w-4 sm:h-4 mr-0.5 sm:mr-1" />
                              {quote.reactions.length}
                            </Button>
                            <Button variant="ghost" size="sm" className="h-7 sm:h-8 px-1 sm:px-2 text-xs">
                              <MessageCircle className="w-3 h-3 sm:w-4 sm:h-4 mr-0.5 sm:mr-1" />
                              {quote.comments.length}
                            </Button>
                          </div>
                        </div>
                        <Button variant="ghost" size="sm" className="h-7 sm:h-8 px-1 sm:px-2">
                          <Share2 className="w-3 h-3 sm:w-4 sm:h-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            {/* AI Insights Tab */}
            {activeTab === "insights" && (
              <div className="space-y-4 sm:space-y-6">
                <Card>
                  <CardHeader className="pb-3 sm:pb-4">
                    <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
                      <Sparkles className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500" />
                      Weekly AI Insight
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-sm sm:text-base text-gray-700 dark:text-gray-300 leading-relaxed">
                      {mockInsights.weeklyInsight}
                    </p>
                  </CardContent>
                </Card>

                <div className="grid sm:grid-cols-2 gap-3 sm:gap-4">
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-amber-600">{mockInsights.totalQuotes}</div>
                        <p className="text-sm text-muted-foreground">Total Quotes</p>
                      </div>
                    </CardContent>
                  </Card>
                  <Card>
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="text-3xl font-bold text-teal-600">{mockInsights.engagementRate}</div>
                        <p className="text-sm text-muted-foreground">Engagement Rate</p>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card>
                  <CardHeader>
                    <CardTitle>Theme Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <span>Inspiration</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="w-3/4 h-full bg-amber-500"></div>
                          </div>
                          <span className="text-sm text-muted-foreground">45%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Wisdom</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="w-1/2 h-full bg-teal-500"></div>
                          </div>
                          <span className="text-sm text-muted-foreground">27%</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between">
                        <span>Dreams</span>
                        <div className="flex items-center gap-2">
                          <div className="w-24 h-2 bg-gray-200 rounded-full overflow-hidden">
                            <div className="w-1/4 h-full bg-purple-500"></div>
                          </div>
                          <span className="text-sm text-muted-foreground">18%</span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {/* Collaborators Tab */}
            {activeTab === "collaborators" && (
              <div className="space-y-4">
                {mockCollaborators.map((collaborator, index) => (
                  <Card key={index}>
                    <CardContent className="pt-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <Avatar>
                            <AvatarImage src={collaborator.avatar} />
                            <AvatarFallback>{collaborator.name[0]}</AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{collaborator.name}</p>
                            <p className="text-sm text-muted-foreground">{collaborator.role}</p>
                          </div>
                        </div>
                        <div className="text-right">
                          <p className="text-sm font-medium">{collaborator.quotesCount} quotes</p>
                          <p className="text-xs text-muted-foreground">contributed</p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-4 sm:space-y-6 lg:sticky lg:top-24">
            {/* Demo Notice */}
            <Card className="border-amber-200 bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20">
              <CardContent className="pt-4 sm:pt-6 text-center">
                <div className="w-10 h-10 sm:w-12 sm:h-12 bg-gradient-to-r from-amber-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-3 sm:mb-4">
                  <Sparkles className="w-5 h-5 sm:w-6 sm:h-6 text-white" />
                </div>
                <h3 className="font-semibold mb-2 text-sm sm:text-base">Interactive Demo</h3>
                <p className="text-xs sm:text-sm text-muted-foreground mb-3 sm:mb-4 leading-relaxed">
                  Experience real-time collaboration features in this live demo environment.
                </p>
                <Button className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-xs sm:text-sm h-8 sm:h-9">
                  Start Creating
                </Button>
              </CardContent>
            </Card>

            {/* Quick Stats */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Collection Stats</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <BookOpen className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Total Quotes</span>
                  </div>
                  <span className="font-medium">{mockInsights.totalQuotes}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Users className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Collaborators</span>
                  </div>
                  <span className="font-medium">{mockInsights.totalCollaborators}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Popular Theme</span>
                  </div>
                  <span className="font-medium">{mockInsights.mostPopularTheme}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-muted-foreground" />
                    <span className="text-sm">Reading Time</span>
                  </div>
                  <span className="font-medium">3 min</span>
                </div>
              </CardContent>
            </Card>

            {/* Demo Features */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Try These Features</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start" disabled>
                  <MessageCircle className="w-4 h-4 mr-2" />
                  Add Comment
                  <Badge variant="secondary" className="ml-auto">Demo</Badge>
                </Button>
                <Button variant="outline" className="w-full justify-start" disabled>
                  <Heart className="w-4 h-4 mr-2" />
                  React to Quote
                  <Badge variant="secondary" className="ml-auto">Demo</Badge>
                </Button>
                <Button variant="outline" className="w-full justify-start" disabled>
                  <Share2 className="w-4 h-4 mr-2" />
                  Share Collection
                  <Badge variant="secondary" className="ml-auto">Demo</Badge>
                </Button>
                <Button variant="outline" className="w-full justify-start" disabled>
                  <Download className="w-4 h-4 mr-2" />
                  Export as PDF
                  <Badge variant="secondary" className="ml-auto">Demo</Badge>
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}