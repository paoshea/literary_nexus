import { useEffect, useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Trophy, Star, Target, Share2, X } from 'lucide-react';
import { useMobileGamification } from '@/hooks/useMobileGamification';
import { cn } from '@/lib/utils';

export interface CelebrationData {
  type: 'achievement' | 'level_up' | 'milestone' | 'streak';
  title: string;
  description: string;
  points?: number;
  level?: number;
  streak?: number;
  tier?: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  iconName?: string;
}

interface MobileCelebrationModalProps {
  isVisible: boolean;
  celebration: CelebrationData | null;
  onClose: () => void;
  onShare?: () => void;
}

export function MobileCelebrationModal({ 
  isVisible, 
  celebration, 
  onClose,
  onShare 
}: MobileCelebrationModalProps) {
  const [confettiActive, setConfettiActive] = useState(false);
  const { triggerHaptic, reducedMotion, touchTargetSize } = useMobileGamification();

  useEffect(() => {
    if (isVisible && celebration) {
      // Trigger celebration haptic feedback
      const hapticType = celebration.type === 'level_up' ? 'heavy' : 
                        celebration.type === 'achievement' ? 'success' : 'medium';
      triggerHaptic(hapticType);
      
      // Start confetti animation
      if (!reducedMotion) {
        setConfettiActive(true);
        setTimeout(() => setConfettiActive(false), 3000);
      }
    }
  }, [isVisible, celebration, triggerHaptic, reducedMotion]);

  const handleSwipeDown = (e: React.TouchEvent) => {
    const touch = e.touches[0];
    const startY = touch.clientY;
    
    const handleTouchMove = (moveEvent: TouchEvent) => {
      const moveTouch = moveEvent.touches[0];
      const deltaY = moveTouch.clientY - startY;
      
      if (deltaY > 100) { // Swipe down threshold
        onClose();
        document.removeEventListener('touchmove', handleTouchMove);
      }
    };
    
    document.addEventListener('touchmove', handleTouchMove, { passive: true });
    document.addEventListener('touchend', () => {
      document.removeEventListener('touchmove', handleTouchMove);
    }, { once: true });
  };

  const getCelebrationIcon = () => {
    switch (celebration?.type) {
      case 'achievement':
        return <Trophy className="h-12 w-12 text-yellow-500" />;
      case 'level_up':
        return <Star className="h-12 w-12 text-purple-500" />;
      case 'milestone':
        return <Target className="h-12 w-12 text-blue-500" />;
      case 'streak':
        return <div className="text-4xl">🔥</div>;
      default:
        return <Trophy className="h-12 w-12 text-gray-500" />;
    }
  };

  const getTierColor = (tier?: string) => {
    switch (tier) {
      case 'bronze': return 'text-amber-600';
      case 'silver': return 'text-gray-400';
      case 'gold': return 'text-yellow-500';
      case 'platinum': return 'text-purple-500';
      case 'diamond': return 'text-blue-500';
      default: return 'text-gray-600';
    }
  };

  if (!isVisible || !celebration) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 p-4">
      {/* Confetti Effect */}
      {confettiActive && !reducedMotion && (
        <div className="absolute inset-0 pointer-events-none overflow-hidden">
          {Array.from({ length: 20 }).map((_, i) => (
            <div
              key={i}
              className={cn(
                "absolute w-2 h-2 rounded-full animate-bounce",
                ["bg-yellow-400", "bg-blue-400", "bg-purple-400", "bg-pink-400", "bg-green-400"][i % 5]
              )}
              style={{
                left: `${Math.random() * 100}%`,
                animationDelay: `${Math.random() * 2}s`,
                animationDuration: `${2 + Math.random()}s`
              }}
            />
          ))}
        </div>
      )}

      {/* Main Modal */}
      <Card 
        className={cn(
          "w-full max-w-sm mx-auto bg-white dark:bg-gray-800 shadow-2xl",
          !reducedMotion && "animate-in zoom-in-95 duration-300"
        )}
        onTouchStart={handleSwipeDown}
      >
        <CardContent className="p-6 text-center space-y-6">
          {/* Close Button */}
          <div className="flex justify-end">
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0 text-gray-400 hover:text-gray-600"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          {/* Celebration Icon */}
          <div className="flex justify-center mb-4">
            <div className={cn(
              "p-4 rounded-full bg-gradient-to-br",
              celebration.type === 'achievement' && "from-yellow-100 to-yellow-200 dark:from-yellow-900 dark:to-yellow-800",
              celebration.type === 'level_up' && "from-purple-100 to-purple-200 dark:from-purple-900 dark:to-purple-800",
              celebration.type === 'milestone' && "from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800",
              celebration.type === 'streak' && "from-orange-100 to-red-200 dark:from-orange-900 dark:to-red-800"
            )}>
              {getCelebrationIcon()}
            </div>
          </div>

          {/* Title */}
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
            {celebration.title}
          </h2>

          {/* Description */}
          <p className="text-gray-600 dark:text-gray-300 leading-relaxed">
            {celebration.description}
          </p>

          {/* Stats */}
          <div className="flex justify-center gap-4 text-sm">
            {celebration.points && (
              <div className="text-center">
                <div className="font-bold text-lg text-blue-600 dark:text-blue-400">
                  +{celebration.points}
                </div>
                <div className="text-gray-500">Points</div>
              </div>
            )}
            {celebration.level && (
              <div className="text-center">
                <div className="font-bold text-lg text-purple-600 dark:text-purple-400">
                  {celebration.level}
                </div>
                <div className="text-gray-500">Level</div>
              </div>
            )}
            {celebration.streak && (
              <div className="text-center">
                <div className="font-bold text-lg text-orange-600 dark:text-orange-400">
                  {celebration.streak}
                </div>
                <div className="text-gray-500">Days</div>
              </div>
            )}
            {celebration.tier && (
              <div className="text-center">
                <div className={cn("font-bold text-lg capitalize", getTierColor(celebration.tier))}>
                  {celebration.tier}
                </div>
                <div className="text-gray-500">Tier</div>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3">
            {onShare && (
              <Button
                variant="outline"
                onClick={onShare}
                className="flex-1"
                style={{ minHeight: touchTargetSize }}
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            )}
            <Button
              onClick={onClose}
              className="flex-1 bg-blue-600 hover:bg-blue-700"
              style={{ minHeight: touchTargetSize }}
            >
              Continue
            </Button>
          </div>

          {/* Swipe Hint */}
          <div className="text-xs text-gray-400 pt-2">
            Swipe down to dismiss
          </div>
        </CardContent>
      </Card>
    </div>
  );
}