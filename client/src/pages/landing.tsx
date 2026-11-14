import { useQuery } from "@tanstack/react-query";
import { 
  BookOpen, 
  Users, 
  MessageCircle, 
  GraduationCap, 
  CheckCircle, 
  ArrowRight, 
  Crown,
  Brain,
  BarChart3,
  Globe,
  Smartphone,
  Shield,
  Play,
  Quote,
  Sparkles,
  Building2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AccessibilityEnhancer } from "@/components/accessibility-enhancer";
import { InteractiveButton, HoverCard } from "@/components/micro-interactions";
import { CompactThemeToggle } from "@/components/playful-theme-toggle";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Link } from "wouter";

export default function Landing() {
  const { data: stats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/founding-members/stats"],
    retry: false,
  });

  const audiences = [
    {
      id: "readers",
      title: "Readers",
      icon: BookOpen,
      subtitle: "Transform every book into an interactive experience",
      description: "Connect directly with authors, join vibrant book clubs, and get AI-powered insights from every book you read.",
      features: [
        "Direct author messaging and live Q&A sessions",
        "AI assistant trained on book content",
        "Community discussions and book clubs", 
        "Reading progress tracking and analytics",
        "Offline mobile reading with PWA",
        "Personalized recommendations"
      ],
      cta: "Start Reading Smarter",
      color: "blue"
    },
    {
      id: "authors",
      title: "Authors", 
      icon: GraduationCap,
      subtitle: "Build deeper connections with your readers",
      description: "Engage with your audience, track your book's impact, and create collaborative content with advanced AI writing tools.",
      features: [
        "AI-powered writing assistant and content generation",
        "Real-time reader engagement analytics",
        "Collaborative quote books and photo stories",
        "Direct reader communication channels",
        "Writing progress tracking and goals",
        "Community building tools"
      ],
      cta: "Enhance Your Writing",
      color: "emerald"
    },
    {
      id: "self-publishers",
      title: "Self-Publishing Authors",
      icon: Building2,
      subtitle: "Complete publishing solution with marketplace access",
      description: "Access our self-publishing marketplace, advanced analytics, and revenue optimization tools to maximize your book's success.",
      features: [
        "Self-publishing marketplace with global distribution",
        "Advanced revenue analytics and forecasting",
        "Author management and collaboration tools",
        "Marketing automation and reader acquisition",
        "Custom book landing pages and promotion",
        "Data export and business intelligence"
      ],
      cta: "Launch Your Book",
      color: "purple"
    },
    {
      id: "publishers",
      title: "Publishers",
      icon: Globe,
      subtitle: "Enterprise-grade analytics and author management",
      description: "Leverage our most advanced features including predictive analytics, custom dashboards, and white-label solutions.",
      features: [
        "Custom reporting dashboards and data visualization",
        "AI-powered predictive analytics and market insights",
        "Multi-author platform management",
        "White-label solutions and API access",
        "Enterprise security and compliance",
        "Dedicated support and onboarding"
      ],
      cta: "Get Enterprise Demo",
      color: "amber"
    }
  ];

  return (
    <div className="min-h-screen glass-bg">
      {/* Header */}
      <header className="glass-nav sticky top-0 z-50 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            {/* Logo */}
            <div className="flex items-center space-x-3">
              <div className="w-12 h-12 glass-card bg-gradient-to-br from-blue-600 via-indigo-600 to-purple-600 rounded-2xl flex items-center justify-center shadow-lg glass-hover-effect">
                <BookOpen className="text-white text-xl drop-shadow-md" />
              </div>
              <span className="font-serif text-2xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">BookBridge</span>
            </div>
            
            {/* Navigation */}
            <nav className="hidden md:flex items-center space-x-8">
              <a href="#features" className="glass-button text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-200 px-4 py-2 rounded-lg transition-all duration-300 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 border border-gray-200 dark:border-white/20 font-medium backdrop-blur-sm">
                Features
              </a>
              <a href="#pricing" className="glass-button text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-200 px-4 py-2 rounded-lg transition-all duration-300 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 border border-gray-200 dark:border-white/20 font-medium backdrop-blur-sm">
                Pricing
              </a>
              <a href="/onboarding-showcase" className="glass-button text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-200 px-4 py-2 rounded-lg transition-all duration-300 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 border border-gray-200 dark:border-white/20 font-medium backdrop-blur-sm">
                Demo
              </a>
              <a href="/api-docs" className="glass-button text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-200 px-4 py-2 rounded-lg transition-all duration-300 bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 border border-gray-200 dark:border-white/20 font-medium backdrop-blur-sm">
                API
              </a>
            </nav>
            
            {/* CTA Buttons */}
            <div className="flex items-center space-x-2 sm:space-x-4">
              <Button variant="outline" asChild className="glass-button text-sm px-4 py-2 text-gray-900 dark:text-white hover:text-blue-600 dark:hover:text-blue-200 border-gray-300 dark:border-white/30 hover:border-blue-600 dark:hover:border-white/50 backdrop-blur-sm bg-white/90 dark:bg-white/10 hover:bg-white dark:hover:bg-white/20 font-medium">
                <a href="/auth/login">Sign In</a>
              </Button>
              <Button asChild className="glass-button text-sm px-4 py-2 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 font-medium shadow-lg">
                <a href="/auth/register">Sign Up</a>
              </Button>
            </div>
          </div>
        </div>
      </header>

      <AccessibilityEnhancer />
      
      {/* Hero Section */}
      <section className="py-20 px-4 sm:px-6 lg:px-8 relative overflow-hidden gradient-bg-literary">
        <div className="absolute inset-0 glass-bg opacity-60"></div>
        <div className="max-w-7xl mx-auto relative z-10">
          <div className="text-center space-y-8">
            {/* Theme Toggle */}
            <div className="flex justify-end mb-4">
              <CompactThemeToggle />
            </div>
            {/* Founding Member Badge */}
            <div className="flex justify-center">
              {(stats && typeof stats === 'object' && 'remaining' in stats) ? (
                <Badge className="glass-card bg-gradient-to-r from-amber-500/20 to-orange-500/20 border border-amber-300/30 text-amber-700 dark:text-amber-300 px-6 py-3 text-sm font-medium backdrop-blur-md shadow-lg">
                  <Crown className="w-4 h-4 mr-2" />
                  {statsLoading ? "Loading..." : `${(stats as any).remaining || 0} founding spots left`}
                </Badge>
              ) : null}
            </div>
            
            <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl font-serif font-bold text-gray-900 dark:text-gray-100 leading-tight">
              Transform Books into 
              <span className="text-primary"> Living Knowledge</span>
            </h1>
            
            <p className="text-xl sm:text-2xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-4xl mx-auto">
              The complete book ecosystem connecting readers, authors, and publishers with AI-powered features, 
              real-time collaboration, and enterprise analytics.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <InteractiveButton 
                size="large"
                className="glass-button text-lg px-8 py-4 bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg font-semibold drop-shadow-sm micro-lift"
              >
                <a href="/" className="text-white font-semibold drop-shadow-sm flex items-center">
                  Start Your Free Trial
                  <ArrowRight className="ml-2 w-5 h-5" />
                </a>
              </InteractiveButton>
              <InteractiveButton 
                variant="outline" 
                size="large"
                className="glass-button text-lg px-8 py-4 border-gray-300 dark:border-gray-300/50 hover:border-blue-600 hover:text-blue-600 dark:hover:text-blue-600 backdrop-blur-md shadow-lg font-semibold bg-white/90 dark:bg-white/20 text-gray-900 dark:text-white interactive-button"
              >
                <a href="/onboarding-showcase" className="font-semibold flex items-center">
                  Explore Demo First
                  <Play className="ml-2 w-5 h-5" />
                </a>
              </InteractiveButton>
            </div>

            {/* Quick Stats */}
            <div className="flex flex-wrap justify-center gap-8 text-sm text-gray-600 dark:text-gray-400">
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>100% Platform Complete</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Enterprise Analytics</span>
              </div>
              <div className="flex items-center space-x-2">
                <CheckCircle className="w-4 h-4 text-green-500" />
                <span>Live document editing — Coming soon</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Audience-Specific Sections */}
      <section id="audiences" className="py-20 glass-bg relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-serif font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
              Built for Every Book Lover
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Whether you're a reader seeking deeper engagement, an author building community, 
              or a publisher optimizing performance - we have the perfect solution.
            </p>
          </div>

          <Tabs defaultValue="readers" className="w-full">
            <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 h-auto p-1 bg-white/10 backdrop-blur-sm border border-white/20">
              {audiences.map((audience) => {
                const Icon = audience.icon;
                return (
                  <TabsTrigger 
                    key={audience.id} 
                    value={audience.id}
                    className="flex flex-col items-center gap-2 p-4 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white data-[state=active]:shadow-md hover:bg-white/20 transition-all duration-200"
                  >
                    <Icon className="w-6 h-6" />
                    <span className="text-sm font-medium">{audience.title}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            {audiences.map((audience) => {
              const Icon = audience.icon;
              return (
                <TabsContent key={audience.id} value={audience.id} className="mt-8">
                  <Card className="glass-card border-2 border-gray-200/20 dark:border-gray-700/20 shadow-xl backdrop-blur-md">
                    <CardContent className="p-8">
                      <div className="grid lg:grid-cols-2 gap-12 items-center">
                        <div className="space-y-6">
                          <div className="flex items-center gap-4">
                            <div className={`w-16 h-16 rounded-xl flex items-center justify-center ${
                              audience.color === 'blue' ? 'bg-gradient-to-r from-blue-600 to-blue-700' :
                              audience.color === 'emerald' ? 'bg-gradient-to-r from-emerald-600 to-emerald-700' :
                              audience.color === 'purple' ? 'bg-gradient-to-r from-purple-600 to-purple-700' :
                              audience.color === 'amber' ? 'bg-gradient-to-r from-amber-600 to-amber-700' :
                              'bg-gradient-to-r from-gray-600 to-gray-700'
                            }`}>
                              <Icon className="w-8 h-8 text-white" />
                            </div>
                            <div>
                              <h3 className="text-3xl font-serif font-bold text-white">
                                {audience.title}
                              </h3>
                              <p className="text-lg text-white/80">
                                {audience.subtitle}
                              </p>
                            </div>
                          </div>
                          
                          <p className="text-xl text-white/90 leading-relaxed">
                            {audience.description}
                          </p>
                          
                          <div className="grid gap-3">
                            {audience.features.map((feature, index) => (
                              <div key={index} className="flex items-center gap-3">
                                <CheckCircle className="w-5 h-5 text-green-400 flex-shrink-0" />
                                <span className="text-white/90">{feature}</span>
                              </div>
                            ))}
                          </div>
                          
                          <Button size="lg" className="w-full sm:w-auto" asChild>
                            <a href={`/demo/${audience.id}`}>
                              {audience.cta}
                              <ArrowRight className="ml-2 w-5 h-5" />
                            </a>
                          </Button>
                        </div>
                        
                        <div className="relative">
                          <a href="/onboarding-showcase" className="block">
                            <Card className="aspect-square bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-2 border-dashed border-blue-300 dark:border-blue-600 hover:border-blue-500 dark:hover:border-blue-400 transition-all duration-300 cursor-pointer group">
                              <CardContent className="h-full flex items-center justify-center p-8">
                                <div className="text-center space-y-4 group-hover:scale-105 transition-transform duration-300">
                                  <div className="relative">
                                    <Play className="w-16 h-16 text-blue-600 dark:text-blue-400 mx-auto mb-2" />
                                    <div className="absolute -top-2 -right-2">
                                      <Badge className="bg-blue-600 text-white px-2 py-1 text-xs">
                                        LIVE
                                      </Badge>
                                    </div>
                                  </div>
                                  <div>
                                    <h4 className="text-lg font-semibold text-blue-800 dark:text-blue-200 mb-2">
                                      Interactive Demo Available
                                    </h4>
                                    <p className="text-blue-600 dark:text-blue-300 text-sm">
                                      Experience the full platform
                                    </p>
                                  </div>
                                  <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                                    Try Demo Now
                                    <ArrowRight className="ml-2 w-4 h-4" />
                                  </Button>
                                </div>
                              </CardContent>
                            </Card>
                          </a>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              );
            })}
          </Tabs>
        </div>
      </section>

      {/* Platform Features Overview */}
      <section id="features" className="py-20 glass-bg relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-purple-500/5 to-blue-500/5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-serif font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent mb-6">
              Complete Platform Ecosystem
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              From AI-powered writing assistance to enterprise analytics, 
              BookBridge delivers everything you need in one integrated platform.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[
              {
                icon: Brain,
                title: "AI-Powered Content Creation",
                description: "Advanced writing assistance with multiple AI models, content generation, and intelligent editing suggestions.",
                badge: "AI"
              },
              {
                icon: Users,
                title: "Live document editing",
                description: "Coming soon. Live document editing is not available yet. Co-reading remains available.",
                badge: "COMING SOON"
              },
              {
                icon: BarChart3,
                title: "Enterprise Analytics",
                description: "Custom dashboards, predictive analytics, revenue tracking, and comprehensive reporting tools.",
                badge: "NEW"
              },
              {
                icon: Globe,
                title: "Publishing Marketplace",
                description: "Complete self-publishing platform with distribution, sales tracking, and author management.",
                badge: "ACTIVE"
              },
              {
                icon: Smartphone,
                title: "Mobile PWA Experience",
                description: "Progressive Web App with offline reading, sync capabilities, and native mobile experience.",
                badge: "PWA"
              },
              {
                icon: Shield,
                title: "Enterprise Security",
                description: "Advanced security features, role-based access control, and enterprise-grade infrastructure.",
                badge: "SECURE"
              }
            ].map((feature, index) => {
              const Icon = feature.icon;
              return (
                <HoverCard key={index} className="glass-card border-2 border-gray-200/20 dark:border-gray-700/20 hover:border-blue-400/30 dark:hover:border-blue-600/30 transition-all duration-300 glass-hover-effect shadow-lg backdrop-blur-md micro-lift">
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between mb-4">
                      <div className="w-12 h-12 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center micro-glow">
                        <Icon className="w-6 h-6 text-white" />
                      </div>
                      <Badge variant="secondary" className="text-xs micro-bounce">
                        {feature.badge}
                      </Badge>
                    </div>
                    <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
                      {feature.title}
                    </h3>
                    <p className="text-gray-600 dark:text-gray-400">
                      {feature.description}
                    </p>
                  </CardContent>
                </HoverCard>
              );
            })}
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="pricing" className="py-20 glass-bg relative overflow-hidden gradient-bg-professional">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-500/5 to-purple-500/5"></div>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
          <div className="text-center mb-16">
            <h2 className="text-4xl lg:text-5xl font-serif font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent mb-6">
              Transparent Pricing for Every Need
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Start free and scale as you grow. All plans include access to our core platform features.
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-5 gap-6">
            {[
              {
                name: "Free",
                price: "$0",
                description: "Perfect for getting started",
                features: ["Basic reading features", "Community access", "5 quotes per month", "Mobile app access"],
                cta: "Start Free",
                popular: false
              },
              {
                name: "Reader",
                price: "$4.99",
                description: "Enhanced reading experience",
                features: ["Unlimited book clubs", "AI recommendations", "Reading analytics", "Offline reading"],
                cta: "Choose Reader",
                popular: false
              },
              {
                name: "Author",
                price: "$12.99",
                description: "Complete writing toolkit",
                features: ["AI writing assistant", "Collaboration tools", "Author analytics", "Photo story books"],
                cta: "Choose Author",
                popular: true
              },
              {
                name: "Self-Publisher",
                price: "$24.99",
                description: "Publishing powerhouse",
                features: ["Marketplace access", "Revenue analytics", "Author management", "Basic data export"],
                cta: "Choose Publisher",
                popular: false
              },
              {
                name: "Publisher",
                price: "$49.99",
                description: "Enterprise solution",
                features: ["Custom dashboards", "Predictive analytics", "API access", "White-label options"],
                cta: "Enterprise Demo",
                popular: false
              }
            ].map((plan, index) => (
              <HoverCard key={index} className={`relative border-2 ${plan.popular ? 'border-blue-500 dark:border-blue-400' : 'border-gray-200 dark:border-gray-700'} ${plan.popular ? 'scale-105 micro-glow' : ''} transition-all duration-300 micro-lift`}>
                {plan.popular && (
                  <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                    <Badge className="bg-blue-600 text-white px-3 py-1">
                      Most Popular
                    </Badge>
                  </div>
                )}
                <CardHeader className="text-center pb-4">
                  <CardTitle className="text-2xl font-bold text-gray-900 dark:text-white">
                    {plan.name}
                  </CardTitle>
                  <div className="text-4xl font-bold text-gray-900 dark:text-white">
                    {plan.price}
                    <span className="text-lg font-normal text-gray-600 dark:text-white/70">/month</span>
                  </div>
                  <p className="text-gray-600 dark:text-white/80">
                    {plan.description}
                  </p>
                </CardHeader>
                <CardContent>
                  <ul className="space-y-3 mb-6">
                    {plan.features.map((feature, featureIndex) => (
                      <li key={featureIndex} className="flex items-center gap-3">
                        <CheckCircle className="w-5 h-5 text-green-500 dark:text-green-400 flex-shrink-0" />
                        <span className="text-gray-700 dark:text-white/90">{feature}</span>
                      </li>
                    ))}
                  </ul>
                  <InteractiveButton 
                    className={`w-full ${plan.popular ? 'bg-blue-600 hover:bg-blue-700' : ''} interactive-button`} 
                    variant={plan.popular ? 'default' : 'outline'}
                  >
                    <a href="/" className="flex items-center justify-center">
                      {plan.cta}
                    </a>
                  </InteractiveButton>
                </CardContent>
              </HoverCard>
            ))}
          </div>

          <div className="text-center mt-12">
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              All plans include 14-day free trial • No setup fees • Cancel anytime
            </p>
            <div className="flex justify-center gap-6 text-sm">
              <a href="/founding-members" className="flex items-center gap-2 text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors">
                <Crown className="w-4 h-4" />
                Founding Member Benefits
              </a>
              <a href="/pricing-details" className="text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors">
                Compare All Features
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-r from-blue-600 to-purple-600 gradient-bg-vibrant relative overflow-hidden">
        <div className="absolute inset-0 opacity-30">
          <div className="absolute top-10 left-10 w-32 h-32 bg-white/10 rounded-full blur-xl animate-pulse"></div>
          <div className="absolute top-40 right-20 w-24 h-24 bg-purple-300/20 rounded-full blur-lg animate-pulse" style={{ animationDelay: '1s' }}></div>
          <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-blue-300/15 rounded-full blur-2xl animate-pulse" style={{ animationDelay: '2s' }}></div>
        </div>
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center relative z-10">
          <h2 className="text-4xl lg:text-5xl font-serif font-bold text-white mb-6">
            Ready to Transform Your Book Experience?
          </h2>
          <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
            Join thousands of readers, authors, and publishers who are already using BookBridge 
            to revolutionize how they interact with books.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <InteractiveButton 
              size="large"
              className="bg-white text-blue-600 hover:bg-gray-100 text-lg px-8 py-4 micro-lift interactive-button"
            >
              <a href="/auth/register" className="flex items-center">
                Start Your Free Trial
                <ArrowRight className="ml-2 w-5 h-5" />
              </a>
            </InteractiveButton>
            <InteractiveButton 
              variant="outline"
              size="large"
              className="border-white text-white hover:bg-white hover:text-blue-600 text-lg px-8 py-4 micro-bounce interactive-button"
            >
              <a href="/onboarding-showcase" className="flex items-center">
                Explore Demo First
                <Play className="ml-2 w-5 h-5" />
              </a>
            </InteractiveButton>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 dark:bg-black text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div>
              <div className="flex items-center space-x-3 mb-6">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
                  <BookOpen className="text-white text-xl" />
                </div>
                <span className="font-serif text-2xl font-bold">BookBridge</span>
              </div>
              <p className="text-gray-400 mb-4">
                The complete book ecosystem connecting readers, authors, and publishers worldwide.
              </p>
              <div className="flex space-x-4">
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <MessageCircle className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <Users className="w-5 h-5" />
                </a>
                <a href="#" className="text-gray-400 hover:text-white transition-colors">
                  <BookOpen className="w-5 h-5" />
                </a>
              </div>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-4">Product</h3>
              <ul className="space-y-2">
                <li><a href="#features" className="text-gray-400 hover:text-white transition-colors">Features</a></li>
                <li><a href="#pricing" className="text-gray-400 hover:text-white transition-colors">Pricing</a></li>
                <li><a href="/onboarding-showcase" className="text-gray-400 hover:text-white transition-colors">Demo</a></li>
                <li><a href="/api-docs" className="text-gray-400 hover:text-white transition-colors">API</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-4">Company</h3>
              <ul className="space-y-2">
                <li><a href="/about" className="text-gray-400 hover:text-white transition-colors">About</a></li>
                <li><a href="/founding-members" className="text-gray-400 hover:text-white transition-colors">Founding Members</a></li>
                <li><a href="/contact" className="text-gray-400 hover:text-white transition-colors">Contact</a></li>
                <li><a href="/status" className="text-gray-400 hover:text-white transition-colors">Status</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold text-lg mb-4">Support</h3>
              <ul className="space-y-2">
                <li><a href="/help" className="text-gray-400 hover:text-white transition-colors">Help Center</a></li>
                <li><a href="/community-forum" className="text-gray-400 hover:text-white transition-colors">Community</a></li>
                <li><a href="/privacy" className="text-gray-400 hover:text-white transition-colors">Privacy</a></li>
                <li><a href="/terms" className="text-gray-400 hover:text-white transition-colors">Terms</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-800 mt-12 pt-8 text-center">
            <p className="text-gray-400">
              © 2025 BookBridge. All rights reserved. Built with care for the global book community.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
}