import { useState, useEffect } from 'react';
import { Dialog, DialogContent } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Sparkles, Trophy, Flame, Target, Crown, Zap, Star, Gift } from 'lucide-react';
import confetti from 'canvas-confetti';

interface StreakData {
  currentStreak: number;
  todayQuoteCount: number;
  streakMilestone: string;
  celebrationMessage: string;
  longestStreak: number;
  totalQuoteDays: number;
}

interface DynamicStreakCelebrationProps {
  streakData: StreakData;
  isOpen?: boolean;
  onClose?: () => void;
  showCard?: boolean;
  showPopup?: boolean;
}

export function DynamicStreakCelebration({ 
  streakData, 
  isOpen = false,
  onClose, 
  showCard = true, 
  showPopup = false 
}: DynamicStreakCelebrationProps) {
  const [showCelebrationPopup, setShowCelebrationPopup] = useState(showPopup);
  const [celebrationType, setCelebrationType] = useState<'streak' | 'milestone' | 'record'>('streak');

  useEffect(() => {
    // Determine celebration type based on streak data
    if (streakData.currentStreak === streakData.longestStreak && streakData.currentStreak > 1) {
      setCelebrationType('record');
    } else if (streakData.currentStreak % 7 === 0 || streakData.currentStreak >= 10) {
      setCelebrationType('milestone');
    } else {
      setCelebrationType('streak');
    }

    // Auto-show popup for significant milestones
    if (streakData.currentStreak >= 3 && (streakData.currentStreak % 3 === 0 || streakData.currentStreak >= 7)) {
      setShowCelebrationPopup(true);
      triggerConfetti();
    }
  }, [streakData]);

  const triggerConfetti = () => {
    const colors = getCelebrationColors();
    
    // More gentle confetti with better timing
    confetti({
      particleCount: 60,
      spread: 65,
      origin: { y: 0.6 },
      colors: colors,
      scalar: 0.8,
      gravity: 1.0,
      ticks: 180
    });
    
    // Secondary burst with delay
    setTimeout(() => {
      confetti({
        particleCount: 30,
        spread: 50,
        origin: { y: 0.7 },
        colors: colors,
        scalar: 0.6,
        gravity: 1.2,
        ticks: 120
      });
    }, 800);

    // Second burst for major milestones
    if (streakData.currentStreak >= 7) {
      setTimeout(() => {
        confetti({
          particleCount: 50,
          angle: 60,
          spread: 55,
          origin: { x: 0 },
          colors: colors
        });
        confetti({
          particleCount: 50,
          angle: 120,
          spread: 55,
          origin: { x: 1 },
          colors: colors
        });
      }, 300);
    }
  };

  const getCelebrationColors = () => {
    switch (celebrationType) {
      case 'record':
        return ['#FFD700', '#FFA500', '#FF6347'];
      case 'milestone':
        return ['#9932CC', '#4B0082', '#8A2BE2'];
      default:
        return ['#32CD32', '#00CED1', '#1E90FF'];
    }
  };

  const getMilestoneIcon = () => {
    if (celebrationType === 'record') return Crown;
    if (celebrationType === 'milestone') return Trophy;
    if (streakData.currentStreak >= 7) return Flame;
    return Sparkles;
  };

  const getMilestoneTitle = () => {
    if (celebrationType === 'record') return 'New Personal Record!';
    if (streakData.currentStreak >= 10) return 'Streak Master!';
    if (streakData.currentStreak >= 7) return 'Week Warrior!';
    if (streakData.currentStreak >= 3) return 'Streak Building!';
    return 'Quote Added!';
  };

  const getStreakEmoji = () => {
    if (streakData.currentStreak >= 10) return '🔥';
    if (streakData.currentStreak >= 7) return '⚡';
    if (streakData.currentStreak >= 3) return '✨';
    return '🌟';
  };

  const handleClose = () => {
    setShowCelebrationPopup(false);
    onClose?.();
  };

  const IconComponent = getMilestoneIcon();

  return (
    <>
      {/* Streak Card Display */}
      {showCard && (
        <Card className="mb-4 border-2 border-dashed border-blue-300 dark:border-blue-600 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3">
                <div className="flex items-center justify-center w-12 h-12 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 text-white">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-semibold text-lg text-gray-900 dark:text-gray-100">
                    {streakData.currentStreak} Day Streak {getStreakEmoji()}
                  </h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    {streakData.todayQuoteCount} quotes today • {streakData.totalQuoteDays} active days
                  </p>
                </div>
              </div>
              <div className="text-right">
                <div className="text-2xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-blue-600 to-purple-600">
                  {streakData.currentStreak}
                </div>
                <div className="text-xs text-gray-500 dark:text-gray-400">
                  Best: {streakData.longestStreak}
                </div>
              </div>
            </div>
            
            {/* Progress Bar */}
            <div className="mt-3">
              <div className="flex justify-between text-xs text-gray-600 dark:text-gray-400 mb-1">
                <span>Progress to next milestone</span>
                <span>{streakData.currentStreak % 7}/7</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-500"
                  style={{ width: `${((streakData.currentStreak % 7) / 7) * 100}%` }}
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Celebration Popup */}
      <Dialog open={showCelebrationPopup} onOpenChange={handleClose}>
        <DialogContent className="sm:max-w-md">
          <div className="text-center space-y-4">
            <div className="flex justify-center">
              <div className="w-20 h-20 rounded-full bg-gradient-to-r from-yellow-400 via-red-500 to-purple-600 flex items-center justify-center animate-pulse">
                <IconComponent className="w-10 h-10 text-white" />
              </div>
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">
                {getMilestoneTitle()}
              </h2>
              <p className="text-lg text-gray-700 dark:text-gray-300 mb-2">
                {streakData.celebrationMessage}
              </p>
              <div className="text-sm text-gray-600 dark:text-gray-400">
                <p>{streakData.currentStreak} consecutive days • {streakData.todayQuoteCount} quotes today</p>
              </div>
            </div>

            {/* Achievement Badges */}
            <div className="flex justify-center space-x-2">
              {streakData.currentStreak >= 3 && (
                <div className="flex items-center space-x-1 bg-green-100 dark:bg-green-900/20 px-2 py-1 rounded-full">
                  <Star className="w-4 h-4 text-green-600" />
                  <span className="text-xs text-green-800 dark:text-green-200">Consistent</span>
                </div>
              )}
              {streakData.currentStreak >= 7 && (
                <div className="flex items-center space-x-1 bg-purple-100 dark:bg-purple-900/20 px-2 py-1 rounded-full">
                  <Trophy className="w-4 h-4 text-purple-600" />
                  <span className="text-xs text-purple-800 dark:text-purple-200">Weekly</span>
                </div>
              )}
              {celebrationType === 'record' && (
                <div className="flex items-center space-x-1 bg-yellow-100 dark:bg-yellow-900/20 px-2 py-1 rounded-full">
                  <Crown className="w-4 h-4 text-yellow-600" />
                  <span className="text-xs text-yellow-800 dark:text-yellow-200">Record</span>
                </div>
              )}
            </div>

            <div className="flex space-x-2">
              <Button onClick={handleClose} className="flex-1">
                Continue Writing
              </Button>
              <Button 
                variant="outline" 
                onClick={() => {
                  triggerConfetti();
                  setTimeout(handleClose, 1000);
                }}
                className="flex items-center space-x-1"
              >
                <Gift className="w-4 h-4" />
                <span>Celebrate</span>
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}

export default DynamicStreakCelebration;