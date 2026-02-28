import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  Trophy, 
  Flame, 
  Target, 
  Calendar,
  BookOpen,
  Clock,
  Zap,
  Star,
  Heart,
  TrendingUp,
  Award,
  CheckCircle,
  BarChart3,
  Coffee,
  Moon,
  Loader2,
  Shield,
  Snowflake
} from "lucide-react";

interface ReadingMoodEntry {
  date: string;
  mood: 'energized' | 'focused' | 'relaxed' | 'tired' | 'distracted';
  engagement: number;
  pagesRead: number;
  timeSpent: number;
  notes?: string;
}

interface ReaderAchievement {
  id: string;
  title: string;
  description: string;
  icon: any;
  progress: number;
  target: number;
  completed: boolean;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  points: number;
}

interface ReadingStreak {
  type: 'reading' | 'mood' | 'engagement';
  current: number;
  best: number;
  lastActivity: string;
}

export default function ReaderGamification() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [engagementLevel, setEngagementLevel] = useState(7);
  const [todayPages, setTodayPages] = useState(0);
  const [readingTime, setReadingTime] = useState(0);
  const [moodNotes, setMoodNotes] = useState('');

  const { data: streakData, isLoading: streaksLoading } = useQuery({
    queryKey: ["/api/gamification/streak"],
    enabled: isAuthenticated,
  });

  const { data: achievementsData, isLoading: achievementsLoading } = useQuery({
    queryKey: ["/api/achievements/user"],
    enabled: isAuthenticated,
  });

  const { data: pointsData } = useQuery({
    queryKey: ["/api/achievements/points"],
    enabled: isAuthenticated,
  });

  const moodMutation = useMutation({
    mutationFn: (data: { mood: string; engagement: number; pagesRead: number; readingMinutes: number; notes: string }) =>
      apiRequest("POST", "/api/gamification/reading-mood", data),
    onSuccess: () => {
      toast({ title: "Reading mood logged!", description: "Your reading session has been recorded." });
      queryClient.invalidateQueries({ queryKey: ["/api/gamification/streak"] });
      setSelectedMood('');
      setEngagementLevel(7);
      setTodayPages(0);
      setReadingTime(0);
      setMoodNotes('');
    },
  });

  const freezeMutation = useMutation({
    mutationFn: (streakType: 'writing' | 'reading') =>
      apiRequest("POST", "/api/gamification/streak/freeze", { streakType }),
    onSuccess: (data: any) => {
      toast({ title: "Streak Shield activated!", description: `Your streak is protected until tomorrow. ${data.freezesRemaining} shield(s) remaining.` });
      queryClient.invalidateQueries({ queryKey: ["/api/gamification/streak"] });
    },
    onError: (err: any) => {
      toast({ title: "Cannot freeze streak", description: err?.message || "No shields available.", variant: "destructive" });
    },
  });

  const streaks: ReadingStreak[] = [
    { 
      type: 'reading', 
      current: (streakData as any)?.currentStreak || 0, 
      best: (streakData as any)?.longestStreak || 0, 
      lastActivity: (streakData as any)?.lastActivityDate || new Date().toISOString().split('T')[0]
    },
    { 
      type: 'mood', 
      current: (streakData as any)?.moodStreak || 0, 
      best: (streakData as any)?.bestMoodStreak || 0, 
      lastActivity: (streakData as any)?.lastMoodDate || new Date().toISOString().split('T')[0]
    },
    { 
      type: 'engagement', 
      current: (streakData as any)?.engagementStreak || 0, 
      best: (streakData as any)?.bestEngagementStreak || 0, 
      lastActivity: (streakData as any)?.lastEngagementDate || new Date().toISOString().split('T')[0]
    }
  ];

  const achievementsList = (achievementsData as any)?.achievements || achievementsData || [];
  const achievements: ReaderAchievement[] = achievementsList.length > 0 ? achievementsList.map((a: any) => ({
    id: a.id || a.achievementId,
    title: a.name || a.title || "Achievement",
    description: a.description || "",
    icon: a.category === 'reading' ? BookOpen : a.category === 'speed' ? Zap : Trophy,
    progress: a.progress || 0,
    target: a.target || 1,
    completed: a.completed || a.unlockedAt != null,
    tier: a.tier || 'bronze',
    points: a.points || 0
  })) : [
    { id: 'first-book', title: 'Page Turner', description: 'Complete your first book', icon: BookOpen, progress: 0, target: 1, completed: false, tier: 'bronze' as const, points: 100 },
    { id: 'speed-reader', title: 'Speed Reader', description: 'Read 100 pages in a single day', icon: Zap, progress: 0, target: 100, completed: false, tier: 'silver' as const, points: 300 },
    { id: 'night-owl', title: 'Night Owl', description: 'Read for 30 consecutive days', icon: Moon, progress: 0, target: 30, completed: false, tier: 'gold' as const, points: 500 },
  ];

  const moodOptions = [
    { value: 'energized', emoji: '⚡', label: 'Energized', color: 'bg-yellow-500' },
    { value: 'focused', emoji: '🎯', label: 'Focused', color: 'bg-blue-500' },
    { value: 'relaxed', emoji: '😌', label: 'Relaxed', color: 'bg-green-500' },
    { value: 'tired', emoji: '😴', label: 'Tired', color: 'bg-gray-500' },
    { value: 'distracted', emoji: '🤯', label: 'Distracted', color: 'bg-red-500' }
  ];

  const totalPoints = (pointsData as any)?.totalPoints || achievements.filter(a => a.completed).reduce((sum, a) => sum + a.points, 0);
  const currentLevel = Math.floor(totalPoints / 500) + 1;

  const handleMoodSubmit = () => {
    if (!selectedMood) {
      toast({ title: "Please select a mood", variant: "destructive" });
      return;
    }
    moodMutation.mutate({
      mood: selectedMood,
      engagement: engagementLevel,
      pagesRead: todayPages,
      readingMinutes: readingTime,
      notes: moodNotes
    });
  };

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 pt-20 sm:pt-6 space-y-4 sm:space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl sm:text-3xl font-bold flex items-center justify-center gap-2">
          <Trophy className="w-6 h-6 sm:w-8 sm:h-8 text-purple-500" />
          Reader Achievements
        </h1>
        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300">
          Track your reading streaks, mood, and unlock reading milestones
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold">{totalPoints}</p>
                <p className="text-xs sm:text-sm text-gray-500">Total Points</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold">{streaks[0].current}</p>
                <p className="text-xs sm:text-sm text-gray-500">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 text-indigo-500 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold">{achievements.filter(a => a.completed).length}</p>
                <p className="text-xs sm:text-sm text-gray-500">Achievements</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <Star className="w-4 h-4 sm:w-5 sm:h-5 text-amber-500 flex-shrink-0" />
              <div className="min-w-0">
                <p className="text-lg sm:text-2xl font-bold">Level {currentLevel}</p>
                <p className="text-xs sm:text-sm text-gray-500">Reader Level</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="mood" className="w-full">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1 h-auto p-1">
          <TabsTrigger value="mood" className="text-xs sm:text-sm h-9 sm:h-10">Mood Tracker</TabsTrigger>
          <TabsTrigger value="streaks" className="text-xs sm:text-sm h-9 sm:h-10">Streaks</TabsTrigger>
          <TabsTrigger value="achievements" className="text-xs sm:text-sm h-9 sm:h-10">Achievements</TabsTrigger>
          <TabsTrigger value="analytics" className="text-xs sm:text-sm h-9 sm:h-10">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="mood" className="space-y-3 sm:space-y-4 mt-3 sm:mt-4">
          <Card>
            <CardHeader className="pb-3 sm:pb-6">
              <CardTitle className="flex items-center gap-2 text-lg sm:text-xl">
                <Heart className="w-4 h-4 sm:w-5 sm:h-5 text-pink-500" />
                Daily Reading Mood & Progress Check-in
              </CardTitle>
              <CardDescription className="text-sm sm:text-base">
                Track your reading mood and engagement to optimize your reading habits
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 sm:space-y-6 pt-0">
              {/* Mood Selection */}
              <div>
                <label className="text-sm font-medium mb-2 sm:mb-3 block">How are you feeling about reading today?</label>
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2 sm:gap-3">
                  {moodOptions.map((mood) => (
                    <Button
                      key={mood.value}
                      variant={selectedMood === mood.value ? "default" : "outline"}
                      className={`h-auto p-3 sm:p-4 flex flex-col items-center gap-1 sm:gap-2 text-xs sm:text-sm ${
                        selectedMood === mood.value ? mood.color + ' text-white' : ''
                      }`}
                      onClick={() => setSelectedMood(mood.value)}
                    >
                      <span className="text-xl sm:text-2xl">{mood.emoji}</span>
                      <span className="text-xs sm:text-sm leading-tight">{mood.label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Engagement Level */}
              <div>
                <label className="text-sm font-medium mb-2 sm:mb-3 block">
                  Book Engagement Level: {engagementLevel}/10
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={engagementLevel}
                  onChange={(e) => setEngagementLevel(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Struggling</span>
                  <span>Captivated</span>
                </div>
              </div>

              {/* Pages Read */}
              <div>
                <label className="text-sm font-medium mb-2 block">Pages read today</label>
                <input
                  type="number"
                  value={todayPages}
                  onChange={(e) => setTodayPages(parseInt(e.target.value) || 0)}
                  className="w-full p-3 sm:p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 text-base sm:text-sm"
                  placeholder="Enter page count..."
                />
              </div>

              {/* Reading Time */}
              <div>
                <label className="text-sm font-medium mb-2 block">Reading time (minutes)</label>
                <input
                  type="number"
                  value={readingTime}
                  onChange={(e) => setReadingTime(parseInt(e.target.value) || 0)}
                  className="w-full p-3 sm:p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600 text-base sm:text-sm"
                  placeholder="How long did you read today?"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium mb-2 block">Reading notes (optional)</label>
                <textarea
                  value={moodNotes}
                  onChange={(e) => setMoodNotes(e.target.value)}
                  className="w-full p-3 sm:p-2 border rounded-md h-20 sm:h-20 dark:bg-gray-800 dark:border-gray-600 text-base sm:text-sm resize-none"
                  placeholder="Any thoughts about what you read? Favorite moments or insights?"
                />
              </div>

              <Button 
                onClick={handleMoodSubmit}
                disabled={!selectedMood}
                className="w-full h-11 text-sm sm:text-base"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Submit Reading Check-in
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="streaks" className="space-y-3 sm:space-y-4 mt-3 sm:mt-4">
          <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800">
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-blue-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-blue-800 dark:text-blue-200">Streak Shields</p>
                  <p className="text-sm text-blue-600 dark:text-blue-400">Protect a streak for one missed day.</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{(streakData as any)?.freezesAvailable ?? 1}</p>
                <p className="text-xs text-blue-500">available</p>
              </div>
            </CardContent>
          </Card>
          <div className="grid gap-3 sm:gap-4">
            {streaks.map((streak, index) => {
              const isFrozen = streak.type === 'reading'
                ? (streakData as any)?.readingFrozen
                : false;
              const canFreeze = streak.type === 'reading';
              return (
                <Card key={index} className={isFrozen ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/20' : ''}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                        {streak.type === 'reading' && <BookOpen className="w-5 h-5 sm:w-6 sm:h-6 text-blue-500 flex-shrink-0" />}
                        {streak.type === 'mood' && <Heart className="w-5 h-5 sm:w-6 sm:h-6 text-pink-500 flex-shrink-0" />}
                        {streak.type === 'engagement' && <Star className="w-5 h-5 sm:w-6 sm:h-6 text-amber-500 flex-shrink-0" />}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold capitalize text-sm sm:text-base">{streak.type} Streak</h3>
                            {isFrozen && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">
                                <Snowflake className="w-3 h-3 mr-1" />Frozen
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs sm:text-sm text-gray-500">Best: {streak.best} days</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-2 flex-shrink-0">
                        <div className="text-right">
                          <div className="flex items-center space-x-1">
                            <Flame className={`w-4 h-4 ${isFrozen ? 'text-blue-400' : 'text-orange-500'}`} />
                            <span className="text-xl sm:text-2xl font-bold">{streak.current}</span>
                          </div>
                          <p className="text-xs text-gray-500">days</p>
                        </div>
                        {canFreeze && !isFrozen && streak.current > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-blue-300 text-blue-600 hover:bg-blue-50 text-xs"
                            disabled={freezeMutation.isPending || ((streakData as any)?.freezesAvailable ?? 0) < 1}
                            onClick={() => freezeMutation.mutate('reading')}
                          >
                            <Shield className="w-3 h-3 mr-1" />Freeze
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-3 sm:space-y-4 mt-3 sm:mt-4">
          <div className="grid gap-3 sm:gap-4">
            {achievements.map((achievement) => {
              const IconComponent = achievement.icon;
              const progressPercentage = (achievement.progress / achievement.target) * 100;
              
              return (
                <Card key={achievement.id} className={achievement.completed ? 'border-green-500' : ''}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start space-x-2 sm:space-x-4 min-w-0 flex-1">
                        <div className={`p-2 sm:p-3 rounded-full flex-shrink-0 ${
                          achievement.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          <IconComponent className="w-4 h-4 sm:w-6 sm:h-6" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-2">
                            <h3 className="font-semibold text-sm sm:text-base">{achievement.title}</h3>
                            <div className="flex items-center gap-1 sm:gap-2">
                              <Badge variant={achievement.tier === 'gold' ? 'default' : 'secondary'} className="text-xs">
                                {achievement.tier}
                              </Badge>
                              {achievement.completed && <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-500" />}
                            </div>
                          </div>
                          <p className="text-gray-600 mb-2 sm:mb-3 text-xs sm:text-sm">{achievement.description}</p>
                          <div className="space-y-1 sm:space-y-2">
                            <div className="flex justify-between text-xs sm:text-sm">
                              <span>Progress</span>
                              <span>{achievement.progress}/{achievement.target}</span>
                            </div>
                            <Progress value={progressPercentage} className="h-1.5 sm:h-2" />
                          </div>
                        </div>
                      </div>
                      <div className="text-right flex-shrink-0">
                        <Badge variant="outline" className="text-xs">+{achievement.points} pts</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-3 sm:space-y-4 mt-3 sm:mt-4">
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">Reading Consistency</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base">This Week</span>
                    <span className="font-semibold text-sm sm:text-base">6/7 days</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base">This Month</span>
                    <span className="font-semibold text-sm sm:text-base">24/30 days</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base">Average Pages/Day</span>
                    <span className="font-semibold text-sm sm:text-base">23 pages</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base">Reading Speed</span>
                    <span className="font-semibold text-sm sm:text-base">2.1 pages/min</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">Reading Patterns</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3 sm:space-y-4">
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base">Favorite Reading Day</span>
                    <span className="font-semibold text-sm sm:text-base">Sunday</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base">Average Mood</span>
                    <span className="font-semibold text-sm sm:text-base">Focused 🎯</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base">Peak Reading Time</span>
                    <span className="font-semibold text-sm sm:text-base">8-10 PM</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base">Books This Year</span>
                    <span className="font-semibold text-sm sm:text-base">12 completed</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader className="pb-3 sm:pb-6">
                <CardTitle className="text-lg sm:text-xl">Monthly Reading Goal</CardTitle>
              </CardHeader>
              <CardContent className="pt-0">
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm sm:text-base">Goal: 2 books this month</span>
                    <span className="font-semibold text-sm sm:text-base">1.4/2 books</span>
                  </div>
                  <Progress value={70} className="h-3" />
                  <p className="text-sm text-gray-500">You're 70% toward your monthly goal! Keep it up!</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}