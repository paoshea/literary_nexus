import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Trophy, Users, Clock, Zap, Calendar, Target } from "lucide-react";

const challenges = [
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
    endDate: "2024-12-31"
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
    endDate: "2024-12-28"
  },
  {
    id: 3,
    title: "Poetry Sprint",
    description: "Compose 7 poems in 7 days",
    type: "sprint",
    duration: "1 week",
    participants: 89,
    reward: "Poet Laureate badge",
    difficulty: "Easy",
    status: "upcoming",
    progress: 0,
    target: 7,
    endDate: "2024-12-22"
  }
];

const completedChallenges = [
  {
    id: 4,
    title: "November Novel Writing",
    description: "Write 50,000 words in November",
    reward: "NaNoWriMo Champion",
    completedDate: "2024-11-30",
    finalWords: 52847
  }
];

const difficultyColors = {
  "Easy": "bg-green-100 text-green-800",
  "Medium": "bg-yellow-100 text-yellow-800",
  "Hard": "bg-red-100 text-red-800"
};

export default function WritingChallenges() {
  const [activeTab, setActiveTab] = useState("active");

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
              
              return (
                <Card key={challenge.id} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{challenge.title}</CardTitle>
                        <CardDescription className="mt-1">{challenge.description}</CardDescription>
                      </div>
                      <Badge className={difficultyColors[challenge.difficulty as keyof typeof difficultyColors]}>
                        {challenge.difficulty}
                      </Badge>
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
                        <span>{daysLeft} days left</span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <div className="flex items-center">
                        <Users className="h-4 w-4 mr-1" />
                        {challenge.participants} participants
                      </div>
                      <div className="flex items-center">
                        <Clock className="h-4 w-4 mr-1" />
                        {challenge.duration}
                      </div>
                    </div>

                    <div className="border-t pt-3">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium">Reward</p>
                          <p className="text-xs text-muted-foreground">{challenge.reward}</p>
                        </div>
                        <Button variant="outline" size="sm">
                          View Details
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
            {challenges.filter(challenge => challenge.status === 'upcoming').map((challenge) => (
              <Card key={challenge.id} className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg">{challenge.title}</CardTitle>
                      <CardDescription className="mt-1">{challenge.description}</CardDescription>
                    </div>
                    <Badge variant="secondary">Coming Soon</Badge>
                  </div>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex items-center">
                      <Users className="h-4 w-4 mr-1" />
                      {challenge.participants} interested
                    </div>
                    <div className="flex items-center">
                      <Calendar className="h-4 w-4 mr-1" />
                      Starts {new Date(challenge.endDate).toLocaleDateString()}
                    </div>
                  </div>

                  <div className="border-t pt-3">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">Reward</p>
                        <p className="text-xs text-muted-foreground">{challenge.reward}</p>
                      </div>
                      <Button>
                        Join Challenge
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="completed" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            {completedChallenges.map((challenge) => (
              <Card key={challenge.id} className="border-green-200 bg-green-50/50">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-lg flex items-center">
                        <Trophy className="h-5 w-5 mr-2 text-yellow-600" />
                        {challenge.title}
                      </CardTitle>
                      <CardDescription className="mt-1">{challenge.description}</CardDescription>
                    </div>
                    <Badge className="bg-green-100 text-green-800">Completed</Badge>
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