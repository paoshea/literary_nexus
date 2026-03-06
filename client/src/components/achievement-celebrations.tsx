import { motion, AnimatePresence } from "framer-motion";
import { useState, useEffect, useRef, useCallback } from "react";
import { Trophy, Star, Sparkles, Crown, Award, Zap, Share2, X, Copy, Check, Download } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useToast } from "@/hooks/use-toast";

export interface Achievement {
  id: string;
  name: string;
  description: string;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  pointsValue: number;
  iconName: string;
  badgeIcon?: string;
  badgeColor?: string;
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

const CONFETTI_COLORS = [
  '#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1',
  '#96CEB4', '#FFEAA7', '#DDA0DD', '#98FB98',
  '#FFA07A', '#87CEEB', '#F0E68C', '#FF69B4',
];

const CONFETTI_SHAPES = ['circle', 'rect', 'triangle'] as const;

const RichConfetti = ({ count = 80, trigger = true }: { count?: number; trigger?: boolean }) => {
  if (!trigger) return null;

  const pieces = Array.from({ length: count }, (_, i) => {
    const shape = CONFETTI_SHAPES[i % 3];
    const color = CONFETTI_COLORS[i % CONFETTI_COLORS.length];
    const size = 6 + (i % 3) * 4;
    const startX = 5 + (i * 3.7) % 90;
    const duration = 2.5 + (i % 4) * 0.5;
    const delay = (i % 10) * 0.15;
    const rotation = i % 2 === 0 ? 720 : -540;
    const drift = (i % 2 === 0 ? 1 : -1) * (20 + (i % 5) * 10);

    return { shape, color, size, startX, duration, delay, rotation, drift };
  });

  return (
    <div className="fixed inset-0 pointer-events-none z-[60] overflow-hidden">
      {pieces.map((p, i) => (
        <motion.div
          key={i}
          className="absolute"
          style={{
            left: `${p.startX}%`,
            top: '-20px',
            width: p.shape === 'rect' ? p.size * 1.5 : p.size,
            height: p.size,
            backgroundColor: p.color,
            borderRadius: p.shape === 'circle' ? '50%' : p.shape === 'rect' ? '2px' : '0',
            clipPath: p.shape === 'triangle' ? 'polygon(50% 0%, 0% 100%, 100% 100%)' : undefined,
          }}
          initial={{ y: -20, rotate: 0, opacity: 1, x: 0 }}
          animate={{
            y: typeof window !== 'undefined' ? window.innerHeight + 60 : 900,
            rotate: p.rotation,
            opacity: [1, 1, 0.8, 0],
            x: p.drift,
          }}
          transition={{
            duration: p.duration,
            delay: p.delay,
            ease: [0.25, 0.46, 0.45, 0.94],
          }}
        />
      ))}
    </div>
  );
};

const SparkleEffect = () => (
  <div className="absolute inset-0 pointer-events-none">
    {Array.from({ length: 16 }, (_, i) => (
      <motion.div
        key={i}
        className="absolute"
        style={{
          left: `${15 + (i * 23) % 70}%`,
          top: `${15 + (i * 17) % 70}%`,
        }}
        initial={{ scale: 0, opacity: 0 }}
        animate={{ scale: [0, 1, 0], opacity: [0, 1, 0] }}
        transition={{
          duration: 1.2,
          delay: (i * 0.3) % 2,
          repeat: Infinity,
          repeatDelay: 1.5 + (i % 3),
        }}
      >
        <Sparkles className="h-3 w-3 text-yellow-400" />
      </motion.div>
    ))}
  </div>
);

const TIER_GRADIENTS: Record<string, string> = {
  bronze: 'from-amber-400 via-amber-500 to-amber-700',
  silver: 'from-slate-300 via-slate-400 to-slate-600',
  gold: 'from-yellow-300 via-yellow-400 to-yellow-600',
  platinum: 'from-purple-400 via-purple-500 to-purple-700',
  diamond: 'from-cyan-300 via-blue-400 to-blue-700',
};

const TIER_BORDER: Record<string, string> = {
  bronze: 'border-amber-400',
  silver: 'border-slate-400',
  gold: 'border-yellow-400',
  platinum: 'border-purple-400',
  diamond: 'border-cyan-400',
};

const TIER_GLOW: Record<string, string> = {
  bronze: 'shadow-amber-500/60',
  silver: 'shadow-slate-400/60',
  gold: 'shadow-yellow-400/60',
  platinum: 'shadow-purple-500/60',
  diamond: 'shadow-cyan-400/60',
};

interface ShareCardProps {
  achievement: Achievement;
  onClose: () => void;
}

const ShareCard = ({ achievement, onClose }: ShareCardProps) => {
  const { toast } = useToast();
  const [copied, setCopied] = useState(false);
  const cardRef = useRef<HTMLDivElement>(null);
  const gradient = TIER_GRADIENTS[achievement.tier] || TIER_GRADIENTS.bronze;

  const shareText = `I just unlocked the "${achievement.name}" achievement on BookBridge! 📚✨ +${achievement.pointsValue} points earned.`;

  const handleCopy = async () => {
    await navigator.clipboard.writeText(shareText);
    setCopied(true);
    toast({ title: "Copied to clipboard!", description: "Share your achievement anywhere." });
    setTimeout(() => setCopied(false), 2500);
  };

  const handleTwitter = () => {
    const url = encodeURIComponent(shareText + " #BookBridge #Reading");
    window.open(`https://twitter.com/intent/tweet?text=${url}`, '_blank');
  };

  return (
    <motion.div
      className="fixed inset-0 bg-black/80 backdrop-blur-sm flex items-center justify-center z-[70]"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      onClick={onClose}
    >
      <motion.div
        className="relative w-full max-w-sm mx-4"
        initial={{ scale: 0.85, y: 30 }}
        animate={{ scale: 1, y: 0 }}
        exit={{ scale: 0.85, y: 30 }}
        transition={{ type: "spring", stiffness: 320, damping: 22 }}
        onClick={(e) => e.stopPropagation()}
      >
        <Button
          variant="ghost"
          size="sm"
          className="absolute -top-10 right-0 text-white/70 hover:text-white"
          onClick={onClose}
        >
          <X className="h-4 w-4 mr-1" /> Close
        </Button>

        <div ref={cardRef} className={`rounded-2xl overflow-hidden border-2 ${TIER_BORDER[achievement.tier]} shadow-2xl ${TIER_GLOW[achievement.tier]}`}>
          <div className={`bg-gradient-to-br ${gradient} p-8 text-center text-white relative`}>
            <SparkleEffect />
            <div className="text-xs font-semibold tracking-widest uppercase opacity-80 mb-3">
              BookBridge Achievement Unlocked
            </div>
            <motion.div
              className="text-7xl mb-4 drop-shadow-lg"
              animate={{ scale: [1, 1.06, 1], rotate: [0, 4, -4, 0] }}
              transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
            >
              {achievement.badgeIcon || '🏆'}
            </motion.div>
            <h2 className="text-2xl font-bold mb-1">{achievement.name}</h2>
            <p className="text-sm opacity-90 mb-4">{achievement.description}</p>
            <div className="flex justify-center gap-2">
              <span className="bg-white/20 rounded-full px-3 py-1 text-sm font-semibold capitalize">
                {achievement.tier} Tier
              </span>
              <span className="bg-white/20 rounded-full px-3 py-1 text-sm font-semibold">
                +{achievement.pointsValue} pts
              </span>
            </div>
          </div>

          <div className="bg-card p-4 space-y-2">
            <p className="text-xs text-center text-muted-foreground mb-3">Share your achievement</p>
            <Button className="w-full" variant="default" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4 mr-2" /> : <Copy className="h-4 w-4 mr-2" />}
              {copied ? "Copied!" : "Copy text to share"}
            </Button>
            <Button className="w-full bg-[#1DA1F2] hover:bg-[#1a91da] text-white" onClick={handleTwitter}>
              <Share2 className="h-4 w-4 mr-2" />
              Share on Twitter / X
            </Button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
};

const AchievementUnlockAnimation = ({
  achievement,
  onComplete,
}: {
  achievement: Achievement;
  onComplete: () => void;
}) => {
  const [showActions, setShowActions] = useState(false);
  const [showShareCard, setShowShareCard] = useState(false);
  const gradient = TIER_GRADIENTS[achievement.tier] || TIER_GRADIENTS.bronze;
  const border = TIER_BORDER[achievement.tier] || TIER_BORDER.bronze;
  const glow = TIER_GLOW[achievement.tier] || TIER_GLOW.bronze;

  useEffect(() => {
    const timer = setTimeout(() => setShowActions(true), 1800);
    return () => clearTimeout(timer);
  }, []);

  const getIcon = (iconName: string) => {
    const icons = { Trophy, Star, Crown, Award, Zap };
    return icons[iconName as keyof typeof icons] || Trophy;
  };

  const Icon = getIcon(achievement.iconName);

  return (
    <>
      <RichConfetti count={90} />

      <motion.div
        className="fixed inset-0 bg-black/65 backdrop-blur-sm flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="relative w-full max-w-sm mx-4"
          initial={{ scale: 0, rotateY: -180 }}
          animate={{ scale: 1, rotateY: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 22, delay: 0.15 }}
        >
          <div className={`rounded-2xl overflow-hidden border-2 ${border} shadow-2xl shadow-current ${glow}`}>
            <div className={`bg-gradient-to-br ${gradient} p-8 text-center text-white relative`}>
              <SparkleEffect />
              <motion.div
                className="text-sm font-semibold tracking-widest uppercase opacity-80 mb-3"
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.5 }}
              >
                Achievement Unlocked!
              </motion.div>

              <motion.div
                className="text-7xl mb-4 drop-shadow-xl"
                initial={{ scale: 0, rotate: -180 }}
                animate={{ scale: 1, rotate: 0 }}
                transition={{ type: "spring", stiffness: 320, damping: 18, delay: 0.7 }}
              >
                {achievement.badgeIcon || (
                  <div className={`w-20 h-20 mx-auto bg-white/20 rounded-full flex items-center justify-center`}>
                    <Icon className="h-10 w-10 text-white" />
                  </div>
                )}
              </motion.div>

              <motion.div
                initial={{ y: 20, opacity: 0 }}
                animate={{ y: 0, opacity: 1 }}
                transition={{ delay: 1.1 }}
              >
                <h3 className="text-2xl font-bold mb-1">{achievement.name}</h3>
                <p className="text-sm opacity-90 mb-3">{achievement.description}</p>
                <div className="flex justify-center gap-2">
                  <span className="bg-white/20 rounded-full px-3 py-1 text-sm font-semibold capitalize">
                    {achievement.tier} Tier
                  </span>
                  <span className="bg-white/20 rounded-full px-3 py-1 text-sm font-semibold">
                    +{achievement.pointsValue} pts
                  </span>
                </div>
              </motion.div>
            </div>

            <AnimatePresence>
              {showActions && (
                <motion.div
                  className="bg-card p-4 flex gap-2"
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  transition={{ duration: 0.3 }}
                >
                  <Button
                    className="flex-1"
                    variant="default"
                    onClick={() => setShowShareCard(true)}
                  >
                    <Share2 className="h-4 w-4 mr-2" />
                    Share
                  </Button>
                  <Button
                    className="flex-1"
                    variant="outline"
                    onClick={onComplete}
                  >
                    <X className="h-4 w-4 mr-2" />
                    Dismiss
                  </Button>
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </motion.div>

      <AnimatePresence>
        {showShareCard && (
          <ShareCard achievement={achievement} onClose={() => setShowShareCard(false)} />
        )}
      </AnimatePresence>
    </>
  );
};

const LevelUpAnimation = ({
  level,
  points,
  onComplete,
}: {
  level: number;
  points: number;
  onComplete: () => void;
}) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3500);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <>
      <RichConfetti count={120} />
      <motion.div
        className="fixed inset-0 bg-gradient-to-br from-purple-700/85 to-blue-700/85 backdrop-blur-sm flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        <motion.div
          className="text-center text-white px-8"
          initial={{ scale: 0.6, y: 60 }}
          animate={{ scale: 1, y: 0 }}
          transition={{ type: "spring", stiffness: 280, damping: 20 }}
        >
          <motion.div
            className="text-6xl font-black mb-4 leading-none"
            initial={{ scale: 0 }}
            animate={{ scale: [0, 1.15, 1] }}
            transition={{ delay: 0.2, duration: 0.7 }}
          >
            LEVEL UP!
          </motion.div>

          <motion.div
            className="w-28 h-28 mx-auto mb-6 bg-white/20 rounded-full flex items-center justify-center border-4 border-white/50 shadow-2xl"
            initial={{ opacity: 0, rotate: -180, scale: 0 }}
            animate={{ opacity: 1, rotate: 0, scale: 1 }}
            transition={{ delay: 0.7, type: "spring", stiffness: 300 }}
          >
            <span className="text-5xl font-black">{level}</span>
          </motion.div>

          <motion.div
            className="text-2xl mb-2"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1 }}
          >
            You reached Level {level}
          </motion.div>

          <motion.div
            className="text-lg opacity-80"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 1.4 }}
          >
            +{points} bonus points awarded!
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 2.0 }}
          >
            <Button
              variant="outline"
              className="mt-8 bg-white/10 border-white/30 text-white hover:bg-white/20"
              onClick={onComplete}
            >
              <X className="h-4 w-4 mr-2" /> Dismiss
            </Button>
          </motion.div>
        </motion.div>
      </motion.div>
    </>
  );
};

const StreakMilestoneAnimation = ({
  streak,
  message,
  onComplete,
}: {
  streak: number;
  message: string;
  onComplete: () => void;
}) => {
  useEffect(() => {
    const timer = setTimeout(onComplete, 3000);
    return () => clearTimeout(timer);
  }, [onComplete]);

  return (
    <motion.div
      className="fixed inset-0 bg-gradient-to-br from-orange-600/85 to-red-600/85 backdrop-blur-sm flex items-center justify-center z-50"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
    >
      <motion.div
        className="text-center text-white px-8"
        initial={{ scale: 0.85, rotate: -8 }}
        animate={{ scale: 1, rotate: 0 }}
        transition={{ type: "spring", stiffness: 300 }}
      >
        <motion.div
          className="text-7xl mb-4"
          initial={{ scale: 0 }}
          animate={{ scale: [0, 1.2, 1] }}
          transition={{ delay: 0.2 }}
        >
          🔥
        </motion.div>

        <motion.div
          className="text-4xl font-bold mb-2"
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          {streak} Day Streak!
        </motion.div>

        <motion.div
          className="text-lg opacity-90"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
        >
          {message}
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export const AchievementCelebration = ({ event, onComplete }: AchievementCelebrationProps) => {
  if (!event) return null;

  return (
    <AnimatePresence>
      {event.type === 'achievement_unlock' && event.achievement && (
        <AchievementUnlockAnimation
          key="achievement"
          achievement={event.achievement}
          onComplete={onComplete}
        />
      )}

      {event.type === 'level_up' && event.level != null && event.points != null && (
        <LevelUpAnimation
          key="levelup"
          level={event.level}
          points={event.points}
          onComplete={onComplete}
        />
      )}

      {event.type === 'streak_milestone' && event.streak != null && event.message && (
        <StreakMilestoneAnimation
          key="streak"
          streak={event.streak}
          message={event.message}
          onComplete={onComplete}
        />
      )}
    </AnimatePresence>
  );
};

export const AnimatedProgressBar = ({
  value,
  max,
  onMilestone,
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
      const prevPct = (previousValue / max) * 100;
      const newPct = (value / max) * 100;
      milestones.forEach((m) => {
        if (prevPct < m && newPct >= m) onMilestone?.(m);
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
        <motion.div
          className="absolute right-0 top-1/2 -translate-y-1/2"
          animate={{ scale: [1, 1.5, 1], opacity: [0.5, 1, 0.5] }}
          transition={{ duration: 1, repeat: Infinity }}
        >
          <div className="w-2 h-2 bg-white rounded-full" />
        </motion.div>
      </motion.div>
    </div>
  );
};

export const MicroCelebration = ({
  trigger,
  children,
}: {
  trigger: boolean;
  children: React.ReactNode;
}) => (
  <motion.div
    animate={trigger ? { scale: [1, 1.1, 1], rotateZ: [0, 5, -5, 0] } : {}}
    transition={{ duration: 0.3 }}
  >
    {children}
  </motion.div>
);
