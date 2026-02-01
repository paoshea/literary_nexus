import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Users, Clock, Zap, Calendar, Target, Flame, BookOpen, Edit, Star, Award } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface Challenge {
  id: number;
  title: string;
  description: string;
  type: string;
  duration: string;
  participants: number;
  reward: string;
  difficulty: "Easy" | "Medium" | "Hard";
  status: "active" | "upcoming" | "completed";
  progress: number;
  target: number;
  endDate: string;
  category?: string;
  xpReward?: number;
}

const initialChallenges: Challenge[] = [
  {
    id: 1,
    title: "30-Day Flash Fiction",
    description: "Write a 100-word flash fiction story every day for 30 days",
    type: "daily",
    duration: "30 days",
    participants: 284,
    reward: "Flash Fiction Master badge",
    difficulty: "Medium",
    status: "active",
    progress: 12,
    target: 30,
    endDate: "2026-02-28",
    category: "creative",
    xpReward: 500
  },
  {
    id: 2,
    title: "Weekend Warrior",
    description: "Write 2,000 words every weekend for a month",
    type: "weekly",
    duration: "4 weeks",
    participants: 156,
    reward: "Weekend Warrior trophy",
    difficulty: "Hard",
    status: "active",
    progress: 2,
    target: 4,
    endDate: "2026-02-22",
    category: "productivity",
    xpReward: 750
  },
  {
    id: 3,
    title: "Poetry Sprint",
    description: "Compose 7 poems in 7 days exploring different styles",
    type: "sprint",
    duration: "1 week",
    participants: 89,
    reward: "Poet Laureate badge",
    difficulty: "Easy",
    status: "active",
    progress: 3,
    target: 7,
    endDate: "2026-02-08",
    category: "creative",
    xpReward: 250
  },
  {
    id: 4,
    title: "Character Deep Dive",
    description: "Create detailed backstories for 5 unique characters",
    type: "weekly",
    duration: "2 weeks",
    participants: 127,
    reward: "Character Architect badge",
    difficulty: "Medium",
    status: "active",
    progress: 1,
    target: 5,
    endDate: "2026-02-15",
    category: "worldbuilding",
    xpReward: 400
  },
  {
    id: 5,
    title: "Dialogue Master",
    description: "Write 10 dialogue-only scenes with distinct character voices",
    type: "sprint",
    duration: "10 days",
    participants: 73,
    reward: "Voice Crafter badge",
    difficulty: "Medium",
    status: "active",
    progress: 4,
    target: 10,
    endDate: "2026-02-12",
    category: "technique",
    xpReward: 350
  },
  {
    id: 6,
    title: "World Building Marathon",
    description: "Design a complete fictional world with history, geography, and cultures",
    type: "monthly",
    duration: "1 month",
    participants: 234,
    reward: "World Creator trophy",
    difficulty: "Hard",
    status: "upcoming",
    progress: 0,
    target: 20,
    endDate: "2026-03-01",
    category: "worldbuilding",
    xpReward: 1000
  },
  {
    id: 7,
    title: "First Chapter Challenge",
    description: "Write and polish a compelling first chapter that hooks readers",
    type: "sprint",
    duration: "5 days",
    participants: 198,
    reward: "Hook Master badge",
    difficulty: "Medium",
    status: "upcoming",
    progress: 0,
    target: 1,
    endDate: "2026-02-10",
    category: "technique",
    xpReward: 300
  },
  {
    id: 8,
    title: "Genre Exploration",
    description: "Write short stories in 5 different genres you've never tried",
    type: "weekly",
    duration: "5 weeks",
    participants: 145,
    reward: "Genre Explorer badge",
    difficulty: "Hard",
    status: "upcoming",
    progress: 0,
    target: 5,
    endDate: "2026-03-08",
    category: "creative",
    xpReward: 600
  }
];

const initialCompletedChallenges = [
  {
    id: 100,
    title: "November Novel Writing",
    description: "Write 50,000 words in November",
    reward: "NaNoWriMo Champion",
    completedDate: "2025-11-30",
    finalWords: 52847,
    xpEarned: 2000
  },
  {
    id: 101,
    title: "Daily Writing Streak",
    description: "Write at least 500 words every day for 2 weeks",
    reward: "Consistency Champion",
    completedDate: "2025-12-15",
    finalWords: 14320,
    xpEarned: 500
  }
];

const difficultyColors: Record<string, string> = {
  "Easy": "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
  "Medium": "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
  "Hard": "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100"
};

const categoryIcons: Record<string, any> = {
  creative: Edit,
  productivity: Zap,
  worldbuilding: BookOpen,
  technique: Target
};

export default function WritingChallenges() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("active");
  const [challenges, setChallenges] = useState<Challenge[]>(initialChallenges);
  const [completedChallenges, setCompletedChallenges] = useState(initialCompletedChallenges);
  const [joinedChallenges, setJoinedChallenges] = useState<number[]>([1, 2, 3, 4, 5]);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    loadUserProgress();
  }, [user]);

  const loadUserProgress = async () => {
    if (!user) return;
    try {
      const response = await apiRequest("GET", `/api/achievements/user/${user.id}`);
      const result = await response.json();
      if (result.success && result.data) {
        console.log("Loaded user achievements for challenge tracking");
      }
    } catch (error) {
      console.log("Using local challenge data");
    }
  };

  const joinChallenge = async (challengeId: number) => {
    setIsLoading(true);
    try {
      const challenge = challenges.find(c => c.id === challengeId);
      if (!challenge) return;

      setChallenges(prev => prev.map(c => 
        c.id === challengeId 
          ? { ...c, participants: c.participants + 1, status: 'active' as const }
          : c
      ));
      setJoinedChallenges(prev => [...prev, challengeId]);

      toast({
        title: "Challenge Joined!",
        description: `You've joined "${challenge.title}". Good luck!`
      });

      if (user) {
        try {
          await apiRequest("POST", "/api/achievements/award", {
            recipientId: user.id,
            achievementType: "challenge_joined",
            context: { challengeId, challengeTitle: challenge.title }
          });
        } catch (e) {
          console.log("Achievement tracking not available");
        }
      }
    } catch (error) {
      toast({
        title: "Error",
        description: "Failed to join challenge. Please try again.",
        variant: "destructive"
      });
    } finally {
      setIsLoading(false);
    }
  };

  const updateProgress = async (challengeId: number) => {
    const challenge = challenges.find(c => c.id === challengeId);
    if (!challenge) return;

    const newProgress = Math.min(challenge.progress + 1, challenge.target);
    setChallenges(prev => prev.map(c => 
      c.id === challengeId 
        ? { ...c, progress: newProgress }
        : c
    ));

    if (newProgress === challenge.target) {
      toast({
        title: "Challenge Completed!",
        description: `Congratulations! You've completed "${challenge.title}" and earned ${challenge.xpReward || 0} XP!`
      });

      setCompletedChallenges(prev => [...prev, {
        id: challenge.id,
        title: challenge.title,
        description: challenge.description,
        reward: challenge.reward,
        completedDate: new Date().toISOString().split('T')[0],
        finalWords: newProgress * 500,
        xpEarned: challenge.xpReward || 0
      }]);

      setChallenges(prev => prev.filter(c => c.id !== challengeId));
    } else {
      toast({
        title: "Progress Updated",
        description: `${newProgress}/${challenge.target} completed`
      });
    }
  };

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Writing Challenges</h1>
        <p className="text-muted-foreground">Join challenges to boost your writing skills and connect with other writers</p>
      </div>

      <div className="grid gap-6 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Challenges</CardTitle>
            <Zap className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{challenges.filter(c => c.status === 'active').length}</div>
            <p className="text-xs text-muted-foreground">Currently participating</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{challenges.reduce((sum, c) => sum + c.participants, 0)}</div>
            <p className="text-xs text-muted-foreground">Across all challenges</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <Trophy className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{completedChallenges.length}</div>
            <p className="text-xs text-muted-foreground">Successfully finished</p>
          </CardContent>
        </Card>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="active">Active ({challenges.filter(c => c.status === 'active').length})</TabsTrigger>
          <TabsTrigger value="upcoming">Upcoming ({challenges.filter(c => c.status === 'upcoming').length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedChallenges.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {challenges.filter(challenge => challenge.status === 'active').map((challenge) => {
              const progress = (challenge.progress / challenge.target) * 100;
              const daysLeft = Math.ceil((new Date(challenge.endDate).getTime() - new Date().getTime()) / (1000 * 60 * 60 * 24));
              const CategoryIcon = categoryIcons[challenge.category || 'creative'] || Target;
              
              return (
                <Card key={challenge.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <CategoryIcon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{challenge.title}</CardTitle>
                          <CardDescription className="mt-1">{challenge.description}</CardDescription>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 items-end">
                        <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                          <Flame className="h-3 w-3 mr-1" />
                          Active
                        </Badge>
                        <Badge className={difficultyColors[challenge.difficulty]}>{challenge.difficulty}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-sm">
                        <span>Progress</span>
                        <span className="font-medium">{challenge.progress} / {challenge.target}</span>
                      </div>
                      <Progress value={progress} className="w-full" />
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>{Math.round(progress)}% complete</span>
                        <span className={daysLeft < 7 ? "text-orange-500 font-medium" : ""}>{daysLeft} days left</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {challenge.participants} participants
                      </div>
                      <div className="flex items-center gap-2">
                        <Award className="h-4 w-4 text-yellow-500" />
                        <span className="font-medium text-foreground">{challenge.xpReward} XP</span>
                      </div>
                    </div>

                    <div className="border-t pt-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Reward</p>
                          <p className="text-xs text-muted-foreground">{challenge.reward}</p>
                        </div>
                        <Button 
                          size="sm"
                          onClick={() => updateProgress(challenge.id)}
                          disabled={challenge.progress >= challenge.target}
                        >
                          <Zap className="h-4 w-4 mr-1" />
                          Log Progress
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {challenges.filter(challenge => challenge.status === 'upcoming').map((challenge) => {
              const CategoryIcon = categoryIcons[challenge.category || 'creative'] || Target;
              const isRegistered = joinedChallenges.includes(challenge.id);
              
              return (
                <Card key={challenge.id} className="hover:shadow-lg transition-shadow border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        <div className="p-2 rounded-lg bg-primary/10">
                          <CategoryIcon className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <CardTitle className="text-lg">{challenge.title}</CardTitle>
                          <CardDescription className="mt-1">{challenge.description}</CardDescription>
                        </div>
                      </div>
                      <div className="flex flex-col gap-1 items-end">
                        <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                          <Calendar className="h-3 w-3 mr-1" />
                          Starts Soon
                        </Badge>
                        <Badge className={difficultyColors[challenge.difficulty]}>{challenge.difficulty}</Badge>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {challenge.participants} registered
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {challenge.duration}
                      </div>
                    </div>

                    <div className="flex items-center gap-2 text-sm">
                      <Award className="h-4 w-4 text-yellow-500" />
                      <span className="font-medium">{challenge.xpReward} XP</span>
                      <span className="text-muted-foreground">+ {challenge.reward}</span>
                    </div>

                    <div className="border-t pt-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Starts</p>
                          <p className="text-xs text-muted-foreground">{new Date(challenge.endDate).toLocaleDateString()}</p>
                        </div>
                        <Button 
                          onClick={() => joinChallenge(challenge.id)}
                          disabled={isLoading || isRegistered}
                          variant={isRegistered ? "secondary" : "default"}
                        >
                          {isRegistered ? (
                            <>
                              <Star className="h-4 w-4 mr-1" />
                              Registered
                            </>
                          ) : (
                            "Register Now"
                          )}
                        </Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {completedChallenges.map((challenge) => (
              <Card key={challenge.id} className="border-green-200 bg-green-50/50 dark:border-green-800 dark:bg-green-900/20">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center">
                        <Trophy className="h-5 w-5 mr-2 text-yellow-600" />
                        {challenge.title}
                      </CardTitle>
                      <CardDescription className="mt-1">{challenge.description}</CardDescription>
                    </div>
                    <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                      <Star className="h-3 w-3 mr-1" />
                      Completed
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm">
                    <span>Completed on:</span>
                    <span className="font-medium">{new Date(challenge.completedDate).toLocaleDateString()}</span>
                  </div>
                  
                  {challenge.finalWords && (
                    <div className="flex items-center justify-between text-sm">
                      <span>Final word count:</span>
                      <span className="font-medium">{challenge.finalWords.toLocaleString()} words</span>
                    </div>
                  )}

                  {challenge.xpEarned && (
                    <div className="flex items-center justify-between text-sm">
                      <span>XP Earned:</span>
                      <span className="font-medium text-yellow-600 flex items-center gap-1">
                        <Award className="h-4 w-4" />
                        +{challenge.xpEarned} XP
                      </span>
                    </div>
                  )}

                  <div className="border-t pt-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Reward Earned</p>
                        <p className="text-xs text-muted-foreground">{challenge.reward}</p>
                      </div>
                      <Badge variant="outline" className="text-yellow-600 border-yellow-600">
                        <Trophy className="h-3 w-3 mr-1" />
                        Earned
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}