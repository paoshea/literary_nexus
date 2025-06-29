import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Zap, Sparkles, Crown, Star, TrendingUp, Gift } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';

interface LevelInfo {
  level: number;
  levelName: string;
  previousLevelName: string;
  pointsRequired: number;
  totalPoints: number;
  newFeatures: string[];
  nextLevelName?: string;
  nextLevelPoints?: number;
}

interface LevelUpCelebrationProps {
  levelInfo: LevelInfo;
  isVisible: boolean;
  onClose: () => void;
  onViewFeatures?: () => void;
}

const levelColors = {
  1: { primary: '#8B5CF6', secondary: '#A78BFA', gradient: 'from-purple-400 to-purple-600' },
  2: { primary: '#06B6D4', secondary: '#67E8F9', gradient: 'from-cyan-400 to-cyan-600' },
  3: { primary: '#10B981', secondary: '#6EE7B7', gradient: 'from-emerald-400 to-emerald-600' },
  4: { primary: '#F59E0B', secondary: '#FCD34D', gradient: 'from-amber-400 to-amber-600' },
  5: { primary: '#EF4444', secondary: '#FCA5A5', gradient: 'from-red-400 to-red-600' },
  6: { primary: '#FFD700', secondary: '#FFF59D', gradient: 'from-yellow-400 to-yellow-600' }
};

const levelIcons = {
  1: Sparkles,
  2: Star,
  3: TrendingUp,
  4: Crown,
  5: Zap,
  6: Gift
};

export function LevelUpCelebration({ 
  levelInfo, 
  isVisible, 
  onClose, 
  onViewFeatures 
}: LevelUpCelebrationProps) {
  const [showCard, setShowCard] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<'enter' | 'levelUp' | 'features' | 'exit'>('enter');
  const [currentProgress, setCurrentProgress] = useState(0);

  const levelColor = levelColors[Math.min(levelInfo.level, 6) as keyof typeof levelColors];
  const LevelIcon = levelIcons[Math.min(levelInfo.level, 6) as keyof typeof levelIcons];

  const triggerLevelUpConfetti = () => {
    // Dramatic firework pattern for level ups
    const duration = 3000;
    const end = Date.now() + duration;
    const colors = [levelColor.primary, levelColor.secondary, '#FFFFFF', '#FFD700'];

    (function frame() {
      confetti({
        particleCount: 5,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors
      });
      confetti({
        particleCount: 5,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors
      });

      if (Date.now() < end) {
        requestAnimationFrame(frame);
      }
    }());

    // Additional burst in the center
    setTimeout(() => {
      confetti({
        particleCount: 100,
        spread: 100,
        origin: { y: 0.6 },
        colors,
        shapes: ['star', 'circle']
      });
    }, 1000);
  };

  const triggerFeatureUnlockEffect = () => {
    // Gentle sparkle effect for feature reveals
    confetti({
      particleCount: 30,
      spread: 40,
      origin: { y: 0.7 },
      colors: [levelColor.primary, '#FFD700'],
      shapes: ['star'],
      scalar: 0.8
    });
  };

  useEffect(() => {
    if (isVisible) {
      setAnimationPhase('enter');
      setShowCard(true);
      setCurrentProgress(0);
      
      // Trigger initial confetti
      setTimeout(() => {
        triggerLevelUpConfetti();
      }, 500);
      
      // Progress animation
      setTimeout(() => {
        setAnimationPhase('levelUp');
        setCurrentProgress(100);
      }, 1000);

      // Show features phase
      setTimeout(() => {
        setAnimationPhase('features');
        triggerFeatureUnlockEffect();
      }, 2500);
    } else {
      setAnimationPhase('exit');
      setTimeout(() => {
        setShowCard(false);
      }, 500);
    }
  }, [isVisible]);

  if (!showCard) return null;

  const progressToNext = levelInfo.nextLevelPoints 
    ? ((levelInfo.totalPoints % levelInfo.nextLevelPoints) / levelInfo.nextLevelPoints) * 100
    : 100;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-700 ${
      animationPhase === 'enter' ? 'opacity-0 scale-90' :
      animationPhase === 'exit' ? 'opacity-0 scale-110' :
      'opacity-100 scale-100'
    }`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/60 backdrop-blur-md"
        onClick={onClose}
      />
      
      {/* Level Up Card */}
      <Card className={`relative max-w-lg w-full mx-auto transform transition-all duration-1000 ${
        animationPhase === 'enter' ? 'translate-y-12 scale-90' :
        animationPhase === 'levelUp' ? 'translate-y-0 scale-100' :
        animationPhase === 'features' ? 'translate-y-0 scale-100' :
        'translate-y-8 scale-95'
      }`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${levelColor.gradient} opacity-20 rounded-lg`} />
        
        <CardContent className="p-8 text-center relative overflow-hidden">
          {/* Background decoration */}
          <div className="absolute inset-0 opacity-10">
            <div className="absolute top-4 left-4 w-8 h-8 bg-white rounded-full animate-pulse" />
            <div className="absolute top-12 right-8 w-4 h-4 bg-white rounded-full animate-pulse delay-300" />
            <div className="absolute bottom-8 left-8 w-6 h-6 bg-white rounded-full animate-pulse delay-700" />
          </div>

          {/* Level Icon */}
          <div className="relative mb-6">
            <div 
              className={`w-32 h-32 mx-auto rounded-full flex items-center justify-center shadow-2xl transition-all duration-1000 ${
                animationPhase === 'levelUp' ? 'animate-bounce' : ''
              }`}
              style={{ 
                background: `linear-gradient(135deg, ${levelColor.primary}, ${levelColor.secondary})`,
                boxShadow: `0 12px 40px ${levelColor.primary}60`
              }}
            >
              <LevelIcon className="w-16 h-16 text-white" />
            </div>
            
            {/* Level badge */}
            <Badge 
              className={`absolute -bottom-2 left-1/2 transform -translate-x-1/2 bg-gradient-to-r ${levelColor.gradient} text-white border-0 text-lg px-4 py-1`}
            >
              Level {levelInfo.level}
            </Badge>
          </div>

          {/* Level Up Message */}
          <div className={`transition-all duration-700 ${
            animationPhase === 'enter' ? 'opacity-0 translate-y-4' : 'opacity-100 translate-y-0'
          }`}>
            <h2 className="text-3xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Level Up!
            </h2>
            
            <div className="mb-4">
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-1">
                {levelInfo.previousLevelName}
              </p>
              <div className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-1">
                →
              </div>
              <p className="text-xl font-semibold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
                {levelInfo.levelName}
              </p>
            </div>

            {/* Progress Bar Animation */}
            <div className="mb-6">
              <div className="flex justify-between text-sm text-gray-600 dark:text-gray-400 mb-2">
                <span>{levelInfo.pointsRequired} points earned</span>
                <span>{levelInfo.totalPoints} total points</span>
              </div>
              <Progress 
                value={currentProgress} 
                className="h-3"
              />
            </div>
          </div>

          {/* New Features */}
          <div className={`transition-all duration-700 delay-500 ${
            animationPhase === 'features' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            {levelInfo.newFeatures.length > 0 && (
              <div className="mb-6">
                <h3 className="text-lg font-semibold mb-3 text-gray-900 dark:text-gray-100 flex items-center justify-center gap-2">
                  <Gift className="w-5 h-5" />
                  New Features Unlocked!
                </h3>
                <div className="space-y-2">
                  {levelInfo.newFeatures.map((feature, index) => (
                    <Badge 
                      key={index}
                      variant="secondary" 
                      className="block w-full text-left p-3 text-sm"
                    >
                      ✨ {feature}
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            {/* Next Level Progress */}
            {levelInfo.nextLevelName && (
              <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
                <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Progress to {levelInfo.nextLevelName}
                </h4>
                <Progress value={progressToNext} className="h-2" />
                <p className="text-xs text-gray-500 mt-1">
                  {levelInfo.nextLevelPoints ? `${levelInfo.nextLevelPoints - (levelInfo.totalPoints % levelInfo.nextLevelPoints)} points to go` : 'Max level reached!'}
                </p>
              </div>
            )}
          </div>

          {/* Action Buttons */}
          <div className={`flex gap-3 justify-center transition-all duration-700 delay-700 ${
            animationPhase === 'features' ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'
          }`}>
            <Button onClick={onClose} variant="outline">
              Continue Writing
            </Button>
            {onViewFeatures && levelInfo.newFeatures.length > 0 && (
              <Button 
                onClick={onViewFeatures}
                className={`bg-gradient-to-r ${levelColor.gradient} hover:opacity-90`}
              >
                Explore Features
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}