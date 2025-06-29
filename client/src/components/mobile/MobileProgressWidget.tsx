import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import { Flame, Trophy, Star, Target } from 'lucide-react';
import { useMobileGamification } from '@/hooks/useMobileGamification';
import { cn } from '@/lib/utils';

interface ProgressData {
  currentStreak: number;
  longestStreak: number;
  level: number;
  levelProgress: number;
  totalPoints: number;
  achievements: number;
  todayQuotes: number;
  weeklyGoal: number;
}

interface MobileProgressWidgetProps {
  data: ProgressData;
  className?: string;
  compact?: boolean;
}

export function MobileProgressWidget({ 
  data, 
  className, 
  compact = false 
}: MobileProgressWidgetProps) {
  const { triggerHaptic, touchTargetSize, isOffline } = useMobileGamification();

  const handleWidgetTap = () => {
    triggerHaptic('light');
    // Could navigate to full gamification dashboard
  };

  const getStreakEmoji = (streak: number) => {
    if (streak >= 30) return '🔥';
    if (streak >= 14) return '⚡';
    if (streak >= 7) return '✨';
    if (streak >= 3) return '💫';
    return '⭐';
  };

  const getLevelColor = (level: number) => {
    if (level >= 50) return 'from-purple-500 to-pink-500';
    if (level >= 25) return 'from-blue-500 to-purple-500';
    if (level >= 10) return 'from-green-500 to-blue-500';
    if (level >= 5) return 'from-yellow-500 to-green-500';
    return 'from-gray-400 to-yellow-500';
  };

  if (compact) {
    return (
      <Card 
        className={cn(
          "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 cursor-pointer",
          "transition-all duration-200 hover:scale-105 active:scale-95",
          isOffline && "opacity-75",
          className
        )}
        onClick={handleWidgetTap}
        style={{ minHeight: touchTargetSize }}
      >
        <CardContent className="p-3">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="text-lg">{getStreakEmoji(data.currentStreak)}</div>
              <div>
                <div className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                  {data.currentStreak} day streak
                </div>
                <div className="text-xs text-gray-500">
                  Level {data.level}
                </div>
              </div>
            </div>
            <div className="text-right">
              <div className="text-sm font-semibold text-blue-600 dark:text-blue-400">
                {data.totalPoints.toLocaleString()}
              </div>
              <div className="text-xs text-gray-500">points</div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card 
      className={cn(
        "bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 cursor-pointer",
        "transition-all duration-200 hover:scale-105 active:scale-95",
        isOffline && "opacity-75",
        className
      )}
      onClick={handleWidgetTap}
    >
      <CardContent className="p-4 space-y-4">
        {/* Header */}
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-gray-900 dark:text-gray-100">
            Your Progress
          </h3>
          {isOffline && (
            <div className="px-2 py-1 bg-orange-100 dark:bg-orange-900 rounded text-xs text-orange-800 dark:text-orange-200">
              Offline
            </div>
          )}
        </div>

        {/* Streak Section */}
        <div className="flex items-center justify-between p-3 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950 dark:to-red-950 rounded-lg">
          <div className="flex items-center gap-3">
            <div className="text-2xl">{getStreakEmoji(data.currentStreak)}</div>
            <div>
              <div className="font-semibold text-gray-900 dark:text-gray-100">
                {data.currentStreak} Day Streak
              </div>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                Best: {data.longestStreak} days
              </div>
            </div>
          </div>
          <Flame className="h-6 w-6 text-orange-500" />
        </div>

        {/* Level Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Star className="h-4 w-4 text-yellow-500" />
              <span className="font-medium text-gray-900 dark:text-gray-100">
                Level {data.level}
              </span>
            </div>
            <span className="text-sm text-gray-600 dark:text-gray-400">
              {data.levelProgress}%
            </span>
          </div>
          <Progress 
            value={data.levelProgress} 
            className="h-2"
            style={{
              background: `linear-gradient(to right, ${getLevelColor(data.level)})`
            }}
          />
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-3 gap-3">
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-900 rounded">
            <div className="font-semibold text-blue-600 dark:text-blue-400">
              {data.totalPoints.toLocaleString()}
            </div>
            <div className="text-xs text-gray-500">Points</div>
          </div>
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-900 rounded">
            <div className="font-semibold text-green-600 dark:text-green-400">
              {data.achievements}
            </div>
            <div className="text-xs text-gray-500">Badges</div>
          </div>
          <div className="text-center p-2 bg-gray-50 dark:bg-gray-900 rounded">
            <div className="font-semibold text-purple-600 dark:text-purple-400">
              {data.todayQuotes}/{data.weeklyGoal}
            </div>
            <div className="text-xs text-gray-500">Today</div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="flex gap-2">
          <button 
            className="flex-1 flex items-center justify-center gap-2 p-2 bg-blue-50 dark:bg-blue-950 text-blue-600 dark:text-blue-400 rounded text-sm font-medium hover:bg-blue-100 dark:hover:bg-blue-900 transition-colors"
            style={{ minHeight: touchTargetSize * 0.8 }}
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic('light');
            }}
          >
            <Trophy className="h-4 w-4" />
            <span>Achievements</span>
          </button>
          <button 
            className="flex-1 flex items-center justify-center gap-2 p-2 bg-green-50 dark:bg-green-950 text-green-600 dark:text-green-400 rounded text-sm font-medium hover:bg-green-100 dark:hover:bg-green-900 transition-colors"
            style={{ minHeight: touchTargetSize * 0.8 }}
            onClick={(e) => {
              e.stopPropagation();
              triggerHaptic('light');
            }}
          >
            <Target className="h-4 w-4" />
            <span>Goals</span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}