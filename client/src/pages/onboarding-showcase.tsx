import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Play, 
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
  Home
} from "lucide-react";
import { Link } from "wouter";

const featureHighlights = [
  {
    icon: Tag,
    title: "AI Tag Intelligence System",
    description: "Smart content tagging with AI suggestions, recommendations, and auto-organization",
    tier: "Author+",
    badge: "JUST LAUNCHED",
    color: "emerald"
  },
  {
    icon: Activity,
    title: "Real-Time Analytics Engine",
    description: "Live WebSocket-powered dashboards with instant updates across all user types",
    tier: "All Tiers",
    badge: "LIVE",
    color: "blue"
  },
  {
    icon: BarChart3,
    title: "Custom Reporting Dashboard",
    description: "Visual report builder with drag-and-drop widgets and collaborative analytics",
    tier: "Publisher",
    badge: "NEW",
    color: "purple"
  },
  {
    icon: Database,
    title: "Predictive Analytics Module",
    description: "AI-powered sales forecasting, reader behavior analysis, and market insights",
    tier: "Publisher",
    badge: "AI-Powered",
    color: "indigo"
  },
  {
    icon: Smartphone,
    title: "Mobile PWA Experience",
    description: "Offline reading with Progressive Web App features and touch optimization",
    tier: "All Tiers",
    badge: "LIVE",
    color: "blue"
  },
  {
    icon: MessageSquare,
    title: "Real-Time Collaboration",
    description: "Live editing, messaging, and collaborative features across all content types",
    tier: "Author+",
    badge: "ACTIVE",
    color: "emerald"
  }
];

const subscriptionTiers = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "/month",
    description: "Perfect for getting started",
    features: ["Basic book reading", "Community access", "Quote collections", "Mobile app access"],
    userType: "Casual readers and explorers"
  },
  {
    id: "reader", 
    name: "Reader",
    price: "$4.99",
    period: "/month",
    description: "Enhanced reading experience",
    features: ["Unlimited books", "Reading analytics", "Book clubs", "Offline reading", "AI recommendations"],
    userType: "Dedicated book enthusiasts",
    popular: true
  },
  {
    id: "author",
    name: "Author",
    price: "$12.99", 
    period: "/month",
    description: "Complete writing toolkit",
    features: ["AI writing assistant", "Book creation", "Photo stories", "Real-time collaboration", "Author analytics"],
    userType: "Writers and content creators"
  },
  {
    id: "self-publisher",
    name: "Self-Publisher",
    price: "$24.99",
    period: "/month", 
    description: "Publishing & monetization",
    features: ["Publishing marketplace", "Revenue analytics", "Data export", "Marketing tools", "Sales tracking"],
    userType: "Independent publishers"
  },
  {
    id: "publisher",
    name: "Publisher",
    price: "$49.99",
    period: "/month",
    description: "Complete enterprise solution", 
    features: ["Custom dashboards", "Predictive analytics", "White-label solutions", "Multi-author management", "API access"],
    userType: "Publishing organizations",
    enterprise: true
  }
];

const onboardingSteps = [
  {
    step: 1,
    title: "Welcome & Platform Overview",
    description: "Introduction to BookBridge's 100% complete ecosystem with enterprise capabilities",
    highlights: ["Platform completion status", "Core feature showcase", "Role-based personalization"]
  },
  {
    step: 2,
    title: "Subscription Tier Selection", 
    description: "Choose the perfect plan based on your needs and goals",
    highlights: ["5-tier pricing structure", "Feature comparison", "Upgrade recommendations"]
  },
  {
    step: 3,
    title: "Feature Exploration",
    description: "Deep dive into your personalized feature toolkit",
    highlights: ["Role-specific features", "Enterprise capabilities", "Platform roadmap"]
  },
  {
    step: 4,
    title: "Account Configuration",
    description: "Complete setup with personalized dashboard access",
    highlights: ["Role assignment", "Dashboard customization", "Feature activation"]
  }
];

export default function OnboardingShowcase() {
  const [activeDemo, setActiveDemo] = useState<string | null>(null);

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 relative">
      {/* Glassmorphic Background Layer */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-sm pointer-events-none" />
      
      <div className="container mx-auto px-4 py-12 relative z-10">
        {/* Header */}
        <div className="text-center mb-8 sm:mb-16 px-4">
          <div className="flex items-center justify-between mb-4 sm:mb-6">
            <Link href="/">
              <Button variant="outline" className="glass-card bg-white/10 border-white/20 text-white hover:bg-white/20 backdrop-blur-sm">
                <Home className="h-4 w-4 mr-2" />
                Home
              </Button>
            </Link>
            <div className="glass-card w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-br from-blue-600/90 to-purple-600/90 rounded-full flex items-center justify-center backdrop-blur-md shadow-lg border border-white/20">
              <Sparkles className="h-6 w-6 sm:h-8 sm:w-8 text-white" />
            </div>
            <div className="w-[100px]"></div> {/* Spacer for balance */}
          </div>
          <h1 className="text-3xl sm:text-4xl lg:text-5xl font-bold mb-4 leading-tight text-white">
            BookBridge <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Onboarding Experience</span>
          </h1>
          <p className="text-base sm:text-lg lg:text-xl text-white/80 max-w-3xl mx-auto mb-6 sm:mb-8 px-2">
            Experience our comprehensive onboarding system that showcases our 100% complete platform 
            with enterprise-grade features across all subscription tiers.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-2 sm:gap-4">
            <Badge className="glass-card bg-green-500/90 text-white text-sm sm:text-lg px-4 sm:px-6 py-1 sm:py-2 backdrop-blur-md border border-green-400/30 shadow-lg">
              🚀 Platform 100% Complete
            </Badge>
            <Badge variant="outline" className="glass-card text-sm sm:text-lg px-4 sm:px-6 py-1 sm:py-2 bg-white/20 backdrop-blur-md border-white/30 shadow-lg">
              Enterprise Ready
            </Badge>
          </div>
        </div>

        <Tabs defaultValue="overview" className="max-w-7xl mx-auto">
          <TabsList className="glass-card grid w-full grid-cols-2 sm:grid-cols-4 h-auto p-1 bg-white/10 backdrop-blur-sm border border-white/20">
            <TabsTrigger value="overview" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-white/20 transition-all duration-200">
              <span className="hidden sm:inline">Platform Overview</span>
              <span className="sm:hidden">Overview</span>
            </TabsTrigger>
            <TabsTrigger value="features" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-white/20 transition-all duration-200">
              <span className="hidden sm:inline">Key Features</span>
              <span className="sm:hidden">Features</span>
            </TabsTrigger>
            <TabsTrigger value="pricing" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-white/20 transition-all duration-200">
              <span className="hidden sm:inline">Subscription Tiers</span>
              <span className="sm:hidden">Pricing</span>
            </TabsTrigger>
            <TabsTrigger value="process" className="text-xs sm:text-sm px-2 sm:px-4 py-2 sm:py-3 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-white/20 transition-all duration-200">
              <span className="hidden sm:inline">Onboarding Flow</span>
              <span className="sm:hidden">Flow</span>
            </TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="mt-6 sm:mt-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 sm:mb-12">
              <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                <CardHeader className="pb-3 sm:pb-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Users className="h-5 w-5 sm:h-6 sm:w-6 text-blue-400" />
                    <CardTitle className="text-base sm:text-lg text-white">Multi-Role Support</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-white/80 mb-3 sm:mb-4 text-sm sm:text-base">
                    Personalized experiences for Readers, Authors, and Publishers with role-specific features and workflows.
                  </p>
                  <ul className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 flex-shrink-0" />
                      <span className="text-white/90">Reader-focused discovery tools</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 flex-shrink-0" />
                      <span className="text-white/90">Author creation suite</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 flex-shrink-0" />
                      <span className="text-white/90">Publisher management tools</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                <CardHeader className="pb-3 sm:pb-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Shield className="h-5 w-5 sm:h-6 sm:w-6 text-purple-400" />
                    <CardTitle className="text-base sm:text-lg text-white">Enterprise Grade</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-white/80 mb-3 sm:mb-4 text-sm sm:text-base">
                    Production-ready platform with advanced analytics, custom reporting, and AI-powered insights.
                  </p>
                  <ul className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 flex-shrink-0" />
                      <span className="text-white/90">Custom dashboard builder</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 flex-shrink-0" />
                      <span className="text-white/90">Predictive analytics AI</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 flex-shrink-0" />
                      <span className="text-white/90">White-label solutions</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>

              <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg sm:col-span-2 lg:col-span-1">
                <CardHeader className="pb-3 sm:pb-4">
                  <div className="flex items-center gap-2 sm:gap-3">
                    <Rocket className="h-5 w-5 sm:h-6 sm:w-6 text-green-400" />
                    <CardTitle className="text-base sm:text-lg text-white">100% Complete</CardTitle>
                  </div>
                </CardHeader>
                <CardContent className="pt-0">
                  <p className="text-white/80 mb-3 sm:mb-4 text-sm sm:text-base">
                    All features are fully implemented and production-ready. No placeholders or coming soon features.
                  </p>
                  <ul className="space-y-1 sm:space-y-2 text-xs sm:text-sm">
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 flex-shrink-0" />
                      <span className="text-white/90">Real-time collaboration</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 flex-shrink-0" />
                      <span className="text-white/90">Advanced analytics</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-400 flex-shrink-0" />
                      <span className="text-white/90">Mobile PWA ready</span>
                    </li>
                  </ul>
                </CardContent>
              </Card>
            </div>

            <div className="text-center">
              <Link href="/demo-onboarding">
                <Button size="lg" className="px-8 bg-blue-600 hover:bg-blue-700 text-white border-white/20">
                  <Play className="mr-2 h-5 w-5" />
                  Experience the Onboarding
                </Button>
              </Link>
              <p className="text-sm text-white/70 mt-4">
                Try the full onboarding experience without creating an account
              </p>
            </div>
          </TabsContent>

          <TabsContent value="tagging" className="mt-8">
            <div className="space-y-8">
              <div className="text-center">
                <Badge className="mb-4 bg-emerald-100 text-emerald-800 hover:bg-emerald-200">
                  Just Launched - June 2025
                </Badge>
                <h2 className="text-3xl font-bold mb-4">AI Tag Intelligence System</h2>
                <p className="text-lg text-gray-600 dark:text-gray-300 max-w-2xl mx-auto">
                  Revolutionary AI-powered content tagging with tier-based access controls and comprehensive testing infrastructure.
                </p>
              </div>

              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                <Card className="border-emerald-200 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-emerald-100 rounded-lg flex items-center justify-center">
                        <Brain className="h-5 w-5 text-emerald-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">AI Suggestions</CardTitle>
                        <p className="text-sm text-gray-600">Author Tier+</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="w-fit">Claude 4.0 Powered</Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">Intelligent tag suggestions using advanced AI analysis of your content patterns and themes.</p>
                    <div className="mt-4 text-sm text-gray-600">
                      <p><strong>Access:</strong> Platform Settings → Test Zone → Tag Intelligence</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-blue-200 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                        <Activity className="h-5 w-5 text-blue-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Personal Recommendations</CardTitle>
                        <p className="text-sm text-gray-600">Reader Tier+</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="w-fit">Personalized</Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">Customized tag recommendations based on your reading patterns and content preferences.</p>
                    <div className="mt-4 text-sm text-gray-600">
                      <p><strong>Access:</strong> Platform Settings → Test Zone → Tag Intelligence</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-purple-200 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-purple-100 rounded-lg flex items-center justify-center">
                        <BarChart3 className="h-5 w-5 text-purple-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Content Analysis</CardTitle>
                        <p className="text-sm text-gray-600">Self-Publisher Tier+</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="w-fit">Deep Analysis</Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">Comprehensive content analysis with semantic similarity detection and trending insights.</p>
                    <div className="mt-4 text-sm text-gray-600">
                      <p><strong>Access:</strong> Platform Settings → Test Zone → Tag Intelligence</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-orange-200 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-orange-100 rounded-lg flex items-center justify-center">
                        <Tag className="h-5 w-5 text-orange-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Auto-Tagging</CardTitle>
                        <p className="text-sm text-gray-600">Self-Publisher Tier+</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="w-fit">Automated</Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">Automatic tag application with configurable confidence thresholds (0.5-0.95).</p>
                    <div className="mt-4 text-sm text-gray-600">
                      <p><strong>Access:</strong> Platform Settings → Test Zone → Tag Intelligence</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-indigo-200 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-indigo-100 rounded-lg flex items-center justify-center">
                        <Database className="h-5 w-5 text-indigo-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Tag Clustering</CardTitle>
                        <p className="text-sm text-gray-600">Publisher Tier+</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="w-fit">Organization</Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">Smart tag organization into thematic clusters for optimal content discovery.</p>
                    <div className="mt-4 text-sm text-gray-600">
                      <p><strong>Access:</strong> Platform Settings → Test Zone → Tag Intelligence</p>
                    </div>
                  </CardContent>
                </Card>

                <Card className="border-gray-200 hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-gray-100 rounded-lg flex items-center justify-center">
                        <MessageSquare className="h-5 w-5 text-gray-600" />
                      </div>
                      <div>
                        <CardTitle className="text-lg">Testing Interface</CardTitle>
                        <p className="text-sm text-gray-600">Platform Owner</p>
                      </div>
                    </div>
                    <Badge variant="outline" className="w-fit">18 Tests</Badge>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700">Comprehensive testing zone with 18 total tag tests including all new AI features.</p>
                    <div className="mt-4 text-sm text-gray-600">
                      <p><strong>Access:</strong> Platform Settings → Test Zone → Tag Testing</p>
                    </div>
                  </CardContent>
                </Card>
              </div>

              <div className="bg-gradient-to-r from-emerald-50 to-blue-50 rounded-xl p-6 border border-emerald-200">
                <h3 className="text-xl font-semibold mb-4 text-center">How to Access Tag Intelligence Features</h3>
                <div className="grid md:grid-cols-2 gap-6">
                  <div className="space-y-3">
                    <h4 className="font-medium text-emerald-700">For Platform Owners</h4>
                    <ol className="text-sm space-y-1 list-decimal list-inside">
                      <li>Navigate to Platform Settings from Account menu</li>
                      <li>Select "Test Zone" tab</li>
                      <li>Choose "Tag Intelligence" section</li>
                      <li>Test all 5 AI-powered endpoints</li>
                    </ol>
                  </div>
                  <div className="space-y-3">
                    <h4 className="font-medium text-blue-700">For Subscribers</h4>
                    <ol className="text-sm space-y-1 list-decimal list-inside">
                      <li>Features available based on subscription tier</li>
                      <li>Reader Tier+: Personal recommendations</li>
                      <li>Author Tier+: AI suggestions + recommendations</li>
                      <li>Self-Publisher Tier+: Content analysis + auto-tagging</li>
                      <li>Publisher Tier+: Tag clustering + all features</li>
                    </ol>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="features" className="mt-8">
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {featureHighlights.map((feature, index) => {
                const Icon = feature.icon;
                return (
                  <Card key={index} className="hover:shadow-lg transition-shadow">
                    <CardHeader>
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-10 h-10 bg-${feature.color}-100 rounded-lg flex items-center justify-center`}>
                            <Icon className={`h-5 w-5 text-${feature.color}-600`} />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{feature.title}</CardTitle>
                            <p className="text-sm text-gray-600">{feature.tier}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {feature.badge}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-gray-700">{feature.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </TabsContent>

          <TabsContent value="pricing" className="mt-6 sm:mt-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5 gap-4 sm:gap-6">
              {subscriptionTiers.map((tier) => (
                <Card 
                  key={tier.id} 
                  className={`transition-all duration-200 hover:shadow-lg ${
                    tier.popular ? 'ring-2 ring-blue-500 shadow-lg' : ''
                  } ${tier.enterprise ? 'ring-2 ring-purple-500 shadow-lg' : ''}`}
                >
                  <CardHeader className="text-center pb-3 sm:pb-4 px-3 sm:px-4">
                    {tier.popular && (
                      <Badge className="mb-2 bg-blue-500 text-white text-xs">Most Popular</Badge>
                    )}
                    {tier.enterprise && (
                      <Badge className="mb-2 bg-purple-500 text-white text-xs">Enterprise</Badge>
                    )}
                    <CardTitle className="text-base sm:text-lg">{tier.name}</CardTitle>
                    <div className="text-xl sm:text-2xl font-bold">
                      {tier.price}
                      <span className="text-xs sm:text-sm font-normal text-gray-600">{tier.period}</span>
                    </div>
                    <p className="text-xs sm:text-sm text-gray-600">{tier.description}</p>
                    <p className="text-xs text-gray-500 italic">{tier.userType}</p>
                  </CardHeader>
                  <CardContent className="px-3 sm:px-4">
                    <div className="space-y-1 sm:space-y-2">
                      {tier.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 flex-shrink-0" />
                          <span className="text-xs sm:text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="mt-8 sm:mt-12 text-center">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-4 sm:p-8">
                <h3 className="text-xl sm:text-2xl font-bold mb-3 sm:mb-4">Founding Member Benefits</h3>
                <p className="text-gray-700 mb-4 sm:mb-6 text-sm sm:text-base">
                  Our founding members receive lifetime access to all platform features regardless of subscription tier.
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 sm:gap-4 max-w-3xl mx-auto">
                  <div className="bg-white p-3 sm:p-4 rounded-lg shadow">
                    <Crown className="h-6 w-6 sm:h-8 sm:w-8 text-yellow-600 mx-auto mb-2" />
                    <h4 className="font-semibold text-sm sm:text-base">Lifetime Access</h4>
                    <p className="text-xs sm:text-sm text-gray-600">All features unlocked forever</p>
                  </div>
                  <div className="bg-white p-3 sm:p-4 rounded-lg shadow">
                    <Star className="h-6 w-6 sm:h-8 sm:w-8 text-blue-600 mx-auto mb-2" />
                    <h4 className="font-semibold text-sm sm:text-base">Founding Recognition</h4>
                    <p className="text-xs sm:text-sm text-gray-600">Special status and badges</p>
                  </div>
                  <div className="bg-white p-3 sm:p-4 rounded-lg shadow">
                    <Target className="h-6 w-6 sm:h-8 sm:w-8 text-green-600 mx-auto mb-2" />
                    <h4 className="font-semibold text-sm sm:text-base">Priority Support</h4>
                    <p className="text-xs sm:text-sm text-gray-600">Dedicated assistance</p>
                  </div>
                </div>
              </div>
            </div>
          </TabsContent>

          <TabsContent value="process" className="mt-6 sm:mt-8">
            <div className="space-y-4 sm:space-y-8">
              {onboardingSteps.map((step, index) => (
                <Card key={index} className="border-l-4 border-blue-500">
                  <CardHeader className="pb-3 sm:pb-4">
                    <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 sm:gap-4">
                      <div className="w-10 h-10 sm:w-12 sm:h-12 bg-blue-500 rounded-full flex items-center justify-center flex-shrink-0">
                        <span className="text-white font-bold text-base sm:text-lg">{step.step}</span>
                      </div>
                      <div className="flex-1">
                        <CardTitle className="text-lg sm:text-xl">{step.title}</CardTitle>
                        <p className="text-gray-600 text-sm sm:text-base mt-1">{step.description}</p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="sm:ml-16">
                      <h4 className="font-semibold mb-2 text-sm sm:text-base">Key Elements:</h4>
                      <ul className="space-y-1">
                        {step.highlights.map((highlight, idx) => (
                          <li key={idx} className="flex items-center gap-2">
                            <Check className="h-3 w-3 sm:h-4 sm:w-4 text-green-500 flex-shrink-0" />
                            <span className="text-xs sm:text-sm">{highlight}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="mt-12 text-center">
              <div className="bg-gradient-to-r from-green-50 to-blue-50 rounded-lg p-8">
                <h3 className="text-2xl font-bold mb-4 flex items-center justify-center gap-2">
                  <Rocket className="h-6 w-6 text-blue-600" />
                  Ready to Experience BookBridge?
                </h3>
                <p className="text-gray-700 mb-6">
                  Join thousands of readers, authors, and publishers who are already using our complete platform.
                </p>
                <div className="flex gap-4 justify-center">
                  <Link href="/">
                    <Button size="lg" className="px-8">
                      Start Your Journey
                      <ArrowRight className="ml-2 h-4 w-4" />
                    </Button>
                  </Link>
                  <Link href="/">
                    <Button variant="outline" size="lg" className="px-8">
                      Explore Platform
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}