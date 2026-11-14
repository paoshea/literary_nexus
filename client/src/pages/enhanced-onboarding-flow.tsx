import { useState, useEffect } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  BookOpen, 
  Users, 
  Building2, 
  Check, 
  ArrowRight, 
  Sparkles,
  BarChart3,
  TrendingUp,
  Crown,
  Zap,
  Activity,
  Database,
  Smartphone,
  MessageSquare,
  Calendar,
  Globe,
  Shield,
  Star,
  Camera,
  PenTool,
  Brain,
  Lightbulb,
  Target,
  Rocket
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";

const subscriptionTiers = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    period: "/month",
    color: "gray",
    popular: false,
    description: "Perfect for getting started",
    features: [
      "Basic book reading",
      "Community access",
      "Basic writing tools",
      "Quote collections",
      "Mobile app access"
    ]
  },
  {
    id: "reader",
    name: "Reader",
    price: "$4.99",
    period: "/month",
    color: "blue",
    popular: true,
    description: "Enhanced reading experience",
    features: [
      "Unlimited book access",
      "Reading analytics",
      "Book clubs",
      "Offline reading",
      "Personalized recommendations",
      "Reading goals & tracking"
    ]
  },
  {
    id: "author",
    name: "Author",
    price: "$12.99",
    period: "/month",
    color: "green",
    popular: false,
    description: "Complete writing toolkit",
    features: [
      "AI writing assistant",
      "Book creation & editing",
      "Photo story books",
      "Author analytics",
      "Real-time collaboration",
      "Writing achievements"
    ]
  },
  {
    id: "self-publisher",
    name: "Self-Publisher",
    price: "$24.99",
    period: "/month",
    color: "orange",
    popular: false,
    description: "Publishing & monetization",
    features: [
      "Self-publishing marketplace",
      "Revenue analytics",
      "Data export (basic)",
      "Marketing tools",
      "Sales tracking",
      "Publisher dashboard"
    ]
  },
  {
    id: "publisher",
    name: "Publisher",
    price: "$49.99",
    period: "/month",
    color: "purple",
    popular: false,
    badge: "Enterprise",
    description: "Complete enterprise solution",
    features: [
      "Custom Reporting Dashboard",
      "Predictive Analytics Module",
      "Advanced data export",
      "White-label analytics",
      "Multi-author management",
      "API access"
    ]
  }
];

const platformHighlights = [
  {
    icon: Activity,
    title: "Real-Time Analytics Engine",
    description: "Live WebSocket-powered dashboards with instant updates",
    tier: "All tiers",
    badge: "LIVE"
  },
  {
    icon: BarChart3,
    title: "Custom Reporting Dashboard",
    description: "Visual report builder with drag-and-drop widgets",
    tier: "Publisher",
    badge: "NEW"
  },
  {
    icon: TrendingUp,
    title: "Predictive Analytics Module",
    description: "AI-powered sales forecasting and market insights",
    tier: "Publisher",
    badge: "AI-Powered"
  },
  {
    icon: Database,
    title: "Advanced Data Export System",
    description: "Multi-format exports with automated scheduling",
    tier: "Self-Publisher+",
    badge: "READY"
  },
  {
    icon: Smartphone,
    title: "Mobile PWA Experience",
    description: "Offline reading with Progressive Web App features",
    tier: "All tiers",
    badge: "LIVE"
  },
  {
    icon: MessageSquare,
    title: "Live document editing — Coming soon",
    description: "Document editing is not available yet; co-reading remains available.",
    tier: "Author+",
    badge: "COMING SOON"
  }
];

const roleBasedFeatures = {
  reader: [
    { icon: BookOpen, title: "Enhanced Reading", description: "Immersive reading with AI assistance" },
    { icon: Users, title: "Book Clubs", description: "Join discussions and reading groups" },
    { icon: BarChart3, title: "Reading Analytics", description: "Track progress and reading habits" },
    { icon: Target, title: "Reading Goals", description: "Set and achieve reading milestones" },
    { icon: Smartphone, title: "Offline Access", description: "Download books for offline reading" },
    { icon: Star, title: "Recommendations", description: "AI-powered book suggestions" }
  ],
  author: [
    { icon: PenTool, title: "AI Writing Assistant", description: "Get intelligent writing help and feedback" },
    { icon: Camera, title: "Photo Story Books", description: "Create multimedia content with collaboration" },
    { icon: Activity, title: "Live document editing — Coming soon", description: "Not available yet; co-reading remains available" },
    { icon: BarChart3, title: "Author Analytics", description: "Track writing progress and reader engagement" },
    { icon: Crown, title: "Achievement System", description: "Unlock writing milestones and rewards" },
    { icon: Globe, title: "Publishing Tools", description: "Share and monetize your content" }
  ],
  publisher: [
    { icon: BarChart3, title: "Custom Dashboards", description: "Build visual reports with drag-and-drop" },
    { icon: Brain, title: "Predictive Analytics", description: "AI-powered business forecasting" },
    { icon: Database, title: "Advanced Exports", description: "Enterprise-grade data export capabilities" },
    { icon: Shield, title: "White-Label Solutions", description: "Custom branding and domains" },
    { icon: Users, title: "Multi-Author Management", description: "Organize and manage author teams" },
    { icon: Zap, title: "API Access", description: "Integrate with business intelligence tools" }
  ]
};

export default function EnhancedOnboardingFlow() {
  const [selectedRole, setSelectedRole] = useState<string | null>(null);
  const [selectedTier, setSelectedTier] = useState<string | null>(null);
  const [step, setStep] = useState(1);
  const [progress, setProgress] = useState(0);
  const { user } = useAuth();
  const { toast } = useToast();
  const [, setLocation] = useLocation();

  useEffect(() => {
    const stepProgress = {
      1: 20,
      2: 40,
      3: 60,
      4: 80,
      5: 100
    };
    setProgress(stepProgress[step as keyof typeof stepProgress] || 0);
  }, [step]);

  const setupRoleMutation = useMutation({
    mutationFn: (data: { role: string; tier: string; isAuthor?: boolean; platformRole?: string }) =>
      apiRequest("POST", "/api/user/setup-role", { isAuthor: data.isAuthor === true }),
    onSuccess: () => {
      toast({
        title: "Welcome to BookBridge!",
        description: "Your account has been configured successfully. Enjoy exploring all features!",
      });
      
      queryClient.invalidateQueries({ queryKey: ["/api/auth/user"] }).then(() => {
        // Navigate to appropriate dashboard based on role
        if (selectedRole === 'author') {
          setLocation('/author-dashboard');
        } else if (selectedRole === 'publisher') {
          setLocation('/publisher-dashboard');
        } else if (selectedRole === 'reader') {
          setLocation('/reader-dashboard');
        } else {
          // For free tier users, navigate to home
          setLocation('/');
        }
      });
    },
    onError: (error: any) => {
      toast({
        title: "Setup Error",
        description: error.message || "Failed to configure your account. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleRoleSelect = (roleId: string) => {
    setSelectedRole(roleId);
    
    // Auto-select appropriate tier based on role
    if (roleId === 'reader') {
      setSelectedTier('reader');
    } else if (roleId === 'author') {
      setSelectedTier('author');
    } else if (roleId === 'publisher') {
      setSelectedTier('publisher');
    }
    
    setStep(2);
  };

  const handleTierSelect = (tierId: string) => {
    setSelectedTier(tierId);
    setStep(3);
  };

  const handleFeatureExploration = () => {
    setStep(4);
  };

  const handleCompleteSetup = () => {
    if (!selectedRole || !selectedTier || setupRoleMutation.isPending || setupRoleMutation.isSuccess) return;

    const setupData = {
      role: selectedRole,
      tier: selectedTier,
      isAuthor: selectedRole === 'author' || selectedRole === 'publisher',
      platformRole: selectedRole === 'publisher' ? 'publisher' : 'user'
    };

    setupRoleMutation.mutate(setupData);
  };

  // Step 1: Welcome & Platform Overview
  if (step === 1) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="container mx-auto px-4 py-8">
          {/* Progress Bar */}
          <div className="mb-8">
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-gray-600 mt-2">Step {step} of 4</p>
          </div>

          {/* Hero Section */}
          <div className="text-center mb-12">
            <div className="flex items-center justify-center mb-6">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-600 to-purple-600 rounded-full flex items-center justify-center">
                <Sparkles className="h-10 w-10 text-white" />
              </div>
            </div>
            <h1 className="text-5xl font-bold mb-4">
              Welcome to <span className="bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">BookBridge</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              Hi {user?.firstName}! You're joining a 100% complete platform with enterprise-grade features. 
              Let's personalize your experience based on how you want to engage with books and content.
            </p>
            <Badge className="bg-green-500 text-white text-lg px-4 py-2">
              🚀 Platform 100% Complete - All Features Live
            </Badge>
          </div>

          {/* Platform Highlights */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-center mb-8">What Makes BookBridge Special</h2>
            <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
              {platformHighlights.map((highlight, index) => {
                const Icon = highlight.icon;
                return (
                  <Card key={index} className="hover:shadow-lg transition-shadow">
                    <CardHeader className="pb-4">
                      <div className="flex items-start justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                            <Icon className="h-5 w-5 text-blue-600" />
                          </div>
                          <div>
                            <CardTitle className="text-lg">{highlight.title}</CardTitle>
                            <p className="text-sm text-gray-600">{highlight.tier}</p>
                          </div>
                        </div>
                        <Badge variant="outline" className="text-xs">
                          {highlight.badge}
                        </Badge>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm text-gray-700">{highlight.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>

          {/* Role Selection */}
          <div className="mb-8">
            <h2 className="text-3xl font-bold text-center mb-8">Choose Your Primary Role</h2>
            <div className="grid md:grid-cols-3 gap-6 max-w-4xl mx-auto">
              {[
                {
                  id: "reader",
                  title: "Reader",
                  subtitle: "Book Lover & Learner",
                  icon: BookOpen,
                  color: "blue",
                  description: "Discover, read, and engage with books in innovative ways"
                },
                {
                  id: "author",
                  title: "Author",
                  subtitle: "Writer & Creator",
                  icon: PenTool,
                  color: "green",
                  description: "Create, collaborate, and publish your stories with AI assistance"
                },
                {
                  id: "publisher",
                  title: "Publisher",
                  subtitle: "Business & Enterprise",
                  icon: Building2,
                  color: "purple",
                  description: "Manage content, analyze performance, and scale your publishing business"
                }
              ].map((role) => {
                const Icon = role.icon;
                return (
                  <Card 
                    key={role.id}
                    className="cursor-pointer transition-all duration-200 hover:shadow-xl hover:scale-105"
                    onClick={() => handleRoleSelect(role.id)}
                  >
                    <CardHeader className="text-center pb-4">
                      <div className={`mx-auto w-16 h-16 bg-gradient-to-br from-${role.color}-500 to-${role.color}-600 rounded-full flex items-center justify-center mb-4`}>
                        <Icon className="h-8 w-8 text-white" />
                      </div>
                      <CardTitle className="text-xl">{role.title}</CardTitle>
                      <p className="text-gray-600">{role.subtitle}</p>
                    </CardHeader>
                    <CardContent>
                      <p className="text-center text-gray-700">{role.description}</p>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Step 2: Subscription Tier Selection
  if (step === 2 && selectedRole) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-gray-600 mt-2">Step {step} of 4</p>
          </div>

          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Choose Your Plan</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Select the subscription tier that best fits your needs. You can upgrade anytime.
            </p>
          </div>

          <div className="grid md:grid-cols-5 gap-4 max-w-7xl mx-auto mb-8">
            {subscriptionTiers.map((tier) => {
              const isRecommended = selectedRole === 'reader' && tier.id === 'reader' ||
                                   selectedRole === 'author' && tier.id === 'author' ||
                                   selectedRole === 'publisher' && tier.id === 'publisher';
              
              return (
                <Card 
                  key={tier.id}
                  className={`cursor-pointer transition-all duration-200 hover:shadow-lg ${
                    isRecommended ? 'ring-2 ring-blue-500 shadow-lg' : ''
                  } ${selectedTier === tier.id ? 'ring-2 ring-purple-500 bg-purple-50' : ''}`}
                  onClick={() => handleTierSelect(tier.id)}
                >
                  <CardHeader className="text-center pb-4">
                    {tier.badge && (
                      <Badge className="mb-2 bg-purple-500 text-white">{tier.badge}</Badge>
                    )}
                    {isRecommended && (
                      <Badge className="mb-2 bg-blue-500 text-white">Recommended</Badge>
                    )}
                    <CardTitle className="text-lg">{tier.name}</CardTitle>
                    <div className="text-2xl font-bold">
                      {tier.price}
                      <span className="text-sm font-normal text-gray-600">{tier.period}</span>
                    </div>
                    <p className="text-sm text-gray-600">{tier.description}</p>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-2">
                      {tier.features.map((feature, index) => (
                        <div key={index} className="flex items-center gap-2">
                          <Check className="h-4 w-4 text-green-500 flex-shrink-0" />
                          <span className="text-sm">{feature}</span>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          <div className="text-center">
            <Button 
              onClick={handleFeatureExploration}
              disabled={!selectedTier}
              size="lg"
              className="px-8"
            >
              Explore Features
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Step 3: Feature Exploration
  if (step === 3 && selectedRole && selectedTier) {
    const features = roleBasedFeatures[selectedRole as keyof typeof roleBasedFeatures] || [];
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50">
        <div className="container mx-auto px-4 py-8">
          <div className="mb-8">
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-gray-600 mt-2">Step {step} of 4</p>
          </div>

          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold mb-4">Your Feature Toolkit</h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Here's what you'll have access to as a {selectedRole} with the {selectedTier} plan.
            </p>
          </div>

          <Tabs defaultValue="my-features" className="max-w-6xl mx-auto">
            <TabsList className="grid w-full grid-cols-3">
              <TabsTrigger value="my-features">My Features</TabsTrigger>
              <TabsTrigger value="enterprise">Enterprise Features</TabsTrigger>
              <TabsTrigger value="roadmap">What's Next</TabsTrigger>
            </TabsList>
            
            <TabsContent value="my-features" className="mt-8">
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {features.map((feature, index) => {
                  const Icon = feature.icon;
                  return (
                    <Card key={index} className="hover:shadow-lg transition-shadow">
                      <CardHeader>
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                            <Icon className="h-5 w-5 text-green-600" />
                          </div>
                          <CardTitle className="text-lg">{feature.title}</CardTitle>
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
            
            <TabsContent value="enterprise" className="mt-8">
              <div className="grid md:grid-cols-2 gap-6">
                <Card className="border-2 border-purple-200">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <BarChart3 className="h-6 w-6 text-purple-600" />
                      <CardTitle>Custom Reporting Dashboard</CardTitle>
                      <Badge className="bg-purple-100 text-purple-800">Publisher Tier</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">
                      Build visual reports with drag-and-drop widgets, collaborative analytics, and white-label branding.
                    </p>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Visual report builder
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Drag-and-drop widgets
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        White-label branding
                      </li>
                    </ul>
                  </CardContent>
                </Card>
                
                <Card className="border-2 border-blue-200">
                  <CardHeader>
                    <div className="flex items-center gap-3">
                      <Brain className="h-6 w-6 text-blue-600" />
                      <CardTitle>Predictive Analytics Module</CardTitle>
                      <Badge className="bg-blue-100 text-blue-800">AI-Powered</Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 mb-4">
                      AI-powered sales forecasting, reader behavior analysis, and market trend insights.
                    </p>
                    <ul className="space-y-2 text-sm">
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Sales forecasting
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Behavior analysis
                      </li>
                      <li className="flex items-center gap-2">
                        <Check className="h-4 w-4 text-green-500" />
                        Market insights
                      </li>
                    </ul>
                  </CardContent>
                </Card>
              </div>
            </TabsContent>
            
            <TabsContent value="roadmap" className="mt-8">
              <div className="text-center">
                <Rocket className="h-16 w-16 text-blue-600 mx-auto mb-4" />
                <h3 className="text-2xl font-bold mb-4">Platform Complete!</h3>
                <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
                  BookBridge is 100% feature-complete with all enterprise capabilities live. 
                  You have access to a mature, production-ready platform with cutting-edge features.
                </p>
                <div className="grid md:grid-cols-3 gap-4 max-w-3xl mx-auto">
                  <div className="bg-green-50 p-4 rounded-lg">
                    <Check className="h-8 w-8 text-green-600 mx-auto mb-2" />
                    <h4 className="font-semibold">Real-Time Features</h4>
                    <p className="text-sm text-gray-600">Live collaboration and analytics</p>
                  </div>
                  <div className="bg-blue-50 p-4 rounded-lg">
                    <Check className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                    <h4 className="font-semibold">Enterprise Analytics</h4>
                    <p className="text-sm text-gray-600">Advanced reporting and insights</p>
                  </div>
                  <div className="bg-purple-50 p-4 rounded-lg">
                    <Check className="h-8 w-8 text-purple-600 mx-auto mb-2" />
                    <h4 className="font-semibold">AI Integration</h4>
                    <p className="text-sm text-gray-600">Predictive analytics and assistance</p>
                  </div>
                </div>
              </div>
            </TabsContent>
          </Tabs>

          <div className="text-center mt-12">
            <Button 
              onClick={() => setStep(4)}
              size="lg"
              className="px-8"
            >
              Complete Setup
              <ArrowRight className="ml-2 h-4 w-4" />
            </Button>
          </div>
        </div>
      </div>
    );
  }

  // Step 4: Final Setup
  if (step === 4 && selectedRole && selectedTier) {
    const selectedTierData = subscriptionTiers.find(t => t.id === selectedTier)!;
    
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 flex items-center justify-center">
        <div className="max-w-2xl mx-auto px-4">
          <div className="mb-8">
            <Progress value={progress} className="h-2" />
            <p className="text-sm text-gray-600 mt-2">Step {step} of 4</p>
          </div>

          <Card className="shadow-2xl">
            <CardHeader className="text-center pb-6">
              <div className="mx-auto w-20 h-20 bg-gradient-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center mb-6">
                <Check className="h-10 w-10 text-white" />
              </div>
              <CardTitle className="text-3xl mb-2">Perfect Setup!</CardTitle>
              <p className="text-gray-600 text-lg">
                You're all set as a <strong>{selectedRole}</strong> with the <strong>{selectedTierData.name}</strong> plan
              </p>
            </CardHeader>
            
            <CardContent className="space-y-8">
              <div className="bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg p-6">
                <h3 className="font-semibold mb-4 flex items-center gap-2">
                  <Sparkles className="h-5 w-5 text-blue-600" />
                  What happens next:
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">1</span>
                    </div>
                    <span className="text-sm">Access your personalized dashboard</span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">2</span>
                    </div>
                    <span className="text-sm">
                      {selectedRole === 'reader' && "Start exploring books and join communities"}
                      {selectedRole === 'author' && "Begin creating with AI-powered writing tools"}
                      {selectedRole === 'publisher' && "Set up your organization and access analytics"}
                    </span>
                  </div>
                  <div className="flex items-center gap-3">
                    <div className="w-6 h-6 bg-blue-500 rounded-full flex items-center justify-center">
                      <span className="text-white text-xs font-bold">3</span>
                    </div>
                    <span className="text-sm">Explore all features and connect with the community</span>
                  </div>
                </div>
              </div>

              <div className="text-center space-y-4">
                <p className="text-gray-600">
                  Ready to experience the future of books and content creation?
                </p>
                <div className="flex gap-3 justify-center">
                  <Button 
                    variant="outline" 
                    onClick={() => setStep(3)}
                    disabled={setupRoleMutation.isPending}
                  >
                    Review Features
                  </Button>
                  <Button 
                    size="lg"
                    onClick={handleCompleteSetup}
                    disabled={setupRoleMutation.isPending || setupRoleMutation.isSuccess}
                    className="px-8"
                  >
                    {setupRoleMutation.isPending ? (
                      <>
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Setting up your account...
                      </>
                    ) : setupRoleMutation.isSuccess ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full mr-2" />
                        Redirecting...
                      </>
                    ) : (
                      <>
                        Launch BookBridge
                        <Rocket className="ml-2 h-4 w-4" />
                      </>
                    )}
                  </Button>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return null;
}