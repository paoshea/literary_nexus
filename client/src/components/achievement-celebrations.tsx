import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect } from "react";
import { Trophy, Star, Sparkles, Crown, Award, Zap } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  pointsValue: number;
  iconName: string;
}

export interface CelebrationEvent {
  type: 'achievement_unlock' | 'level_up' | 'streak_milestone' | 'goal_complete';
  achievement?: Achievement;
  level?: number;
  streak?: number;
  points?: number;
  message?: string;
}

interface AchievementCelebrationProps {
  event: CelebrationEvent | null;
  onComplete: () => void;
}

// Confetti component
const Confetti = ({ count = 50 }: { count?: number }) => {
  return (
    <div className="fixed inset-0 pointer-events-none z-50">
      {Array.from({ length: count }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute w-2 h-2 rounded-full"
          style={{
            backgroundColor: ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'][i % 6],
            left: `${Math.random() * 100}%`,
            top: '-10px'
          }}
          initial={{ y: -10, rotate: 0, opacity: 1 }}
          animate={{ 
            y: window.innerHeight + 100,
            rotate: 360 * (Math.random() > 0.5 ? 1 : -1),
            opacity: 0
          }}
          transition={{
            duration: 3 + Math.random() * 2,
            delay: Math.random() * 2,
            ease: "easeOut"
          }}
        />
      ))}
    </div>
  );
};

// Sparkle effect component
const SparkleEffect = () => {
  return (
    <div className="absolute inset-0 pointer-events-none">
      {Array.from({ length: 20 }).map((_, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{
            left: `${20 + Math.random() * 60}%`,
            top: `${20 + Math.random() * 60}%`
          }}
          initial={{ scale: 0, rotate: 0, opacity: 0 }}
          animate={{ 
            scale: [0, 1, 0],
            rotate: 180,
            opacity: [0, 1, 0]
          }}
          transition={{
            duration: 1.5,
            delay: Math.random() * 1,
            repeat: Infinity,
            repeatDelay: 2 + Math.random() * 3
          }}
        >
          <Sparkles className="h-4 w-4 text-yellow-400" />
        </motion.div>
      ))}
    </div>
  );
};

// Achievement unlock animation
const AchievementUnlockAnimation = ({ achievement, onComplete }: { 
  achievement: Achievement; 
  onComplete: () => void; 
}) => {
  const getIcon = (iconName: string) => {
    const icons = { Trophy, Star, Crown, Award, Zap };
    return icons[iconName as keyof typeof icons] || Trophy;
  };

  const getTierColor = (tier: string) => {
    const colors = {
      bronze: 'from-amber-400 to-amber-600',
      silver: 'from-gray-400 to-gray-600',
      gold: 'from-yellow-400 to-yellow-600',
      platinum: 'from-purple-400 to-purple-600',
      diamond: 'from-blue-400 to-blue-600'
    };
    return colors[tier as keyof typeof colors] || colors.bronze;
  };

  const Icon = getIcon(achievement.iconName);

  useEffect(() => {
    const timer = setTimeout(onComplete, 4000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 bg-black/60 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Confetti count={75} />
      
      <motion.div
        className="relative"
        initial={{ scale: 0, rotateY: -180 }}
        animate={{ scale: 1, rotateY: 0 }}
        transition={{ 
          type: "spring", 
          stiffness: 300, 
          damping: 20,
          delay: 0.2 
        }}
      >
        <Card className="w-80 mx-4 overflow-hidden border-2 border-yellow-400 shadow-2xl">
          <div className={`absolute inset-0 bg-gradient-to-br ${getTierColor(achievement.tier)} opacity-20`} />
          <SparkleEffect />
          
          <CardContent className="p-8 text-center relative">
            <motion.div
              className="text-yellow-400 mb-4"
              initial={{ scale: 0 }}
              animate={{ scale: 1 }}
              transition={{ 
                type: "spring", 
                stiffness: 400, 
                delay: 0.5 
              }}
            >
              <h2 className="text-2xl font-bold mb-2">Achievement Unlocked!</h2>
            </motion.div>

            <motion.div
              className={`w-20 h-20 mx-auto mb-4 bg-gradient-to-br ${getTierColor(achievement.tier)} rounded-full flex items-center justify-center shadow-lg`}
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ 
                type: "spring", 
                stiffness: 300, 
                delay: 0.8 
              }}
            >
              <Icon className="h-10 w-10 text-white" />
            </motion.div>

            <motion.div
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 1.1 }}
            >
              <h3 className="text-xl font-bold mb-2">{achievement.name}</h3>
              <p className="text-muted-foreground mb-4">{achievement.description}</p>
              
              <div className="flex justify-center gap-2">
                <Badge className={`bg-gradient-to-r ${getTierColor(achievement.tier)} text-white`}>
                  {achievement.tier.charAt(0).toUpperCase() + achievement.tier.slice(1)}
                </Badge>
                <Badge variant="outline">
                  +{achievement.pointsValue} points
                </Badge>
              </div>
            </motion.div>
          </CardContent>
        </Card>
      </motion.div>
    </motion.div>
  );
};

// Level up animation
const LevelUpAnimation = ({ level, points, onComplete }: { 
  level: number; 
  points: number; 
  onComplete: () => void; 
}) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 bg-gradient-to-br from-purple-600/80 to-blue-600/80 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <Confetti count={100} />
      
      <motion.div
        className="text-center text-white"
        initial={{ scale: 0.5, y: 50 }}
        animate={{ scale: 1, y: 0 }}
        transition={{ type: "spring", stiffness: 300, damping: 20 }}
      >
        <motion.div
          className="text-8xl font-bold mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 1] }}
          transition={{ delay: 0.2, duration: 0.6 }}
        >
          LEVEL UP!
        </motion.div>
        
        <motion.div
          className="text-4xl mb-2"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.8 }}
        >
          Level {level}
        </motion.div>
        
        <motion.div
          className="text-xl"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.2 }}
        >
          +{points} bonus points!
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

// Streak milestone animation
const StreakMilestoneAnimation = ({ streak, message, onComplete }: { 
  streak: number; 
  message: string; 
  onComplete: () => void; 
}) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 2500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 bg-gradient-to-br from-orange-500/80 to-red-500/80 flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="text-center text-white"
        initial={{ scale: 0.8, rotate: -10 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <motion.div
          className="text-6xl mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.1, 1] }}
          transition={{ delay: 0.2 }}
        >
          🔥
        </motion.div>
        
        <motion.div
          className="text-3xl font-bold mb-2"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.4 }}
        >
          {streak} Day Streak!
        </motion.div>
        
        <motion.div
          className="text-lg"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
        >
          {message}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

// Main celebration component
export const AchievementCelebration = ({ event, onComplete }: AchievementCelebrationProps) => {
  if (!event) return null;

  return (
    <AnimatePresence>
      {event.type === 'achievement_unlock' && event.achievement && (
        <AchievementUnlockAnimation 
          achievement={event.achievement} 
          onComplete={onComplete} 
        />
      )}
      
      {event.type === 'level_up' && event.level && event.points && (
        <LevelUpAnimation 
          level={event.level} 
          points={event.points} 
          onComplete={onComplete} 
        />
      )}
      
      {event.type === 'streak_milestone' && event.streak && event.message && (
        <StreakMilestoneAnimation 
          streak={event.streak} 
          message={event.message} 
          onComplete={onComplete} 
        />
      )}
    </AnimatePresence>
  );
};

// Progress bar with celebration animation
export const AnimatedProgressBar = ({ 
  value, 
  max, 
  onMilestone 
}: { 
  value: number; 
  max: number; 
  onMilestone?: (milestone: number) => void; 
}) => {
  const [previousValue, setPreviousValue] = useState(value);
  const percentage = Math.min((value / max) * 100, 100);
  
  useEffect(() => {
    if (value > previousValue) {
      const milestones = [25, 50, 75, 100];
      const prevPercentage = (previousValue / max) * 100;
      const newPercentage = (value / max) * 100;
      
      milestones.forEach(milestone => {
        if (prevPercentage < milestone && newPercentage >= milestone) {
          onMilestone?.(milestone);
        }
      });
    }
    setPreviousValue(value);
  }, [value, previousValue, max, onMilestone]);

  return (
    <div className="relative w-full h-2 bg-gray-200 rounded-full overflow-hidden">
      <motion.div
        className="h-full bg-gradient-to-r from-blue-500 to-purple-500 rounded-full relative"
        initial={{ width: `${(previousValue / max) * 100}%` }}
        animate={{ width: `${percentage}%` }}
        transition={{ duration: 0.8, ease: "easeOut" }}
      >
        {/* Sparkle effect on progress bar */}
        <motion.div
          className="absolute right-0 top-1/2 transform -translate-y-1/2"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <div className="w-2 h-2 bg-white rounded-full" />
        </motion.div>
      </motion.div>
    </div>
  );
};

// Micro celebration for small achievements
export const MicroCelebration = ({ 
  trigger, 
  children 
}: { 
  trigger: boolean; 
  children: React.ReactNode; 
}) => {
  return (
    <motion.div
      animate={trigger ? { 
        scale: [1, 1.1, 1], 
        rotateZ: [0, 5, -5, 0] 
      } : {}}
      transition={{ duration: 0.3 }}
    >
      {children}
    </motion.div>
  );
};