import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Alert, AlertDescription } from "@/components/ui/alert";
import AICreditTracker from "@/components/ai-credit-tracker";
import FreeTierShowcase from "@/components/free-tier-showcase";
import { 
  Brain, Users, BookOpen, Mic, Sparkles, Zap, Gift,
  MessageSquare, Trophy, Heart, TrendingUp, Star, Crown,
  CheckCircle, Clock, Target, Lightbulb
} from "lucide-react";
import { getUserTier, getConversionMessage, TIER_QUOTAS } from "@/lib/subscription-utils";

export default function FreeTierLanding() {
  const { user, isAuthenticated } = useAuth();
  const [showUpgradeHint, setShowUpgradeHint] = useState(false);
  const [userEngagement, setUserEngagement] = useState<'low' | 'medium' | 'high'>('medium');
  
  useEffect(() => {
    // Simulate engagement tracking - in real app this would come from analytics
    const timer = setTimeout(() => setShowUpgradeHint(true), 30000); // Show after 30 seconds
    return () => clearTimeout(timer);
  }, []);

  const userTier = user ? getUserTier(user as any) : 'free';
  const quotas = TIER_QUOTAS[userTier];

  const learningPaths = [
    {
      title: "AI Reading Companion",
      description: "Start your journey with AI-powered book insights",
      steps: ["Choose a book", "Ask AI questions", "Get personalized insights"],
      icon: Brain,
      color: "blue",
      status: "available"
    },
    {
      title: "Voice AI Learning",
      description: "Improve your language skills with AI feedback",
      steps: ["Select language", "Practice pronunciation", "Track progress"],
      icon: Mic,
      color: "purple",
      status: "available"
    },
    {
      title: "Community Engagement",
      description: "Join discussions and reading challenges",
      steps: ["Find book clubs", "Join discussions", "Earn achievements"],
      icon: Users,
      color: "green",
      status: "available"
    },
    {
      title: "AI Writing Assistant",
      description: "Get help with your writing projects",
      steps: ["Start writing", "Ask for feedback", "Improve your style"],
      icon: Sparkles,
      color: "orange",
      status: "upgrade_required",
      upgradeMessage: "Unlock with Author tier ($12.99/mo)"
    }
  ];

  const achievements = [
    { title: "First AI Conversation", icon: MessageSquare, completed: true },
    { title: "Week-long Reading Streak", icon: Target, completed: false },
    { title: "Joined First Book Club", icon: Users, completed: false },
    { title: "Voice AI Session", icon: Mic, completed: false }
  ];

  return (
    <div className="container mx-auto px-4 py-8 max-w-6xl space-y-8">
      {/* Welcome Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-2">
          <Gift className="h-8 w-8 text-blue-500" />
          <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Welcome to BookBridge Discover
          </h1>
        </div>
        <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
          Your AI-powered reading & writing companion. Start with powerful free features, 
          upgrade anytime for unlimited possibilities.
        </p>
        <div className="flex items-center justify-center gap-4">
          <Badge variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
            ✅ 100% Free Forever
          </Badge>
          <Badge variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
            💳 No Credit Card Required
          </Badge>
          <Badge variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
            🚀 Instant Access
          </Badge>
        </div>
      </div>

      {/* AI Credit Tracker */}
      {isAuthenticated && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2">
            <AICreditTracker showUpgradePrompt={showUpgradeHint} />
          </div>
          <Card>
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <Trophy className="h-5 w-5 text-yellow-500" />
                Today's Progress
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {achievements.map((achievement, index) => (
                  <div key={index} className="flex items-center gap-3">
                    <div className={`p-1 rounded ${achievement.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-400'}`}>
                      <achievement.icon className="h-4 w-4" />
                    </div>
                    <span className={`text-sm ${achievement.completed ? 'line-through text-muted-foreground' : ''}`}>
                      {achievement.title}
                    </span>
                    {achievement.completed && <CheckCircle className="h-4 w-4 text-green-500" />}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* Quick Start Paths */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Lightbulb className="h-5 w-5 text-orange-500" />
            Quick Start Learning Paths
          </CardTitle>
          <CardDescription>
            Choose your adventure! Each path is designed to showcase different AI capabilities.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            {learningPaths.map((path, index) => {
              const Icon = path.icon;
              const isAvailable = path.status === "available";
              
              return (
                <div key={index} className={`p-4 border rounded-lg ${isAvailable ? 'cursor-pointer hover:shadow-md' : 'opacity-60'}`}>
                  <div className="flex items-center gap-2 mb-2">
                    <div className={`p-2 rounded ${
                      path.color === 'blue' ? 'bg-blue-100 text-blue-600' :
                      path.color === 'purple' ? 'bg-purple-100 text-purple-600' :
                      path.color === 'green' ? 'bg-green-100 text-green-600' :
                      'bg-orange-100 text-orange-600'
                    }`}>
                      <Icon className="h-4 w-4" />
                    </div>
                    {!isAvailable && <Crown className="h-4 w-4 text-yellow-500" />}
                  </div>
                  
                  <h3 className="font-medium mb-1">{path.title}</h3>
                  <p className="text-xs text-muted-foreground mb-3">{path.description}</p>
                  
                  <div className="space-y-1 mb-3">
                    {path.steps.map((step, stepIndex) => (
                      <div key={stepIndex} className="flex items-center gap-2 text-xs">
                        <div className="w-1 h-1 bg-muted-foreground rounded-full"></div>
                        <span>{step}</span>
                      </div>
                    ))}
                  </div>
                  
                  {isAvailable ? (
                    <Button size="sm" className="w-full">
                      Start Path
                    </Button>
                  ) : (
                    <div className="text-center">
                      <Badge variant="outline" className="text-xs">
                        {path.upgradeMessage}
                      </Badge>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Feature Showcase */}
      <FreeTierShowcase />

      {/* Conversion Message */}
      {isAuthenticated && showUpgradeHint && (
        <Alert className="border-blue-200 bg-blue-50 dark:border-blue-800 dark:bg-blue-950">
          <Star className="h-4 w-4" />
          <AlertDescription className="flex items-center justify-between">
            <span>{getConversionMessage(userTier, userEngagement)}</span>
            <Button size="sm" variant="outline">
              <TrendingUp className="h-3 w-3 mr-1" />
              Explore Plans
            </Button>
          </AlertDescription>
        </Alert>
      )}

      {/* Success Stories Teaser */}
      <Card className="bg-gradient-to-r from-green-50 to-blue-50 dark:from-green-950 dark:to-blue-950">
        <CardHeader>
          <CardTitle className="text-center">
            Join 100,000+ Users Already Discovering with AI
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-center">
            <div>
              <div className="text-2xl font-bold text-green-600">94%</div>
              <div className="text-sm text-muted-foreground">User satisfaction</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-blue-600">2.5M+</div>
              <div className="text-sm text-muted-foreground">AI conversations</div>
            </div>
            <div>
              <div className="text-2xl font-bold text-purple-600">15k+</div>
              <div className="text-sm text-muted-foreground">Books analyzed</div>
            </div>
          </div>
          
          <div className="mt-6 text-center">
            <p className="text-sm text-muted-foreground mb-3">
              "BookBridge's AI companion transformed how I approach reading. The daily conversations 
              helped me understand literature in ways I never imagined."
            </p>
            <div className="flex items-center justify-center gap-1">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="h-4 w-4 fill-yellow-400 text-yellow-400" />
              ))}
              <span className="ml-2 text-sm font-medium">Sarah K., Reader</span>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* CTA Section */}
      {!isAuthenticated && (
        <Card className="bg-gradient-to-r from-blue-600 to-purple-600 text-white">
          <CardContent className="text-center py-8">
            <Gift className="h-12 w-12 mx-auto mb-4 opacity-90" />
            <h2 className="text-2xl font-bold mb-2">Ready to Start Your AI Journey?</h2>
            <p className="text-blue-100 mb-6 max-w-md mx-auto">
              Join thousands of readers and writers using AI to enhance their literary experience.
            </p>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button size="lg" variant="secondary">
                Sign Up Free
              </Button>
              <Button size="lg" variant="outline" className="bg-transparent border-white text-white hover:bg-white hover:text-blue-600">
                Try Demo
              </Button>
            </div>
            <p className="text-xs text-blue-200 mt-4">
              No credit card required • 30-day money-back guarantee on upgrades
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}