import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { 
  Calendar, 
  Trophy, 
  Star, 
  Flame, 
  Target, 
  Award, 
  Zap, 
  BookOpen, 
  PenTool,
  Crown,
  Gem,
  Gift
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { ConfettiBurst, useConfettiOnMilestone } from "./confetti-burst";
import { SparkleEffect } from "./sparkle-effect";
import { apiRequest } from "@/lib/queryClient";

interface WritingStreak {
  currentStreak: number;
  longestStreak: number;
  lastWritingDate: string;
  totalWritingDays: number;
  weeklyGoal: number;
  weeklyProgress: number;
}

interface Reward {
  id: string;
  type: 'badge' | 'title' | 'feature' | 'cosmetic';
  name: string;
  description: string;
  icon: string;
  rarity: 'common' | 'rare' | 'epic' | 'legendary';
  requirement: {
    type: 'streak' | 'words' | 'days' | 'projects';
    value: number;
    description: string;
  };
  unlocked: boolean;
  unlockedAt?: string;
}

interface Milestone {
  id: string;
  title: string;
  description: string;
  type: 'streak' | 'words' | 'completion';
  threshold: number;
  reward?: Reward;
  achieved: boolean;
  progress: number;
}

const streakRewards: Reward[] = [
  {
    id: 'streak_3',
    type: 'badge',
    name: 'Getting Started',
    description: 'Write for 3 consecutive days',
    icon: '🌱',
    rarity: 'common',
    requirement: { type: 'streak', value: 3, description: '3-day writing streak' },
    unlocked: false
  },
  {
    id: 'streak_7',
    type: 'badge',
    name: 'Weekly Warrior',
    description: 'Write for 7 consecutive days',
    icon: '🔥',
    rarity: 'common',
    requirement: { type: 'streak', value: 7, description: '7-day writing streak' },
    unlocked: false
  },
  {
    id: 'streak_30',
    type: 'badge',
    name: 'Monthly Master',
    description: 'Write for 30 consecutive days',
    icon: '💎',
    rarity: 'rare',
    requirement: { type: 'streak', value: 30, description: '30-day writing streak' },
    unlocked: false
  },
  {
    id: 'streak_100',
    type: 'title',
    name: 'Centurion',
    description: 'Write for 100 consecutive days',
    icon: '👑',
    rarity: 'epic',
    requirement: { type: 'streak', value: 100, description: '100-day writing streak' },
    unlocked: false
  },
  {
    id: 'words_10k',
    type: 'badge',
    name: 'Word Smith',
    description: 'Write 10,000 words total',
    icon: '✍️',
    rarity: 'common',
    requirement: { type: 'words', value: 10000, description: '10,000 words written' },
    unlocked: false
  },
  {
    id: 'words_100k',
    type: 'feature',
    name: 'Advanced Analytics',
    description: 'Unlock detailed writing analytics',
    icon: '📊',
    rarity: 'legendary',
    requirement: { type: 'words', value: 100000, description: '100,000 words written' },
    unlocked: false
  }
];

export function WritingStreakRewards() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [showRewardDialog, setShowRewardDialog] = useState(false);
  const [newReward, setNewReward] = useState<Reward | null>(null);
  const { isConfettiActive, triggerConfetti } = useConfettiOnMilestone();

  // Fetch writing streak data
  const { data: streakData } = useQuery({
    queryKey: ['/api/writing/streak'],
    enabled: !!user,
  });

  // Fetch user rewards
  const { data: userRewards } = useQuery({
    queryKey: ['/api/writing/rewards'],
    enabled: !!user,
  });

  // Record writing session
  const recordWritingMutation = useMutation({
    mutationFn: async (wordCount: number) => {
      return apiRequest('POST', '/api/writing/record-session', { wordCount });
    },
    onSuccess: (data: any) => {
      queryClient.invalidateQueries({ queryKey: ['/api/writing/streak'] });
      queryClient.invalidateQueries({ queryKey: ['/api/writing/rewards'] });
      
      // Check for new rewards
      if (data?.newRewards && data.newRewards.length > 0) {
        setNewReward(data.newRewards[0]);
        setShowRewardDialog(true);
        triggerConfetti();
      }
    },
  });

  const streak: WritingStreak = streakData ? streakData as WritingStreak : {
    currentStreak: 0,
    longestStreak: 0,
    lastWritingDate: '',
    totalWritingDays: 0,
    weeklyGoal: 5,
    weeklyProgress: 0
  };

  const rewards: Reward[] = userRewards ? userRewards as Reward[] : streakRewards;

  const milestones: Milestone[] = [
    {
      id: 'next_streak',
      title: 'Next Streak Goal',
      description: `Reach ${getNextStreakGoal(streak.currentStreak)} consecutive days`,
      type: 'streak',
      threshold: getNextStreakGoal(streak.currentStreak),
      achieved: false,
      progress: (streak.currentStreak / getNextStreakGoal(streak.currentStreak)) * 100
    },
    {
      id: 'weekly_goal',
      title: 'Weekly Writing Goal',
      description: `Write ${streak.weeklyGoal} days this week`,
      type: 'streak',
      threshold: streak.weeklyGoal,
      achieved: streak.weeklyProgress >= streak.weeklyGoal,
      progress: (streak.weeklyProgress / streak.weeklyGoal) * 100
    }
  ];

  function getNextStreakGoal(currentStreak: number): number {
    const goals = [3, 7, 14, 30, 50, 100, 200, 365];
    return goals.find(goal => goal > currentStreak) || currentStreak + 50;
  }

  function getRarityColor(rarity: string): string {
    switch (rarity) {
      case 'common': return 'bg-gray-500';
      case 'rare': return 'bg-blue-500';
      case 'epic': return 'bg-purple-500';
      case 'legendary': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
  }

  function getStreakMotivation(streak: number): string {
    if (streak === 0) return "Start your writing journey today!";
    if (streak < 3) return "Great start! Keep building momentum.";
    if (streak < 7) return "You're on fire! Almost a week strong.";
    if (streak < 30) return "Incredible consistency! You're unstoppable.";
    if (streak < 100) return "Writing legend in the making!";
    return "You are a true writing master!";
  }

  const unlockedRewards = rewards.filter(r => r.unlocked);
  const nextReward = rewards.find(r => !r.unlocked);

  return (
    <div className="space-y-6">
      {/* Streak Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-orange-100 dark:bg-orange-900 rounded-lg">
                <Flame className="w-6 h-6 text-orange-600" />
              </div>
              <div>
                <CardTitle className="flex items-center gap-2">
                  Writing Streak
                  <SparkleEffect isActive={streak.currentStreak > 0} intensity="low">
                    <Badge variant="secondary" className="bg-orange-100 text-orange-800">
                      {streak.currentStreak} days
                    </Badge>
                  </SparkleEffect>
                </CardTitle>
                <CardDescription>{getStreakMotivation(streak.currentStreak)}</CardDescription>
              </div>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-orange-600">{streak.currentStreak}</div>
              <div className="text-sm text-muted-foreground">Current Streak</div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-3 gap-4 mb-6">
            <div className="text-center">
              <div className="text-lg font-semibold">{streak.longestStreak}</div>
              <div className="text-xs text-muted-foreground">Longest Streak</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">{streak.totalWritingDays}</div>
              <div className="text-xs text-muted-foreground">Total Days</div>
            </div>
            <div className="text-center">
              <div className="text-lg font-semibold">{Math.round(streak.weeklyProgress / streak.weeklyGoal * 100)}%</div>
              <div className="text-xs text-muted-foreground">Weekly Goal</div>
            </div>
          </div>

          {/* Weekly Progress */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Weekly Progress</span>
              <span>{streak.weeklyProgress}/{streak.weeklyGoal} days</span>
            </div>
            <Progress value={(streak.weeklyProgress / streak.weeklyGoal) * 100} className="h-2" />
          </div>
        </CardContent>
      </Card>

      {/* Current Milestones */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Target className="w-5 h-5" />
            Current Goals
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {milestones.map((milestone) => (
              <div key={milestone.id} className="space-y-2">
                <div className="flex justify-between items-center">
                  <div>
                    <div className="font-medium">{milestone.title}</div>
                    <div className="text-sm text-muted-foreground">{milestone.description}</div>
                  </div>
                  {milestone.achieved && (
                    <Badge variant="default" className="bg-green-100 text-green-800">
                      <Trophy className="w-3 h-3 mr-1" />
                      Complete
                    </Badge>
                  )}
                </div>
                <Progress value={Math.min(milestone.progress, 100)} className="h-2" />
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Rewards Collection */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Award className="w-5 h-5" />
            Rewards Collection
            <Badge variant="secondary">{unlockedRewards.length}/{rewards.length}</Badge>
          </CardTitle>
          <CardDescription>
            Unlock rewards by maintaining writing streaks and hitting milestones
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {rewards.map((reward) => (
              <div
                key={reward.id}
                className={`p-4 border rounded-lg transition-all ${
                  reward.unlocked 
                    ? 'border-green-300 bg-green-50 dark:bg-green-950' 
                    : 'border-gray-200 bg-gray-50 dark:bg-gray-800 opacity-75'
                }`}
              >
                <div className="flex items-start justify-between mb-2">
                  <div className="text-2xl">{reward.icon}</div>
                  <div className="flex items-center gap-1">
                    <Badge 
                      variant="secondary" 
                      className={`text-xs ${getRarityColor(reward.rarity)} text-white`}
                    >
                      {reward.rarity}
                    </Badge>
                    {reward.unlocked && (
                      <Badge variant="default" className="bg-green-100 text-green-800">
                        <Trophy className="w-3 h-3" />
                      </Badge>
                    )}
                  </div>
                </div>
                <div className="font-medium text-sm mb-1">{reward.name}</div>
                <div className="text-xs text-muted-foreground mb-2">{reward.description}</div>
                <div className="text-xs font-medium text-gray-600 dark:text-gray-400">
                  {reward.requirement.description}
                </div>
                {reward.unlocked && reward.unlockedAt && (
                  <div className="text-xs text-green-600 mt-1">
                    Unlocked {new Date(reward.unlockedAt).toLocaleDateString()}
                  </div>
                )}
              </div>
            ))}
          </div>

          {nextReward && (
            <Alert className="mt-6 border-blue-200 bg-blue-50 dark:bg-blue-950">
              <Gift className="w-4 h-4" />
              <AlertTitle>Next Reward</AlertTitle>
              <AlertDescription>
                <strong>{nextReward.name}</strong> - {nextReward.requirement.description}
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* Reward Unlock Dialog */}
      <Dialog open={showRewardDialog} onOpenChange={setShowRewardDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
              Reward Unlocked!
            </DialogTitle>
            <DialogDescription>
              Congratulations! You've earned a new reward.
            </DialogDescription>
          </DialogHeader>
          {newReward && (
            <div className="text-center space-y-4">
              <div className="text-6xl">{newReward.icon}</div>
              <div>
                <div className="font-semibold text-lg">{newReward.name}</div>
                <div className="text-sm text-muted-foreground">{newReward.description}</div>
                <Badge 
                  variant="secondary" 
                  className={`mt-2 ${getRarityColor(newReward.rarity)} text-white`}
                >
                  {newReward.rarity}
                </Badge>
              </div>
              <Button onClick={() => setShowRewardDialog(false)} className="w-full">
                Continue Writing
              </Button>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Confetti Effect */}
      <ConfettiBurst isActive={isConfettiActive} />
    </div>
  );
}

// Hook to trigger writing session recording
export function useWritingSession() {
  const queryClient = useQueryClient();

  const recordSession = useMutation({
    mutationFn: async (wordCount: number) => {
      return apiRequest('POST', '/api/writing/record-session', { wordCount });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/writing/streak'] });
      queryClient.invalidateQueries({ queryKey: ['/api/writing/rewards'] });
    },
  });

  return { recordSession: recordSession.mutate, isRecording: recordSession.isPending };
}