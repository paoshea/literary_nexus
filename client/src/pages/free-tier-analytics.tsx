import { useQuery } from "@tanstack/react-query";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Users, 
  Zap, 
  TrendingUp, 
  Clock,
  Star,
  ArrowUpRight,
  Lock
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { useAICredits } from "@/hooks/useAICredits";
import { DynamicUpgradePrompt } from "@/components/dynamic-upgrade-prompt";

interface AnalyticsSummary {
  booksRead: number;
  aiConversations: number;
  bookClubsJoined: number;
  readingStreak: number;
  totalReadingTime: number;
  achievementsEarned: number;
}

export default function FreeTierAnalytics() {
  const { user } = useAuth();
  const { dailyStats: credits } = useAICredits();

  const { data: analytics, isLoading } = useQuery<AnalyticsSummary>({
    queryKey: ['/api/reader/analytics/summary'],
    enabled: !!user
  });

  const { data: conversionProfile } = useQuery<{ engagementScore: number }>({
    queryKey: ['/api/conversion/profile'],
    enabled: !!user
  });

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
          <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
        </div>
      </div>
    );
  }

  const engagementScore = conversionProfile?.engagementScore || 0;
  const tier = user?.subscriptionTier || 'free';

  return (
    <div className="container mx-auto p-6">
      {/* Dynamic Upgrade Prompt */}
      <DynamicUpgradePrompt />

      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2" data-testid="text-page-title">
          Your Reading Analytics
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Track your reading journey with AI-powered insights
        </p>
      </div>

      {/* AI Credits Status */}
      {tier === 'free' && credits && (
        <Card className="p-6 mb-6 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border-blue-200 dark:border-blue-800">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-semibold text-gray-900 dark:text-white flex items-center gap-2">
                <Zap className="h-5 w-5 text-blue-600" />
                Daily AI Credits
              </h2>
              <p className="text-sm text-gray-600 dark:text-gray-300">
                {credits.remaining} of 3 available today
              </p>
            </div>
            <Badge variant="secondary" className="text-lg px-4 py-2" data-testid="badge-credits">
              {credits.remaining}/3
            </Badge>
          </div>
          <Progress 
            value={(credits.remaining / 3) * 100} 
            className="h-2 mb-2" 
            data-testid="progress-credits"
          />
          <p className="text-xs text-gray-500 dark:text-gray-400">
            Resets at midnight UTC • Upgrade for 10+ daily credits
          </p>
        </Card>
      )}

      {/* Quick Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-6">
        <StatCard
          icon={BookOpen}
          label="Books Read"
          value={analytics?.booksRead || 0}
          color="blue"
        />
        <StatCard
          icon={Zap}
          label="AI Conversations"
          value={analytics?.aiConversations || 0}
          color="purple"
        />
        <StatCard
          icon={Users}
          label="Book Clubs"
          value={analytics?.bookClubsJoined || 0}
          color="green"
        />
        <StatCard
          icon={Star}
          label="Reading Streak"
          value={analytics?.readingStreak || 0}
          suffix=" days"
          color="amber"
        />
      </div>

      {/* Engagement Score */}
      <Card className="p-6 mb-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-green-600" />
          Your Engagement Score
        </h2>
        <div className="mb-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-300">
              Keep using BookBridge to increase your score!
            </span>
            <span className="text-2xl font-bold text-gray-900 dark:text-white" data-testid="text-engagement-score">
              {Math.round(engagementScore)}/100
            </span>
          </div>
          <Progress 
            value={engagementScore} 
            className="h-3" 
            data-testid="progress-engagement"
          />
        </div>
        <p className="text-xs text-gray-500 dark:text-gray-400">
          Your engagement score is based on reading activity, AI usage, and community participation.
        </p>
      </Card>

      {/* Premium Features Teaser */}
      <Card className="p-6 bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 border-purple-200 dark:border-purple-800">
        <div className="flex items-start gap-4">
          <Lock className="h-8 w-8 text-purple-600 dark:text-purple-400 flex-shrink-0" />
          <div className="flex-1">
            <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
              Unlock Advanced Analytics
            </h2>
            <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
              Get deeper insights into your reading patterns with premium analytics:
            </p>
            <ul className="space-y-2 mb-4">
              {[
                'Reading velocity and prediction',
                'Genre preference analysis',
                'AI-powered book recommendations',
                'Detailed progress tracking',
                'Export your data anytime'
              ].map((feature, index) => (
                <li key={index} className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-200">
                  <Star className="h-4 w-4 text-purple-600 dark:text-purple-400" />
                  {feature}
                </li>
              ))}
            </ul>
            <Button asChild className="gap-2" data-testid="button-upgrade-analytics">
              <a href="/pricing">
                Upgrade to Reader Pro
                <ArrowUpRight className="h-4 w-4" />
              </a>
            </Button>
          </div>
        </div>
      </Card>

      {/* Reading Time (Basic) */}
      <Card className="p-6 mt-6">
        <h2 className="text-lg font-semibold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
          <Clock className="h-5 w-5 text-blue-600" />
          Total Reading Time
        </h2>
        <div className="text-center py-8">
          <p className="text-4xl font-bold text-gray-900 dark:text-white mb-2" data-testid="text-reading-time">
            {Math.round((analytics?.totalReadingTime || 0) / 60)} hours
          </p>
          <p className="text-sm text-gray-600 dark:text-gray-300">
            Time well spent on BookBridge!
          </p>
        </div>
      </Card>
    </div>
  );
}

interface StatCardProps {
  icon: typeof BookOpen;
  label: string;
  value: number;
  suffix?: string;
  color: 'blue' | 'purple' | 'green' | 'amber';
}

function StatCard({ icon: Icon, label, value, suffix = '', color }: StatCardProps) {
  const colorClasses = {
    blue: 'bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400',
    purple: 'bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400',
    green: 'bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400',
    amber: 'bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400'
  };

  return (
    <Card className="p-4">
      <div className={`w-10 h-10 rounded-lg ${colorClasses[color]} flex items-center justify-center mb-3`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-sm text-gray-600 dark:text-gray-400 mb-1">{label}</p>
      <p className="text-2xl font-bold text-gray-900 dark:text-white" data-testid={`stat-${label.toLowerCase().replace(' ', '-')}`}>
        {value}{suffix}
      </p>
    </Card>
  );
}
