import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Trophy, Star, X, Share2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Achievement {
  id: number;
  achievementType: string;
  title: string;
  description: string;
  pointsAwarded: number;
  badgeColor: string;
  unlockedAt: Date;
}

interface AchievementNotificationProps {
  achievements: Achievement[];
  onDismiss: () => void;
  onShare?: (achievement: Achievement) => void;
}

export function AchievementNotification({ 
  achievements, 
  onDismiss, 
  onShare 
}: AchievementNotificationProps) {
  const [currentIndex, setCurrentIndex] = useState(0);
  const { toast } = useToast();

  useEffect(() => {
    if (achievements.length === 0) return;

    const timer = setTimeout(() => {
      if (currentIndex < achievements.length - 1) {
        setCurrentIndex(currentIndex + 1);
      } else {
        // Auto-dismiss after showing all achievements
        setTimeout(() => {
          onDismiss();
        }, 3000);
      }
    }, 4000);

    return () => clearTimeout(timer);
  }, [currentIndex, achievements.length, onDismiss]);

  if (achievements.length === 0) return null;

  const currentAchievement = achievements[currentIndex];

  const handleShare = () => {
    if (onShare) {
      onShare(currentAchievement);
    } else {
      // Default sharing behavior
      const shareText = `🏆 Just unlocked "${currentAchievement.title}" in collaborative writing! ${currentAchievement.description}`;
      
      if (navigator.share) {
        navigator.share({
          title: 'Achievement Unlocked!',
          text: shareText,
          url: window.location.origin + '/collaboration-rewards'
        });
      } else {
        navigator.clipboard.writeText(shareText);
        toast({
          title: "Copied to clipboard",
          description: "Achievement details copied for sharing!",
        });
      }
    }
  };

  const getAchievementIcon = (type: string) => {
    switch (type) {
      case 'first_collaboration':
        return <Star className="h-8 w-8" />;
      case 'chapter_master':
        return <Trophy className="h-8 w-8" />;
      default:
        return <Trophy className="h-8 w-8" />;
    }
  };

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, scale: 0.8, y: 50 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.8, y: -50 }}
        className="fixed top-4 right-4 z-50 max-w-sm"
      >
        <Card className="bg-gradient-to-r from-yellow-400 via-orange-500 to-red-500 text-white shadow-2xl border-0">
          <div className="p-6 relative">
            <Button
              variant="ghost"
              size="sm"
              onClick={onDismiss}
              className="absolute top-2 right-2 text-white hover:bg-white/20"
            >
              <X className="h-4 w-4" />
            </Button>

            <div className="flex items-center space-x-4 mb-4">
              <motion.div
                initial={{ rotate: 0 }}
                animate={{ rotate: 360 }}
                transition={{ duration: 1, ease: "easeInOut" }}
                className="p-3 bg-white/20 rounded-full text-white"
                style={{ backgroundColor: currentAchievement.badgeColor + '40' }}
              >
                {getAchievementIcon(currentAchievement.achievementType)}
              </motion.div>
              
              <div className="flex-1">
                <motion.h3
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="text-lg font-bold text-white"
                >
                  Achievement Unlocked!
                </motion.h3>
                <motion.p
                  initial={{ x: -20, opacity: 0 }}
                  animate={{ x: 0, opacity: 1 }}
                  transition={{ delay: 0.3 }}
                  className="text-sm text-white/90"
                >
                  {currentAchievement.title}
                </motion.p>
              </div>
            </div>

            <motion.p
              initial={{ y: 20, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.4 }}
              className="text-sm text-white/80 mb-4"
            >
              {currentAchievement.description}
            </motion.p>

            <div className="flex items-center justify-between">
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: "spring" }}
              >
                <Badge className="bg-white/20 text-white border-white/30">
                  +{currentAchievement.pointsAwarded} points
                </Badge>
              </motion.div>

              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className="text-white hover:bg-white/20"
              >
                <Share2 className="h-4 w-4 mr-2" />
                Share
              </Button>
            </div>

            {achievements.length > 1 && (
              <div className="mt-4 flex justify-center space-x-1">
                {achievements.map((_, index) => (
                  <div
                    key={index}
                    className={`h-2 w-2 rounded-full transition-colors ${
                      index === currentIndex ? 'bg-white' : 'bg-white/40'
                    }`}
                  />
                ))}
              </div>
            )}
          </div>
        </Card>
      </motion.div>
    </AnimatePresence>
  );
}