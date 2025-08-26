import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Brain, Users, BookOpen, Mic, Sparkles, Zap, 
  MessageSquare, Trophy, Heart, TrendingUp,
  Star, Crown, Gift
} from "lucide-react";

export default function FreeTierShowcase() {
  const [activeDemo, setActiveDemo] = useState<string | null>(null);

  const freeTierFeatures = [
    {
      icon: Brain,
      title: "3 Daily AI Conversations",
      description: "Chat with AI about any book - get summaries, insights, and recommendations",
      demo: "ai_companion",
      color: "blue"
    },
    {
      icon: Mic,
      title: "Voice AI Learning",
      description: "Practice pronunciation in 10 languages with AI feedback",
      demo: "voice_ai",
      color: "purple"
    },
    {
      icon: Users,
      title: "Public Book Clubs",
      description: "Join unlimited discussions and reading challenges",
      demo: "book_clubs",
      color: "green"
    },
    {
      icon: Sparkles,
      title: "6 AI Personalities",
      description: "Meet specialized AI companions: Editor, Creative Spark, Research Guru...",
      demo: "ai_personalities",
      color: "orange"
    },
    {
      icon: BookOpen,
      title: "Reading Companion",
      description: "AI-powered reading goals, streaks, and personalized insights",
      demo: "reading_companion",
      color: "emerald"
    },
    {
      icon: Zap,
      title: "Workflow Previews",
      description: "See how AI automation streamlines the writing process",
      demo: "workflow_preview",
      color: "violet"
    }
  ];

  const conversionPoints = [
    {
      feature: "Unlimited AI Conversations",
      currentLimit: "3 daily",
      upgradeValue: "Unlimited with Reader ($4.99/mo)",
      icon: MessageSquare
    },
    {
      feature: "Advanced AI Analysis",
      currentLimit: "Basic responses",
      upgradeValue: "Deep insights with Author ($12.99/mo)",
      icon: Brain
    },
    {
      feature: "Content Creation",
      currentLimit: "Read-only collaboration",
      upgradeValue: "Full editing with Author ($12.99/mo)",
      icon: BookOpen
    },
    {
      feature: "Voice AI Sessions",
      currentLimit: "3 daily sessions",
      upgradeValue: "25 daily with Author ($12.99/mo)",
      icon: Mic
    }
  ];

  const demoContent = {
    ai_companion: {
      title: "AI Reading Companion Demo",
      content: (
        <div className="space-y-4">
          <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-blue-500 rounded-full flex items-center justify-center">
                <Brain className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-blue-900 dark:text-blue-100">You:</p>
                <p className="text-blue-800 dark:text-blue-200">"Can you summarize Chapter 3 of The Great Gatsby?"</p>
              </div>
            </div>
          </div>
          <div className="bg-gray-50 dark:bg-gray-900 p-4 rounded-lg">
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 bg-purple-500 rounded-full flex items-center justify-center">
                <Sparkles className="h-4 w-4 text-white" />
              </div>
              <div className="flex-1">
                <p className="font-medium text-purple-900 dark:text-purple-100">AI Companion:</p>
                <p className="text-gray-800 dark:text-gray-200">
                  "Chapter 3 introduces us to Gatsby's legendary parties... The green light symbolism deepens... Nick's role as observer becomes more complex..."
                </p>
                <Badge className="mt-2" variant="outline">2 of 3 daily AI credits used</Badge>
              </div>
            </div>
          </div>
        </div>
      )
    },
    voice_ai: {
      title: "Voice AI Learning Demo",
      content: (
        <div className="space-y-4">
          <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg text-center">
            <Mic className="h-12 w-12 mx-auto text-purple-500 mb-2" />
            <p className="font-medium text-purple-900 dark:text-purple-100">
              "Practice reading this passage aloud..."
            </p>
            <p className="text-purple-700 dark:text-purple-300 italic mt-2">
              "To be or not to be, that is the question..."
            </p>
            <Button className="mt-3" size="sm">
              <Mic className="h-3 w-3 mr-1" />
              Start Recording (1 of 3 daily sessions)
            </Button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="bg-green-50 dark:bg-green-950 p-3 rounded text-center">
              <Trophy className="h-6 w-6 mx-auto text-green-500 mb-1" />
              <p className="text-sm font-medium text-green-800 dark:text-green-200">Pronunciation: 94%</p>
            </div>
            <div className="bg-blue-50 dark:bg-blue-950 p-3 rounded text-center">
              <Star className="h-6 w-6 mx-auto text-blue-500 mb-1" />
              <p className="text-sm font-medium text-blue-800 dark:text-blue-200">Fluency: 87%</p>
            </div>
          </div>
        </div>
      )
    }
  };

  return (
    <div className="space-y-6">
      {/* Hero Section */}
      <Card className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200 dark:border-blue-800">
        <CardHeader className="text-center">
          <div className="flex items-center justify-center gap-2 mb-2">
            <Gift className="h-6 w-6 text-blue-500" />
            <CardTitle className="text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              BookBridge Discover
            </CardTitle>
          </div>
          <CardDescription className="text-lg">
            Your AI-Powered Reading & Writing Companion - Always Free
          </CardDescription>
          <Badge className="mx-auto mt-2" variant="secondary">
            100% Free Forever • No Credit Card Required
          </Badge>
        </CardHeader>
      </Card>

      {/* Features Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {freeTierFeatures.map((feature, index) => {
          const Icon = feature.icon;
          const isActive = activeDemo === feature.demo;
          
          return (
            <Card 
              key={index}
              className={`cursor-pointer transition-all hover:shadow-md ${
                isActive ? 'ring-2 ring-blue-500 shadow-lg' : ''
              }`}
              onClick={() => setActiveDemo(isActive ? null : feature.demo)}
            >
              <CardHeader className="pb-3">
                <div className="flex items-center gap-3">
                  <div className={`p-2 rounded-lg ${
                    feature.color === 'blue' ? 'bg-blue-100 text-blue-600 dark:bg-blue-900 dark:text-blue-400' :
                    feature.color === 'purple' ? 'bg-purple-100 text-purple-600 dark:bg-purple-900 dark:text-purple-400' :
                    feature.color === 'green' ? 'bg-green-100 text-green-600 dark:bg-green-900 dark:text-green-400' :
                    feature.color === 'orange' ? 'bg-orange-100 text-orange-600 dark:bg-orange-900 dark:text-orange-400' :
                    feature.color === 'emerald' ? 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900 dark:text-emerald-400' :
                    'bg-violet-100 text-violet-600 dark:bg-violet-900 dark:text-violet-400'
                  }`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <CardTitle className="text-base">{feature.title}</CardTitle>
                </div>
                <CardDescription className="text-sm">
                  {feature.description}
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button variant="outline" size="sm" className="w-full">
                  {isActive ? 'Hide Demo' : 'Try Demo'}
                </Button>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Demo Content */}
      {activeDemo && demoContent[activeDemo as keyof typeof demoContent] && (
        <Card className="border-blue-200 dark:border-blue-800">
          <CardHeader>
            <CardTitle className="text-center">
              {demoContent[activeDemo as keyof typeof demoContent].title}
            </CardTitle>
          </CardHeader>
          <CardContent>
            {demoContent[activeDemo as keyof typeof demoContent].content}
          </CardContent>
        </Card>
      )}

      {/* Conversion Points */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-orange-500" />
            Unlock Even More with Upgrade
          </CardTitle>
          <CardDescription>
            See what's possible when you're ready for the next level
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid gap-3">
            {conversionPoints.map((point, index) => {
              const Icon = point.icon;
              return (
                <div key={index} className="flex items-center justify-between p-3 border rounded-lg">
                  <div className="flex items-center gap-3">
                    <Icon className="h-5 w-5 text-muted-foreground" />
                    <div>
                      <p className="font-medium">{point.feature}</p>
                      <p className="text-sm text-muted-foreground">Currently: {point.currentLimit}</p>
                    </div>
                  </div>
                  <div className="text-right">
                    <Badge variant="outline" className="text-xs">
                      {point.upgradeValue}
                    </Badge>
                  </div>
                </div>
              );
            })}
          </div>
          
          <div className="mt-4 p-4 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950 rounded-lg text-center">
            <Crown className="h-6 w-6 mx-auto text-orange-500 mb-2" />
            <p className="font-medium text-orange-900 dark:text-orange-100">
              30-Day Money-Back Guarantee
            </p>
            <p className="text-sm text-orange-700 dark:text-orange-300">
              Try any paid plan risk-free. Cancel anytime, get full refund within 30 days.
            </p>
            <Button className="mt-3" size="sm">
              <TrendingUp className="h-3 w-3 mr-1" />
              View All Plans
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}