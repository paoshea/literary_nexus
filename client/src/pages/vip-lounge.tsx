import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Crown, Mail, Users, BarChart3, Settings, Zap, Star, Lock, Bug, Bot, Globe, ShieldCheck, FileSearch, Layers } from "lucide-react";
import { Link } from "wouter";
import { TierDebug } from "@/components/tier-debug";

interface VIPFeature {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  status: "available" | "coming_soon" | "beta";
  route?: string;
  category: "app_enhancements" | "advanced_tools" | "experimental" | "analytics";
}

const vipFeatures: VIPFeature[] = [
  {
    id: "email_broadcast",
    title: "Email Broadcast",
    description: "Send platform updates and announcements to all users or selected groups",
    icon: Mail,
    status: "available",
    route: "/email-broadcast",
    category: "app_enhancements"
  },
  {
    id: "nexus_one_personas",
    title: "Nexus-One Character Builder",
    description: "Advanced 4-step character creation tool with iconic figure inspiration",
    icon: Users,
    status: "available",
    route: "/nexus-one/select-traits",
    category: "advanced_tools"
  },
  {
    id: "ai_book_generation",
    title: "AI Book Generation",
    description: "Complete book generation with customizable parameters and AI-powered content creation",
    icon: Bot,
    status: "available",
    route: "/ai-book-generation",
    category: "advanced_tools"
  },
  {
    id: "advanced_analytics",
    title: "Advanced Platform Analytics",
    description: "Deep insights into user behavior, engagement patterns, and revenue metrics",
    icon: BarChart3,
    status: "beta",
    route: "/platform-owner-analytics",
    category: "analytics"
  },
  {
    id: "user_management",
    title: "Advanced User Management",
    description: "Comprehensive user administration, role management, and account controls",
    icon: Settings,
    status: "available",
    route: "/user-management",
    category: "app_enhancements"
  },
  {
    id: "ai_experiments",
    title: "AI Experimental Features",
    description: "Beta AI features including voice learning and workflow automation",
    icon: Zap,
    status: "beta",
    route: "/voice-ai",
    category: "experimental"
  },
  {
    id: "internationalization",
    title: "Multi-Language Support",
    description: "Set your preferred display language and track translation progress for all supported locales",
    icon: Globe,
    status: "available",
    route: "/language-settings",
    category: "experimental"
  },
  {
    id: "tier_debug",
    title: "Tier Debug System",
    description: "Real-time user tier status and ACO feature access diagnostics",
    icon: Bug,
    status: "available",
    category: "analytics"
  },
  {
    id: "moderation_queue",
    title: "Unified Moderation Queue",
    description: "Single inbox for flagged reviews, comments, and marketplace submissions awaiting platform-owner action",
    icon: ShieldCheck,
    status: "coming_soon",
    category: "app_enhancements"
  },
  {
    id: "audit_log",
    title: "Platform Audit Log",
    description: "Searchable trail of every privileged action — tier overrides, refunds, broadcasts, and feature flag flips",
    icon: FileSearch,
    status: "coming_soon",
    category: "analytics"
  },
  {
    id: "feature_flags",
    title: "Feature Flag Console",
    description: "Toggle experimental features per cohort or tier without redeploying",
    icon: Layers,
    status: "coming_soon",
    category: "experimental"
  }
];

const statusColors = {
  available: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
  coming_soon: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
  beta: "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100"
};

const categoryTitles = {
  app_enhancements: "App Enhancements",
  advanced_tools: "Advanced Tools",
  experimental: "Experimental Features",
  analytics: "Analytics & Insights"
};

export default function VipLounge() {
  const groupedFeatures = vipFeatures.reduce((acc, feature) => {
    if (!acc[feature.category]) {
      acc[feature.category] = [];
    }
    acc[feature.category].push(feature);
    return acc;
  }, {} as Record<string, VIPFeature[]>);

  const renderFeatureCard = (feature: VIPFeature) => {
    const IconComponent = feature.icon;
    const isAvailable = feature.status === "available";
    
    const cardContent = (
      <Card className={`h-full transition-all duration-200 ${
        isAvailable 
          ? "hover:shadow-lg hover:scale-105 cursor-pointer border-2 hover:border-purple-300" 
          : "opacity-75"
      }`}>
        <CardHeader className="pb-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className={`p-2 rounded-lg ${
                isAvailable 
                  ? "bg-purple-100 dark:bg-purple-900" 
                  : "bg-gray-100 dark:bg-gray-800"
              }`}>
                <IconComponent className={`h-6 w-6 ${
                  isAvailable 
                    ? "text-purple-600 dark:text-purple-400" 
                    : "text-gray-500"
                }`} />
              </div>
              <div>
                <CardTitle className="text-lg">{feature.title}</CardTitle>
              </div>
            </div>
            <Badge className={statusColors[feature.status]}>
              {feature.status === "coming_soon" ? "Coming Soon" : 
               feature.status === "beta" ? "Beta" : "Available"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <CardDescription className="text-sm leading-relaxed mb-4">
            {feature.description}
          </CardDescription>
          
          {!isAvailable && (
            <div className="flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
              <Lock className="h-4 w-4" />
              <span>Feature in development</span>
            </div>
          )}
        </CardContent>
      </Card>
    );

    if (isAvailable && feature.route) {
      return (
        <Link key={feature.id} href={feature.route}>
          {cardContent}
        </Link>
      );
    }

    // Special case for tier_debug - show the actual component instead of a card
    if (feature.id === "tier_debug") {
      return (
        <div key={feature.id} className="md:col-span-2 lg:col-span-3">
          <TierDebug />
        </div>
      );
    }

    return <div key={feature.id}>{cardContent}</div>;
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-white to-indigo-50 dark:from-purple-950 dark:via-gray-900 dark:to-indigo-950 pt-20 sm:pt-16">
      <div className="max-w-7xl mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-xl shadow-lg">
              <Crown className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-indigo-600 bg-clip-text text-transparent">
                VIP Lounge
              </h1>
              <p className="text-xl text-gray-600 dark:text-gray-400 mt-1">
                Platform Owner Exclusive Features
              </p>
            </div>
          </div>
          
          <div className="bg-white dark:bg-gray-800 rounded-lg p-6 border border-purple-200 dark:border-purple-800">
            <div className="flex items-center gap-3 mb-3">
              <Crown className="h-5 w-5 text-purple-600 dark:text-purple-400" />
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                Welcome to the VIP Experience
              </h2>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Access cutting-edge platform management tools, experimental AI features, and advanced 
              analytics exclusively available to Platform Owners. Shape the future of BookBridge with 
              these premium capabilities.
            </p>
          </div>
        </div>

        {/* Feature Categories */}
        <div className="space-y-8">
          {Object.entries(groupedFeatures).map(([category, features]) => (
            <div key={category}>
              <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">
                {categoryTitles[category as keyof typeof categoryTitles]}
              </h3>
              
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {features.map(renderFeatureCard)}
              </div>
            </div>
          ))}
        </div>

        {/* Footer Info */}
        <div className="mt-12 bg-gradient-to-r from-purple-100 to-indigo-100 dark:from-purple-900 dark:to-indigo-900 rounded-lg p-6">
          <div className="flex items-center gap-3 mb-3">
            <Star className="h-5 w-5 text-purple-600 dark:text-purple-400" />
            <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
              VIP Feature Roadmap
            </h3>
          </div>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            We're continuously developing new VIP features based on platform needs and operator feedback.
            The next wave focuses on platform-owner safety, observability, and progressive rollout.
          </p>
          <div className="flex flex-wrap gap-2">
            <Badge variant="outline" className="bg-white dark:bg-gray-800">Next: Unified Moderation Queue</Badge>
            <Badge variant="outline" className="bg-white dark:bg-gray-800">Next: Platform Audit Log</Badge>
            <Badge variant="outline" className="bg-white dark:bg-gray-800">Next: Feature Flag Console</Badge>
            <Badge variant="outline" className="bg-white dark:bg-gray-800">Later: Internationalisation Phase 1</Badge>
          </div>
        </div>
      </div>
    </div>
  );
}