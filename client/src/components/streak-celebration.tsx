import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Sparkles, Trophy, Flame, Target, Crown, Zap } from 'lucide-react';

interface StreakData {
  currentStreak: number;
  todayQuoteCount: number;
  streakMilestone: string;
  celebrationMessage: string;
  longestStreak: number;
  totalQuoteDays: number;
}

interface StreakCelebrationProps {
  isOpen: boolean;
  onClose: () => void;
  streakData: StreakData;
}

export function StreakCelebration({ isOpen, onClose, streakData }: StreakCelebrationProps) {
  const [showConfetti, setShowConfetti] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setShowConfetti(true);
      const timer = setTimeout(() => setShowConfetti(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [isOpen]);

  const getMilestoneIcon = (milestone: string) => {
    if (milestone.includes('Personal Record') || milestone.includes('Century Club')) return Crown;
    if (milestone.includes('Week') || milestone.includes('Monthly')) return Trophy;
    if (milestone.includes('Streak') || milestone.includes('Row')) return Flame;
    if (milestone.includes('Today')) return Target;
    return Sparkles;
  };

  const getMilestoneColor = (milestone: string) => {
    if (milestone.includes('Personal Record') || milestone.includes('Century Club')) return 'text-yellow-500';
    if (milestone.includes('Week') || milestone.includes('Monthly')) return 'text-purple-500';
    if (milestone.includes('Streak') || milestone.includes('Row')) return 'text-orange-500';
    if (milestone.includes('Today')) return 'text-blue-500';
    return 'text-green-500';
  };

  const getMilestoneBg = (milestone: string) => {
    if (milestone.includes('Personal Record') || milestone.includes('Century Club')) return 'bg-yellow-50 dark:bg-yellow-900/20';
    if (milestone.includes('Week') || milestone.includes('Monthly')) return 'bg-purple-50 dark:bg-purple-900/20';
    if (milestone.includes('Streak') || milestone.includes('Row')) return 'bg-orange-50 dark:bg-orange-900/20';
    if (milestone.includes('Today')) return 'bg-blue-50 dark:bg-blue-900/20';
    return 'bg-green-50 dark:bg-green-900/20';
  };

  const IconComponent = getMilestoneIcon(streakData.streakMilestone);

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-md mx-4 text-center">
        {/* Confetti Animation */}
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden rounded-lg">
            {[...Array(20)].map((_, i) => (
              <div
                key={i}
                className="absolute animate-bounce"
                style={{
                  left: `${Math.random() * 100}%`,
                  top: `${Math.random() * 100}%`,
                  animationDelay: `${Math.random() * 2}s`,
                  animationDuration: `${1 + Math.random() * 2}s`
                }}
              >
                <Sparkles className="w-4 h-4 text-yellow-400" />
              </div>
            ))}
          </div>
        )}

        {/* Main celebration content */}
        <div className="space-y-6 py-4">
          {/* Achievement Icon */}
          <div className={`mx-auto w-20 h-20 rounded-full ${getMilestoneBg(streakData.streakMilestone)} flex items-center justify-center animate-pulse`}>
            <IconComponent className={`w-10 h-10 ${getMilestoneColor(streakData.streakMilestone)}`} />
          </div>

          {/* Celebration Message */}
          <div className="space-y-2">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              {streakData.celebrationMessage}
            </h2>
            <p className="text-lg font-semibold text-gray-700 dark:text-gray-300">
              {streakData.streakMilestone}
            </p>
          </div>

          {/* Streak Stats */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Flame className="w-4 h-4 text-orange-500" />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Current Streak</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {streakData.currentStreak}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500">days</p>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
              <div className="flex items-center justify-center gap-2 mb-1">
                <Target className="w-4 h-4 text-blue-500" />
                <span className="text-sm font-medium text-gray-600 dark:text-gray-400">Today</span>
              </div>
              <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                {streakData.todayQuoteCount}
              </p>
              <p className="text-xs text-gray-500 dark:text-gray-500">quotes</p>
            </div>
          </div>

          {/* Additional Stats */}
          <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-800 rounded-lg p-3">
            <div className="text-center">
              <p className="font-semibold text-gray-900 dark:text-gray-100">{streakData.longestStreak}</p>
              <p className="text-xs">Longest Streak</p>
            </div>
            <div className="text-center">
              <p className="font-semibold text-gray-900 dark:text-gray-100">{streakData.totalQuoteDays}</p>
              <p className="text-xs">Total Days</p>
            </div>
          </div>

          {/* Motivational Message */}
          <div className="bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-2">
              <Zap className="w-4 h-4 text-blue-600 dark:text-blue-400" />
              <span className="text-sm font-medium text-blue-700 dark:text-blue-300">Keep the momentum going!</span>
            </div>
            <p className="text-xs text-blue-600 dark:text-blue-400">
              Your consistency in capturing wisdom is building a lasting legacy of inspiration.
            </p>
          </div>

          {/* Close Button */}
          <Button onClick={onClose} className="w-full">
            Continue Your Journey
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}