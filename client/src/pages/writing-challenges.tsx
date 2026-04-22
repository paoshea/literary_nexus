import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Users, Clock, Zap, Calendar, Target, Flame, BookOpen, Edit, Star, Award } from "lucide-react";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface ApiChallenge {
  id: number;
  title: string;
  description: string;
  progress: number;
  target: number;
  targetMetric?: string;
  status: "active" | "available" | "completed";
  difficulty?: string | null;
  startDate?: string;
  endDate?: string;
  participants?: number | null;
  joinedAt?: string;
}

const difficultyColors: Record<string, string> = {
  easy: "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100",
  hard: "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-100",
  expert: "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-100",
};

const metricIcons: Record<string, any> = {
  words: Edit,
  time: Clock,
  sessions: Zap,
  consistency: Target,
};

export default function WritingChallenges() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("active");

  const { data: challenges = [], isLoading } = useQuery<ApiChallenge[]>({
    queryKey: ["/api/motivation/challenges"],
    enabled: !!user,
  });

  const joinChallenge = useMutation({
    mutationFn: async (challengeId: number) => {
      return apiRequest("POST", `/api/motivation/challenges/${challengeId}/join`, {});
    },
    onSuccess: (_data, challengeId) => {
      const challenge = challenges.find(c => c.id === challengeId);
      queryClient.invalidateQueries({ queryKey: ["/api/motivation/challenges"] });
      toast({ title: "Challenge Joined!", description: `You've joined "${challenge?.title || 'the challenge'}". Good luck!` });
    },
    onError: () => {
      toast({ title: "Could not join", description: "Please try again later.", variant: "destructive" });
    },
  });

  const logProgress = useMutation({
    mutationFn: async (challenge: ApiChallenge) => {
      return apiRequest("POST", "/api/achievements/activity", {
        activityType: "write",
        entityType: "challenge",
        entityId: challenge.id,
        value: 1,
        metadata: { challengeTitle: challenge.title, targetMetric: challenge.targetMetric },
      });
    },
    onSuccess: (_data, challenge) => {
      queryClient.invalidateQueries({ queryKey: ["/api/motivation/challenges"] });
      toast({ title: "Progress logged", description: `Activity recorded toward "${challenge.title}".` });
    },
    onError: () => toast({ title: "Could not log progress", variant: "destructive" }),
  });

  const now = Date.now();
  const activeChallenges = challenges.filter(c => c.status === "active");
  const availableChallenges = challenges.filter(c => c.status === "available");
  const completedChallenges = challenges.filter(c =>
    c.status === "completed" || (c.endDate && new Date(c.endDate).getTime() < now && c.progress >= c.target)
  );
  const totalParticipants = challenges.reduce((sum, c) => sum + (c.participants || 0), 0);

  const renderActiveCard = (challenge: ApiChallenge) => {
    const progress = challenge.target > 0 ? (challenge.progress / challenge.target) * 100 : 0;
    const daysLeft = challenge.endDate
      ? Math.ceil((new Date(challenge.endDate).getTime() - now) / (1000 * 60 * 60 * 24))
      : null;
    const Icon = metricIcons[challenge.targetMetric || ""] || Target;
    const diffKey = (challenge.difficulty || "medium").toLowerCase();
    return (
      <Card key={challenge.id} className="hover:shadow-lg transition-shadow">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">{challenge.title}</CardTitle>
                <CardDescription className="mt-1">{challenge.description}</CardDescription>
              </div>
            </div>
            <div className="flex flex-col gap-1 items-end">
              <Badge className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100">
                <Flame className="h-3 w-3 mr-1" /> Active
              </Badge>
              {challenge.difficulty && (
                <Badge className={difficultyColors[diffKey] || difficultyColors.medium}>
                  {challenge.difficulty}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <div className="flex items-center justify-between text-sm">
              <span>Progress</span>
              <span className="font-medium">{challenge.progress} / {challenge.target} {challenge.targetMetric || ""}</span>
            </div>
            <Progress value={Math.min(100, progress)} className="w-full" />
            <div className="flex items-center justify-between text-xs text-muted-foreground">
              <span>{Math.round(progress)}% complete</span>
              {daysLeft !== null && (
                <span className={daysLeft < 7 ? "text-orange-500 font-medium" : ""}>{daysLeft} days left</span>
              )}
            </div>
          </div>

          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {challenge.participants ?? 0} participants
            </div>
            <Button size="sm" onClick={() => logProgress.mutate(challenge)} disabled={logProgress.isPending}>
              <Zap className="h-4 w-4 mr-1" /> Log Progress
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderAvailableCard = (challenge: ApiChallenge) => {
    const Icon = metricIcons[challenge.targetMetric || ""] || Target;
    const diffKey = (challenge.difficulty || "medium").toLowerCase();
    const isJoining = joinChallenge.isPending && joinChallenge.variables === challenge.id;
    return (
      <Card key={challenge.id} className="hover:shadow-lg transition-shadow border-primary/20 bg-gradient-to-br from-primary/5 to-transparent">
        <CardHeader>
          <div className="flex items-start justify-between">
            <div className="flex items-start gap-3">
              <div className="p-2 rounded-lg bg-primary/10">
                <Icon className="h-5 w-5 text-primary" />
              </div>
              <div>
                <CardTitle className="text-lg">{challenge.title}</CardTitle>
                <CardDescription className="mt-1">{challenge.description}</CardDescription>
              </div>
            </div>
            <div className="flex flex-col gap-1 items-end">
              <Badge className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                <Calendar className="h-3 w-3 mr-1" /> Open to join
              </Badge>
              {challenge.difficulty && (
                <Badge className={difficultyColors[diffKey] || difficultyColors.medium}>
                  {challenge.difficulty}
                </Badge>
              )}
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <div className="flex items-center">
              <Users className="h-4 w-4 mr-1" />
              {challenge.participants ?? 0} registered
            </div>
            <div className="flex items-center">
              <Target className="h-4 w-4 mr-1" />
              {challenge.target} {challenge.targetMetric || ""}
            </div>
          </div>
          <div className="border-t pt-3 flex items-center justify-between">
            {challenge.endDate && (
              <div>
                <p className="text-sm font-medium">Ends</p>
                <p className="text-xs text-muted-foreground">{new Date(challenge.endDate).toLocaleDateString()}</p>
              </div>
            )}
            <Button onClick={() => joinChallenge.mutate(challenge.id)} disabled={isJoining}>
              {isJoining ? "Joining..." : "Join Challenge"}
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  };

  const renderCompletedCard = (challenge: ApiChallenge) => (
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
            <Star className="h-3 w-3 mr-1" /> Completed
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-2 text-sm">
        <div className="flex items-center justify-between">
          <span>Final progress:</span>
          <span className="font-medium">{challenge.progress} / {challenge.target}</span>
        </div>
        {challenge.endDate && (
          <div className="flex items-center justify-between">
            <span>Ended:</span>
            <span className="font-medium">{new Date(challenge.endDate).toLocaleDateString()}</span>
          </div>
        )}
      </CardContent>
    </Card>
  );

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
            <div className="text-2xl font-bold">{activeChallenges.length}</div>
            <p className="text-xs text-muted-foreground">Currently participating</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Participants</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalParticipants}</div>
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
          <TabsTrigger value="active">Active ({activeChallenges.length})</TabsTrigger>
          <TabsTrigger value="upcoming">Open to Join ({availableChallenges.length})</TabsTrigger>
          <TabsTrigger value="completed">Completed ({completedChallenges.length})</TabsTrigger>
        </TabsList>

        <TabsContent value="active" className="space-y-6">
          {isLoading ? (
            <p className="text-muted-foreground">Loading challenges...</p>
          ) : activeChallenges.length === 0 ? (
            <Card><CardContent className="py-8 text-center text-muted-foreground">
              You haven't joined any challenges yet. Check the "Open to Join" tab to get started.
            </CardContent></Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">{activeChallenges.map(renderActiveCard)}</div>
          )}
        </TabsContent>

        <TabsContent value="upcoming" className="space-y-6">
          {availableChallenges.length === 0 ? (
            <Card><CardContent className="py-8 text-center text-muted-foreground">
              No open challenges right now. Check back soon!
            </CardContent></Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">{availableChallenges.map(renderAvailableCard)}</div>
          )}
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          {completedChallenges.length === 0 ? (
            <Card><CardContent className="py-8 text-center text-muted-foreground">
              No completed challenges yet — finish an active one to see it here.
            </CardContent></Card>
          ) : (
            <div className="grid gap-6 md:grid-cols-2">{completedChallenges.map(renderCompletedCard)}</div>
          )}
        </TabsContent>
      </Tabs>
    </div>
  );
}
