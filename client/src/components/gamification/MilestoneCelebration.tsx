import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { PenTool, BookOpen, Users, Target, TrendingUp, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Milestone {
  id: string;
  type: 'writing' | 'reading' | 'community' | 'streak';
  category: string;
  title: string;
  description: string;
  value: number;
  unit: string;
  previousValue?: number;
  nextMilestone?: {
    value: number;
    title: string;
  };
}

interface MilestoneCelebrationProps {
  milestone: Milestone;
  isVisible: boolean;
  onClose: () => void;
  onShare?: () => void;
}

const milestoneColors = {
  writing: { primary: '#8B5CF6', secondary: '#A78BFA', confetti: '#8B5CF6' },
  reading: { primary: '#10B981', secondary: '#6EE7B7', confetti: '#10B981' },
  community: { primary: '#F59E0B', secondary: '#FCD34D', confetti: '#F59E0B' },
  streak: { primary: '#EF4444', secondary: '#FCA5A5', confetti: '#EF4444' }
};

const milestoneIcons = {
  writing: PenTool,
  reading: BookOpen,
  community: Users,
  streak: Calendar
};

const milestoneGradients = {
  writing: 'from-purple-400 to-purple-600',
  reading: 'from-emerald-400 to-emerald-600',
  community: 'from-amber-400 to-amber-600',
  streak: 'from-red-400 to-red-600'
};

export function MilestoneCelebration({ 
  milestone, 
  isVisible, 
  onClose, 
  onShare 
}: MilestoneCelebrationProps) {
  const [showCard, setShowCard] = useState(false);
  const [animationPhase, setAnimationPhase] = useState<'enter' | 'celebrate' | 'progress' | 'exit'>('enter');
  const [numberAnimation, setNumberAnimation] = useState(milestone.previousValue || 0);

  const milestoneColor = milestoneColors[milestone.type];
  const MilestoneIcon = milestoneIcons[milestone.type];

  const triggerMilestoneConfetti = () => {
    const colors = [milestoneColor.confetti, milestoneColor.secondary, '#FFFFFF'];
    
    switch (milestone.type) {
      case 'writing':
        // Typewriter-style confetti burst
        confetti({
          particleCount: 80,
          spread: 70,
          origin: { y: 0.6 },
          colors,
          shapes: ['circle', 'square']
        });
        break;
        
      case 'reading':
        // Book pages falling effect
        for (let i = 0; i < 3; i++) {
          setTimeout(() => {
            confetti({
              particleCount: 30,
              spread: 50,
              origin: { y: 0.4 },
              colors,
              gravity: 0.8,
              drift: Math.random() * 2 - 1
            });
          }, i * 200);
        }
        break;
        
      case 'community':
        // Community celebration - multiple bursts
        const positions = [{ x: 0.2 }, { x: 0.5 }, { x: 0.8 }];
        positions.forEach((pos, i) => {
          setTimeout(() => {
            confetti({
              particleCount: 40,
              spread: 45,
              origin: { ...pos, y: 0.6 },
              colors
            });
          }, i * 150);
        });
        break;
        
      case 'streak':
        // Streak fire effect
        const end = Date.now() + 2000;
        (function frame() {
          confetti({
            particleCount: 3,
            angle: 90,
            spread: 30,
            origin: { x: 0.5, y: 0.8 },
            colors: ['#EF4444', '#F97316', '#FBBF24'],
            startVelocity: 20,
            gravity: 0.5
          });

          if (Date.now() < end) {
            requestAnimationFrame(frame);
          }
        }());
        break;
    }
  };

  const animateNumber = (start: number, end: number, duration: number) => {
    const startTime = Date.now();
    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const current = Math.floor(start + (end - start) * progress);
      setNumberAnimation(current);
      
      if (progress < 1) {
        requestAnimationFrame(animate);
      }
    };
    animate();
  };

  useEffect(() => {
    if (isVisible) {
      setAnimationPhase('enter');
      setShowCard(true);
      setNumberAnimation(milestone.previousValue || 0);
      
      // Trigger confetti celebration
      setTimeout(() => {
        setAnimationPhase('celebrate');
        triggerMilestoneConfetti();
      }, 600);
      
      // Start number animation
      setTimeout(() => {
        setAnimationPhase('progress');
        animateNumber(milestone.previousValue || 0, milestone.value, 1500);
      }, 1200);
    } else {
      setAnimationPhase('exit');
      setTimeout(() => {
        setShowCard(false);
      }, 500);
    }
  }, [isVisible, milestone.previousValue, milestone.value]);

  if (!showCard) return null;

  const progressToNext = milestone.nextMilestone 
    ? ((milestone.value - (milestone.previousValue || 0)) / (milestone.nextMilestone.value - (milestone.previousValue || 0))) * 100
    : 100;

  return (
    <div className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-600 ${
      animationPhase === 'enter' ? 'opacity-0 scale-95' :
      animationPhase === 'exit' ? 'opacity-0 scale-105' :
      'opacity-100 scale-100'
    }`}>
      {/* Backdrop */}
      <div 
        className="absolute inset-0 bg-black/50 backdrop-blur-sm"
        onClick={onClose}
      />
      
      {/* Milestone Card */}
      <Card className={`relative max-w-md w-full mx-auto transform transition-all duration-700 ${
        animationPhase === 'enter' ? 'translate-y-8 rotate-2' :
        animationPhase === 'celebrate' ? 'translate-y-0 rotate-0 scale-105' :
        animationPhase === 'progress' ? 'translate-y-0 rotate-0 scale-100' :
        'translate-y-4 rotate-1'
      }`}>
        <div className={`absolute inset-0 bg-gradient-to-br ${milestoneGradients[milestone.type]} opacity-20 rounded-lg`} />
        
        <CardContent className="p-8 text-center relative">
          {/* Milestone Icon */}
          <div className="relative mb-6">
            <div 
              className={`w-20 h-20 mx-auto rounded-full flex items-center justify-center shadow-xl transition-all duration-500 ${
                animationPhase === 'celebrate' ? 'animate-pulse' : ''
              }`}
              style={{ 
                background: `linear-gradient(135deg, ${milestoneColor.primary}, ${milestoneColor.secondary})`,
                boxShadow: `0 8px 32px ${milestoneColor.primary}40`
              }}
            >
              <MilestoneIcon className="w-10 h-10 text-white" />
            </div>
            
            {/* Achievement indicator */}
            <div className="absolute -top-2 -right-2 w-8 h-8 bg-yellow-400 rounded-full flex items-center justify-center">
              <Target className="w-4 h-4 text-yellow-800" />
            </div>
          </div>

          {/* Milestone Details */}
          <h2 className="text-2xl font-bold mb-2 bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Milestone Reached!
          </h2>
          
          <h3 className="text-xl font-semibold mb-3 text-gray-900 dark:text-gray-100">
            {milestone.title}
          </h3>
          
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            {milestone.description}
          </p>

          {/* Number Display */}
          <div className="mb-6">
            <div className={`text-4xl font-bold bg-gradient-to-r ${milestoneGradients[milestone.type]} bg-clip-text text-transparent mb-2`}>
              {numberAnimation.toLocaleString()} {milestone.unit}
            </div>
            {milestone.previousValue && (
              <p className="text-sm text-gray-500">
                Previously: {milestone.previousValue.toLocaleString()} {milestone.unit}
              </p>
            )}
          </div>

          {/* Category Badge */}
          <Badge 
            variant="secondary" 
            className={`mb-6 bg-gradient-to-r ${milestoneGradients[milestone.type]} text-white border-0 capitalize`}
          >
            {milestone.category} Milestone
          </Badge>

          {/* Next Milestone Preview */}
          {milestone.nextMilestone && (
            <div className="mb-6 p-4 bg-gray-50 dark:bg-gray-800 rounded-lg">
              <h4 className="text-sm font-medium text-gray-700 dark:text-gray-300 mb-2 flex items-center gap-2">
                <TrendingUp className="w-4 h-4" />
                Next: {milestone.nextMilestone.title}
              </h4>
              <div className="flex justify-between text-xs text-gray-500 mb-1">
                <span>{milestone.value} {milestone.unit}</span>
                <span>{milestone.nextMilestone.value} {milestone.unit}</span>
              </div>
              <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                <div 
                  className={`bg-gradient-to-r ${milestoneGradients[milestone.type]} h-2 rounded-full transition-all duration-1000`}
                  style={{ width: `${Math.min(progressToNext, 100)}%` }}
                />
              </div>
            </div>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 justify-center">
            <Button onClick={onClose} variant="outline">
              Continue
            </Button>
            <Button 
              onClick={() => onShare ? onShare() : handleDefaultShare()}
              className={`bg-gradient-to-r ${milestoneGradients[milestone.type]} hover:opacity-90`}
            >
              Share Milestone
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );

  function handleDefaultShare() {
    const shareText = `🎯 Just reached a new milestone on BookBridge: ${milestone.title}! ${milestone.value} ${milestone.unit} and counting!`;
    if (navigator.share) {
      navigator.share({
        title: 'Milestone Achieved!',
        text: shareText,
        url: window.location.origin
      });
    } else {
      navigator.clipboard.writeText(shareText);
    }
  }
}