import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { Trophy, Star, Crown, Diamond, Medal, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Achievement {
  id: string;
  name: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  category: 'writing' | 'reading' | 'social' | 'platform';
  points: number;
  iconName: string;
  rarity: 'common' | 'uncommon' | 'rare' | 'epic' | 'legendary';
}

interface AchievementUnlockCelebrationProps {
  achievement: Achievement;
  isVisible: boolean;
  onClose: () => void;
  onShare?: () => void;
}

const tierColors = {
  bronze: { primary: '#CD7F32', secondary: '#8B4513', confetti: '#CD7F32' },
  silver: { primary: '#C0C0C0', secondary: '#808080', confetti: '#C0C0C0' },
  gold: { primary: '#FFD700', secondary: '#B8860B', confetti: '#FFD700' },
  platinum: { primary: '#E5E4E2', secondary: '#A8A8A8', confetti: '#E5E4E2' },
  diamond: { primary: '#B9F2FF', secondary: '#4FD0E3', confetti: '#B9F2FF' }
};

const tierIcons = {
  bronze: Medal,
  silver: Award,
  gold: Trophy,
  platinum: Star,
  diamond: Crown
};

const rarityGradients = {
  common: 'from-gray-400 to-gray-600',
  uncommon: 'from-green-400 to-green-600',
  rare: 'from-blue-400 to-blue-600',
  epic: 'from-purple-400 to-purple-600',
  legendary: 'from-yellow-400 to-orange-600'
};

export function AchievementUnlockCelebration({ 
  achievement, 
  isVisible, 
  onClose, 
  onShare 
}: AchievementUnlockCelebrationProps) {
  const [showCard, setShowCard] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<'enter' | 'display' | 'exit'>('enter');

  const tierConfig = tierColors[achievement.tier];
  const TierIcon = tierIcons[achievement.tier];

  const triggerTierSpecificConfetti = () => {
    const colors = [tierConfig.confetti, tierConfig.secondary, '#FFFFFF'];
    
    // Different patterns based on tier
    switch (achievement.tier) {
      case 'bronze':
        confetti({
          particleCount: 50,
          spread: 60,
          origin: { y: 0.6 },
          colors
        });
        break;
        
      case 'silver':
        confetti({
          particleCount: 75,
          spread: 70,
          origin: { y: 0.6 },
          colors,
          shapes: ['circle']
        });
        break;
        
      case 'gold':
        // Burst pattern for gold
        confetti({
          particleCount: 100,
          spread: 80,
          origin: { y: 0.6 },
          colors,
          shapes: ['star', 'circle']
        });
        setTimeout(() => {
          confetti({
            particleCount: 50,
            spread: 60,
            origin: { y: 0.7 },
            colors
          });
        }, 300);
        break;
        
      case 'platinum':
        // Firework pattern
        const count = 200;
        const defaults = { origin: { y: 0.7 }, colors };
        
        function fire(particleRatio: number, opts: any) {
          confetti({
            ...defaults,
            ...opts,
            particleCount: Math.floor(count * particleRatio)
          });
        }

        fire(0.25, { spread: 26, startVelocity: 55 });
        fire(0.2, { spread: 60 });
        fire(0.35, { spread: 100, decay: 0.91, scalar: 0.8 });
        fire(0.1, { spread: 120, startVelocity: 25, decay: 0.92, scalar: 1.2 });
        fire(0.1, { spread: 120, startVelocity: 45 });
        break;
        
      case 'diamond':
        // Rainbow cascade for diamond
        const end = Date.now() + 3000;
        const diamondColors = ['#B9F2FF', '#4FD0E3', '#FFD700', '#E5E4E2', '#FF69B4'];
        
        (function frame() {
          confetti({
            particleCount: 2,
            angle: 60,
            spread: 55,
            origin: { x: 0 },
            colors: diamondColors
          });
          confetti({
            particleCount: 2,
            angle: 120,
            spread: 55,
            origin: { x: 1 },
            colors: diamondColors
          });

          if (Date.now() < end) {
            requestAnimationFrame(frame);
          }
        }());
        break;
    }
  };

  useEffect(() => {
    if (isVisible) {
      setAnimationPhase('enter');
      setShowCard(true);
      
      // Trigger confetti after a short delay
      setTimeout(() => {
        triggerTierSpecificConfetti();
      }, 500);
      
      // Move to display phase
      setTimeout(() => {
        setAnimationPhase('display');
      }, 1000);
    } else {
      setAnimationPhase('exit');
      setTimeout(() => {
        setShowCard(false);
      }, 500);
    }
  }, [isVisible]);

  if (!showCard) return null;

  const handleShare = () => {
    if (onShare) {
      onShare();
    } else {
      // Default sharing behavior
      const shareText = `🎉 I just unlocked the "${achievement.name}" achievement on BookBridge! ${achievement.description}`;
      if (navigator.share) {
        navigator.share({
          title: 'Achievement Unlocked!',
          text: shareText,
          url: window.location.origin
        });
      } else {
        navigator.clipboard.writeText(shareText);
        // Could add a toast notification here
      }
    }
  };

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-500 ${
      animationPhase === 'enter' ? 'opacity-0 scale-95' :
      animationPhase === 'display' ? 'opacity-100 scale-100' :
      'opacity-0 scale-105'
    }`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Achievement Card */}
      <Card className={`relative max-w-md w-full mx-auto transform transition-all duration-700 ${
        animationPhase === 'enter' ? 'translate-y-8 rotate-3' :
        animationPhase === 'display' ? 'translate-y-0 rotate-0' :
        'translate-y-4 rotate-1'
      }`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${rarityGradients[achievement.rarity]} opacity-20 rounded-lg`} />
        
        <CardContent className="p-8 text-center relative">
          {/* Achievement Icon */}
          <div className="relative mb-6">
            <div 
              className="w-24 h-24 mx-auto rounded-full flex items-center justify-center shadow-2xl"
              style={{ 
                background: `linear-gradient(135deg, ${tierConfig.primary}, ${tierConfig.secondary})`,
                boxShadow: `0 8px 32px ${tierConfig.primary}40`
              }}
            >
              <TierIcon className="w-12 h-12 text-white" />
            </div>
            
            {/* Rarity indicator */}
            <Badge 
              className={`absolute -top-2 -right-2 bg-gradient-to-r ${rarityGradients[achievement.rarity]} text-white border-0`}
            >
              {achievement.rarity.toUpperCase()}
            </Badge>
          </div>

          {/* Achievement Details */}
          <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Achievement Unlocked!
          </h2>
          
          <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
            {achievement.name}
          </h3>
          
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {achievement.description}
          </p>

          {/* Points Badge */}
          <div className="flex items-center justify-center gap-2 mb-6">
            <Badge variant="secondary" className="text-lg px-4 py-2">
              <Star className="w-4 h-4 mr-1 text-yellow-500" />
              {achievement.points} points
            </Badge>
            <Badge variant="outline" className="capitalize">
              {achievement.category}
            </Badge>
          </div>

          {/* Action Buttons */}
          <div className="flex gap-3 justify-center">
            <Button onClick={onClose} variant="outline">
              Continue
            </Button>
            <Button 
              onClick={handleShare}
              className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700"
            >
              Share Achievement
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}