import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Book, Zap, HardDrive, Crown } from "lucide-react";
import { useLocation } from "wouter";

interface UsageCheck {
  allowed: boolean;
  currentUsage: number;
  limit: number;
  message?: string;
}

interface UsageSummary {
  bookPublishing: UsageCheck;
  aiQueries: UsageCheck;
  storage: UsageCheck;
  planName: string;
  subscriptionStatus: string;
}

export function UsageDashboard() {
  const [, navigate] = useLocation();
  
  const { data: usageSummary, isLoading, error } = useQuery<UsageSummary>({
    queryKey: ['/api/user/usage-summary'],
    retry: false,
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
              </CardHeader>
              <CardContent>
                <div className="h-2 bg-gray-200 dark:bg-gray-700 rounded w-full mb-2" />
                <div className="h-3 bg-gray-200 dark:bg-gray-700 rounded w-1/3" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error || !usageSummary) {
    return (
      <Card className="w-full">
        <CardContent className="pt-6">
          <div className="text-center space-y-4">
            <p className="text-muted-foreground">
              {error ? "Failed to load usage information." : "No subscription found."}
            </p>
            <Button onClick={() => navigate("/subscription")}>
              View Subscription Plans
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  const getUsageColor = (usage: number, limit: number) => {
    if (limit === -1) return "bg-green-500"; // Unlimited
    const percentage = (usage / limit) * 100;
    if (percentage >= 90) return "bg-red-500";
    if (percentage >= 70) return "bg-yellow-500";
    return "bg-green-500";
  };

  const getUsagePercentage = (usage: number, limit: number) => {
    if (limit === -1) return 0; // Unlimited shows as empty
    return Math.min((usage / limit) * 100, 100);
  };

  const formatLimit = (limit: number) => {
    return limit === -1 ? "Unlimited" : limit.toString();
  };

  const usageItems = [
    {
      title: "Books Published",
      description: "Monthly book publishing quota",
      icon: Book,
      usage: usageSummary.bookPublishing,
      color: "text-blue-600 dark:text-blue-400"
    },
    {
      title: "AI Queries",
      description: "Monthly AI assistance usage",
      icon: Zap,
      usage: usageSummary.aiQueries,
      color: "text-purple-600 dark:text-purple-400"
    },
    {
      title: "Storage",
      description: "File storage usage (MB)",
      icon: HardDrive,
      usage: usageSummary.storage,
      color: "text-green-600 dark:text-green-400"
    }
  ];

  return (
    <div className="space-y-6">
      {/* Plan Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Usage & Limits</h2>
          <p className="text-muted-foreground">Monitor your subscription usage</p>
        </div>
        <div className="text-right">
          <Badge variant="outline" className="mb-2">
            <Crown className="w-3 h-3 mr-1" />
            {usageSummary.planName}
          </Badge>
          <p className="text-sm text-muted-foreground capitalize">
            Status: {usageSummary.subscriptionStatus}
          </p>
        </div>
      </div>

      {/* Usage Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {usageItems.map((item) => {
          const Icon = item.icon;
          const usage = item.usage;
          const percentage = getUsagePercentage(usage.currentUsage, usage.limit);
          
          return (
            <Card key={item.title} className={`${!usage.allowed ? 'border-red-200 dark:border-red-800' : ''}`}>
              <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">
                  {item.title}
                </CardTitle>
                <Icon className={`h-4 w-4 ${item.color}`} />
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-2xl font-bold">
                      {usage.currentUsage}
                    </span>
                    <span className="text-sm text-muted-foreground">
                      / {formatLimit(usage.limit)}
                    </span>
                  </div>
                  
                  {usage.limit !== -1 && (
                    <div className="space-y-1">
                      <Progress 
                        value={percentage} 
                        className="h-2"
                      />
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{Math.round(percentage)}% used</span>
                        {!usage.allowed && (
                          <span className="text-red-600 dark:text-red-400 font-medium">
                            Limit reached
                          </span>
                        )}
                      </div>
                    </div>
                  )}
                  
                  {usage.limit === -1 && (
                    <div className="text-sm text-green-600 dark:text-green-400 font-medium">
                      ✨ Unlimited usage
                    </div>
                  )}
                  
                  <p className="text-xs text-muted-foreground">
                    {item.description}
                  </p>
                  
                  {usage.message && (
                    <div className="text-xs text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 p-2 rounded">
                      {usage.message}
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Upgrade Prompt */}
      {(usageSummary.bookPublishing.currentUsage >= usageSummary.bookPublishing.limit * 0.8 ||
        usageSummary.aiQueries.currentUsage >= usageSummary.aiQueries.limit * 0.8) && 
        usageSummary.bookPublishing.limit !== -1 && (
        <Card className="border-yellow-200 dark:border-yellow-800 bg-yellow-50 dark:bg-yellow-950/10">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-semibold text-yellow-800 dark:text-yellow-200">
                  Approaching Usage Limits
                </h3>
                <p className="text-sm text-yellow-700 dark:text-yellow-300">
                  You're close to reaching your monthly limits. Consider upgrading for more capacity.
                </p>
              </div>
              <Button 
                variant="outline" 
                onClick={() => navigate("/subscription")}
                className="border-yellow-300 text-yellow-800 hover:bg-yellow-100 dark:border-yellow-700 dark:text-yellow-200 dark:hover:bg-yellow-900/20"
              >
                Upgrade Plan
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}