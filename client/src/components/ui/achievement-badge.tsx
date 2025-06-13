import { useState, useEffect } from "react";
import { Badge } from "./badge";
import { Button } from "./button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "./card";
import { Progress } from "./progress";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";
import { Trophy, Star, Crown, Zap, Target, Book, Users, Clock, Award, Sparkles } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface Achievement {
  id: string;
  name: string;
  description: string;
  category: 'milestone' | 'consistency' | 'productivity' | 'community';
  type: 'writing' | 'reading' | 'social';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  iconName: string;
  colorScheme: string;
  pointsValue: number;
  isCompleted: boolean;
  progress: number;
  progressRequired: number;
  completedAt?: Date;
}

interface AchievementBadgeProps {
  achievement: Achievement;
  size?: 'sm' | 'md' | 'lg';
  showProgress?: boolean;
  onClick?: () => void;
  celebrationTriggered?: boolean;
}

const TIER_COLORS = {
  bronze: "from-amber-600 to-orange-700",
  silver: "from-gray-400 to-gray-600", 
  gold: "from-yellow-400 to-yellow-600",
  platinum: "from-purple-400 to-purple-600",
  diamond: "from-cyan-400 to-blue-600"
};

const TIER_ICONS = {
  bronze: Trophy,
  silver: Star,
  gold: Crown,
  platinum: Zap,
  diamond: Sparkles
};

const CATEGORY_ICONS = {
  milestone: Target,
  consistency: Clock,
  productivity: Book,
  community: Users
};

export function AchievementBadge({ 
  achievement, 
  size = 'md', 
  showProgress = true,
  onClick,
  celebrationTriggered = false
}: AchievementBadgeProps) {
  const [showCelebration, setShowCelebration] = useState(false);
  
  useEffect(() => {
    if (celebrationTriggered && achievement.isCompleted) {
      setShowCelebration(true);
      const timer = setTimeout(() => setShowCelebration(false), 3000);
      return () => clearTimeout(timer);
    }
  }, [celebrationTriggered, achievement.isCompleted]);

  const TierIcon = TIER_ICONS[achievement.tier];
  const CategoryIcon = CATEGORY_ICONS[achievement.category];
  
  const progressPercentage = (achievement.progress / achievement.progressRequired) * 100;
  
  const badgeClasses = {
    sm: "h-8 w-8 text-xs",
    md: "h-12 w-12 text-sm",
    lg: "h-16 w-16 text-base"
  };

  return (
    <TooltipProvider>
      <div className="relative">
        <AnimatePresence>
          {showCelebration && (
            <motion.div
              initial={{ scale: 0, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0, opacity: 0 }}
              className="absolute inset-0 pointer-events-none z-10"
            >
              <div className="absolute inset-0 rounded-full bg-gradient-to-r from-yellow-400 to-orange-500 animate-ping opacity-75" />
              <motion.div
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: 2 }}
                className="absolute inset-0 flex items-center justify-center"
              >
                <Sparkles className="h-8 w-8 text-yellow-500" />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>

        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              variant="ghost"
              className={`relative ${badgeClasses[size]} p-0 rounded-full transition-all hover:scale-110 ${
                achievement.isCompleted ? 'shadow-md' : 'opacity-60'
              }`}
              onClick={onClick}
            >
              <div className={`absolute inset-0 rounded-full bg-gradient-to-r ${TIER_COLORS[achievement.tier]} ${
                achievement.isCompleted ? 'opacity-100' : 'opacity-30'
              }`} />
              
              <div className="relative z-10 text-white">
                {achievement.isCompleted ? (
                  <TierIcon className="h-1/2 w-1/2" />
                ) : (
                  <CategoryIcon className="h-1/2 w-1/2" />
                )}
              </div>

              {!achievement.isCompleted && showProgress && (
                <div className="absolute -bottom-1 left-1/2 transform -translate-x-1/2">
                  <div className="w-8 h-1 bg-gray-200 rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-blue-500 transition-all duration-300"
                      style={{ width: `${progressPercentage}%` }}
                    />
                  </div>
                </div>
              )}
            </Button>
          </TooltipTrigger>
          <TooltipContent side="top" className="max-w-xs">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <TierIcon className="h-4 w-4" />
                <span className="font-semibold">{achievement.name}</span>
                <Badge variant="outline" className={`text-xs bg-gradient-to-r ${TIER_COLORS[achievement.tier]} text-white border-none`}>
                  {achievement.tier.toUpperCase()}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{achievement.description}</p>
              <div className="flex items-center justify-between text-xs">
                <span>{achievement.pointsValue} points</span>
                {!achievement.isCompleted && (
                  <span>{achievement.progress}/{achievement.progressRequired}</span>
                )}
              </div>
              {achievement.completedAt && (
                <p className="text-xs text-green-600">
                  Completed {new Date(achievement.completedAt).toLocaleDateString()}
                </p>
              )}
            </div>
          </TooltipContent>
        </Tooltip>
      </div>
    </TooltipProvider>
  );
}

interface AchievementCardProps {
  achievement: Achievement;
  onCelebrate?: () => void;
}

export function AchievementCard({ achievement, onCelebrate }: AchievementCardProps) {
  const TierIcon = TIER_ICONS[achievement.tier];
  const CategoryIcon = CATEGORY_ICONS[achievement.category];
  const progressPercentage = (achievement.progress / achievement.progressRequired) * 100;

  return (
    <Card className={`transition-all hover:shadow-md ${
      achievement.isCompleted ? 'border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/10' : ''
    }`}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            <div className={`h-10 w-10 rounded-full bg-gradient-to-r ${TIER_COLORS[achievement.tier]} flex items-center justify-center`}>
              {achievement.isCompleted ? (
                <TierIcon className="h-5 w-5 text-white" />
              ) : (
                <CategoryIcon className="h-5 w-5 text-white" />
              )}
            </div>
            <div>
              <CardTitle className="text-base">{achievement.name}</CardTitle>
              <div className="flex items-center gap-2 mt-1">
                <Badge variant="outline" className={`text-xs bg-gradient-to-r ${TIER_COLORS[achievement.tier]} text-white border-none`}>
                  {achievement.tier.toUpperCase()}
                </Badge>
                <Badge variant="secondary" className="text-xs">
                  {achievement.pointsValue} pts
                </Badge>
              </div>
            </div>
          </div>
          {achievement.isCompleted && (
            <Badge variant="default" className="bg-green-500">
              <Award className="h-3 w-3 mr-1" />
              Completed
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <CardDescription className="mb-3">{achievement.description}</CardDescription>
        
        {!achievement.isCompleted && (
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Progress</span>
              <span>{achievement.progress}/{achievement.progressRequired}</span>
            </div>
            <Progress value={progressPercentage} className="h-2" />
            <p className="text-xs text-muted-foreground">
              {progressPercentage.toFixed(0)}% complete
            </p>
          </div>
        )}
        
        {achievement.completedAt && (
          <div className="flex items-center justify-between text-sm text-green-600 mt-3">
            <span>Completed on {new Date(achievement.completedAt).toLocaleDateString()}</span>
            {onCelebrate && (
              <Button variant="ghost" size="sm" onClick={onCelebrate}>
                <Sparkles className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

interface AchievementGridProps {
  achievements: Achievement[];
  onAchievementClick?: (achievement: Achievement) => void;
  showCompleted?: boolean;
  maxDisplay?: number;
}

export function AchievementGrid({ 
  achievements, 
  onAchievementClick,
  showCompleted = true,
  maxDisplay
}: AchievementGridProps) {
  const filteredAchievements = showCompleted 
    ? achievements 
    : achievements.filter(a => !a.isCompleted);
    
  const displayedAchievements = maxDisplay 
    ? filteredAchievements.slice(0, maxDisplay)
    : filteredAchievements;

  return (
    <div className="grid grid-cols-4 sm:grid-cols-6 md:grid-cols-8 lg:grid-cols-10 gap-3">
      {displayedAchievements.map((achievement) => (
        <AchievementBadge
          key={achievement.id}
          achievement={achievement}
          size="md"
          onClick={() => onAchievementClick?.(achievement)}
        />
      ))}
    </div>
  );
}