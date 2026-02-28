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
  PenTool,
  BookOpen,
  Clock,
  Zap,
  Star,
  Heart,
  TrendingUp,
  Award,
  CheckCircle,
  BarChart3,
  Loader2,
  Shield,
  Snowflake
} from "lucide-react";

interface MoodEntry {
  date: string;
  mood: 'excellent' | 'good' | 'neutral' | 'poor' | 'terrible';
  productivity: number;
  wordsWritten: number;
  notes?: string;
}

interface Achievement {
  id: string;
  title: string;
  description: string;
  icon: any;
  badgeIcon?: string;
  badgeColor?: string;
  rarity?: string;
  progress: number;
  target: number;
  completed: boolean;
  tier: 'bronze' | 'silver' | 'gold' | 'platinum';
  points: number;
}

interface Streak {
  type: 'writing' | 'mood' | 'productivity';
  current: number;
  best: number;
  lastActivity: string;
}

export default function AuthorGamification() {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [productivityScore, setProductivityScore] = useState(7);
  const [todayWords, setTodayWords] = useState(0);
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
    mutationFn: (data: { mood: string; productivity: number; wordsWritten: number; notes: string }) =>
      apiRequest("POST", "/api/gamification/reading-mood", data),
    onSuccess: () => {
      toast({ title: "Mood logged!", description: "Your writing mood has been recorded." });
      queryClient.invalidateQueries({ queryKey: ["/api/gamification/streak"] });
      setSelectedMood('');
      setProductivityScore(7);
      setTodayWords(0);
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

  const streaks: Streak[] = [
    { 
      type: 'writing', 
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
      type: 'productivity', 
      current: (streakData as any)?.productivityStreak || 0, 
      best: (streakData as any)?.bestProductivityStreak || 0, 
      lastActivity: (streakData as any)?.lastProductivityDate || new Date().toISOString().split('T')[0]
    }
  ];

  const achievementsList = (achievementsData as any)?.achievements || achievementsData || [];
  const achievements: Achievement[] = achievementsList.length > 0 ? achievementsList.map((a: any) => {
    const ach = a.achievement || a;
    const category = ach.category || a.category;
    return {
      id: String(ach.id || a.id || a.achievementId),
      title: ach.name || ach.title || a.name || a.title || "Achievement",
      description: ach.description || a.description || "",
      icon: category === 'writing' ? PenTool : category === 'reading' ? BookOpen : Trophy,
      badgeIcon: ach.badgeIcon || ach.badge_icon || null,
      badgeColor: ach.badgeColor || ach.badge_color || null,
      rarity: ach.rarity || null,
      progress: Math.round((a.progressPercentage || a.progress || 0)),
      target: 100,
      completed: a.isCompleted || a.completed || false,
      tier: (ach.rarity === 'legendary' || ach.rarity === 'epic') ? 'gold' : ach.rarity === 'rare' ? 'silver' : 'bronze',
      points: ach.points || a.points || 0
    };
  }) : [
    { id: 'first-chapter', title: 'Chapter Master', description: 'Complete your first chapter', icon: BookOpen, progress: 0, target: 1, completed: false, tier: 'bronze' as const, points: 100 },
    { id: 'word-warrior', title: 'Word Warrior', description: 'Write 10,000 words', icon: PenTool, progress: 0, target: 10000, completed: false, tier: 'silver' as const, points: 250 },
    { id: 'streak-master', title: 'Streak Master', description: 'Maintain a 30-day writing streak', icon: Flame, progress: 0, target: 30, completed: false, tier: 'gold' as const, points: 500 },
  ];

  const moodOptions = [
    { value: 'excellent', emoji: '🚀', label: 'Excellent', color: 'bg-green-500' },
    { value: 'good', emoji: '😊', label: 'Good', color: 'bg-blue-500' },
    { value: 'neutral', emoji: '😐', label: 'Neutral', color: 'bg-gray-500' },
    { value: 'poor', emoji: '😔', label: 'Poor', color: 'bg-orange-500' },
    { value: 'terrible', emoji: '😰', label: 'Terrible', color: 'bg-red-500' }
  ];

  const totalPoints = (pointsData as any)?.totalPoints || achievements.filter(a => a.completed).reduce((sum, a) => sum + a.points, 0);

  const handleMoodSubmit = () => {
    if (!selectedMood) {
      toast({ title: "Please select a mood", variant: "destructive" });
      return;
    }
    moodMutation.mutate({
      mood: selectedMood,
      productivity: productivityScore,
      wordsWritten: todayWords,
      notes: moodNotes
    });
  };

  return (
    <div className="container mx-auto p-4 space-y-6 pt-20 sm:pt-16">
      {/* Page Title */}
      <div className="text-center space-y-2">
        <h1 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" />
          Author Achievements
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Track your writing streaks, mood, and unlock achievements
        </p>
      </div>

      {/* Stats Overview - Mobile Responsive Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4">
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <Trophy className="w-4 h-4 sm:w-5 sm:h-5 text-yellow-500 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-lg sm:text-2xl font-bold truncate">{totalPoints}</p>
                <p className="text-xs sm:text-sm text-gray-500 truncate">Total Points</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <Flame className="w-4 h-4 sm:w-5 sm:h-5 text-orange-500 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-lg sm:text-2xl font-bold truncate">{streaks[0].current}</p>
                <p className="text-xs sm:text-sm text-gray-500 truncate">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <Award className="w-4 h-4 sm:w-5 sm:h-5 text-purple-500 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-lg sm:text-2xl font-bold truncate">{achievements.filter(a => a.completed).length}</p>
                <p className="text-xs sm:text-sm text-gray-500 truncate">Achievements</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-3 sm:p-4">
            <div className="flex items-center space-x-2">
              <BarChart3 className="w-4 h-4 sm:w-5 sm:h-5 text-blue-500 flex-shrink-0" />
              <div className="min-w-0 flex-1">
                <p className="text-lg sm:text-2xl font-bold truncate">Level 3</p>
                <p className="text-xs sm:text-sm text-gray-500 truncate">Author Level</p>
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

        <TabsContent value="mood" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-red-500" />
                Daily Mood & Productivity Check-in
              </CardTitle>
              <CardDescription>
                Track your writing mood and productivity to build consistent habits
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Mood Selection */}
              <div>
                <label className="text-sm font-medium mb-3 block">How are you feeling about writing today?</label>
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 sm:gap-3">
                  {moodOptions.map((mood) => (
                    <Button
                      key={mood.value}
                      variant={selectedMood === mood.value ? "default" : "outline"}
                      className={`h-auto p-2 sm:p-4 flex flex-col items-center gap-1 sm:gap-2 ${
                        selectedMood === mood.value ? mood.color + ' text-white' : ''
                      }`}
                      onClick={() => setSelectedMood(mood.value)}
                    >
                      <span className="text-lg sm:text-2xl">{mood.emoji}</span>
                      <span className="text-xs sm:text-sm">{mood.label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Productivity Score */}
              <div>
                <label className="text-sm font-medium mb-3 block">
                  Productivity Level: {productivityScore}/10
                </label>
                <input
                  type="range"
                  min="1"
                  max="10"
                  value={productivityScore}
                  onChange={(e) => setProductivityScore(parseInt(e.target.value))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                />
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Low</span>
                  <span>High</span>
                </div>
              </div>

              {/* Words Written */}
              <div>
                <label className="text-sm font-medium mb-2 block">Words written today</label>
                <input
                  type="number"
                  value={todayWords}
                  onChange={(e) => setTodayWords(parseInt(e.target.value) || 0)}
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  placeholder="Enter word count..."
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium mb-2 block">Notes (optional)</label>
                <textarea
                  value={moodNotes}
                  onChange={(e) => setMoodNotes(e.target.value)}
                  className="w-full p-2 border rounded-md h-20 dark:bg-gray-800 dark:border-gray-600"
                  placeholder="How did your writing session go? Any insights or challenges?"
                />
              </div>

              <Button 
                onClick={handleMoodSubmit}
                disabled={!selectedMood}
                className="w-full"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Submit Today's Check-in
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="streaks" className="space-y-4">
          {/* Freeze shields info banner */}
          <Card className="border-blue-200 bg-blue-50 dark:bg-blue-950/30 dark:border-blue-800">
            <CardContent className="p-4 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <Shield className="w-6 h-6 text-blue-500 flex-shrink-0" />
                <div>
                  <p className="font-semibold text-blue-800 dark:text-blue-200">Streak Shields</p>
                  <p className="text-sm text-blue-600 dark:text-blue-400">Protect a streak for one missed day. Earn 1 shield per week by completing challenges.</p>
                </div>
              </div>
              <div className="text-right flex-shrink-0">
                <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">{(streakData as any)?.freezesAvailable ?? 1}</p>
                <p className="text-xs text-blue-500">available</p>
              </div>
            </CardContent>
          </Card>
          <div className="grid gap-4">
            {streaks.map((streak, index) => {
              const isFrozen = streak.type === 'writing'
                ? (streakData as any)?.writingFrozen
                : streak.type === 'reading'
                ? (streakData as any)?.readingFrozen
                : false;
              const canFreeze = streak.type === 'writing' || streak.type === 'reading';
              return (
                <Card key={index} className={isFrozen ? 'border-blue-400 bg-blue-50 dark:bg-blue-950/20' : ''}>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between gap-3">
                      <div className="flex items-center space-x-3 min-w-0">
                        {streak.type === 'writing' && <PenTool className="w-6 h-6 text-blue-500 flex-shrink-0" />}
                        {streak.type === 'mood' && <Heart className="w-6 h-6 text-red-500 flex-shrink-0" />}
                        {streak.type === 'productivity' && <Zap className="w-6 h-6 text-yellow-500 flex-shrink-0" />}
                        <div className="min-w-0">
                          <div className="flex items-center gap-2">
                            <h3 className="font-semibold capitalize">{streak.type} Streak</h3>
                            {isFrozen && (
                              <Badge variant="secondary" className="bg-blue-100 text-blue-700 text-xs">
                                <Snowflake className="w-3 h-3 mr-1" />
                                Frozen
                              </Badge>
                            )}
                          </div>
                          <p className="text-sm text-gray-500">Best: {streak.best} days</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <div className="text-right">
                          <div className="flex items-center space-x-1">
                            <Flame className={`w-5 h-5 ${isFrozen ? 'text-blue-400' : 'text-orange-500'}`} />
                            <span className="text-2xl font-bold">{streak.current}</span>
                          </div>
                          <p className="text-xs text-gray-500">days</p>
                        </div>
                        {canFreeze && !isFrozen && streak.current > 0 && (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-blue-300 text-blue-600 hover:bg-blue-50"
                            disabled={freezeMutation.isPending || ((streakData as any)?.freezesAvailable ?? 0) < 1}
                            onClick={() => freezeMutation.mutate(streak.type as 'writing' | 'reading')}
                          >
                            <Shield className="w-3 h-3 mr-1" />
                            Freeze
                          </Button>
                        )}
                        {isFrozen && (
                          <div className="text-xs text-blue-500 text-center">
                            <Snowflake className="w-4 h-4 mx-auto" />
                            Protected
                          </div>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-3 sm:space-y-4">
          <div className="grid gap-3 sm:gap-4">
            {achievements.map((achievement) => {
              const IconComponent = achievement.icon;
              const progressPercentage = (achievement.progress / achievement.target) * 100;
              
              return (
                <Card key={achievement.id} className={achievement.completed ? 'border-green-500' : ''}>
                  <CardContent className="p-4 sm:p-6">
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-start space-x-2 sm:space-x-4 min-w-0 flex-1">
                        {achievement.badgeIcon ? (
                        <div
                          className="w-10 h-10 sm:w-12 sm:h-12 rounded-full flex-shrink-0 flex items-center justify-center text-xl sm:text-2xl"
                          style={{ backgroundColor: achievement.badgeColor ? `${achievement.badgeColor}22` : undefined }}
                          title={achievement.rarity || undefined}
                        >
                          {achievement.badgeIcon}
                        </div>
                      ) : (
                        <div className={`p-2 sm:p-3 rounded-full flex-shrink-0 ${
                          achievement.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          <IconComponent className="w-4 h-4 sm:w-6 sm:h-6" />
                        </div>
                      )}
                        <div className="flex-1 min-w-0">
                          <div className="flex flex-col sm:flex-row sm:items-center gap-1 sm:gap-2 mb-2">
                            <h3 className="font-semibold text-sm sm:text-base truncate">{achievement.title}</h3>
                            <div className="flex items-center gap-1 sm:gap-2">
                              <Badge variant={achievement.tier === 'gold' ? 'default' : 'secondary'} className="text-xs">
                                {achievement.tier}
                              </Badge>
                              {achievement.completed && <CheckCircle className="w-3 h-3 sm:w-4 sm:h-4 text-green-500 flex-shrink-0" />}
                            </div>
                          </div>
                          <p className="text-gray-600 mb-2 sm:mb-3 text-sm line-clamp-2">{achievement.description}</p>
                          <div className="space-y-1 sm:space-y-2">
                            <div className="flex justify-between text-xs sm:text-sm">
                              <span>Progress</span>
                              <span>{achievement.progress}/{achievement.target}</span>
                            </div>
                            <Progress value={progressPercentage} className="h-1.5 sm:h-2" />
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <Badge variant="outline">+{achievement.points} pts</Badge>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Writing Consistency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>This Week</span>
                    <span className="font-semibold">5/7 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>This Month</span>
                    <span className="font-semibold">18/30 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Words/Day</span>
                    <span className="font-semibold">847 words</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Mood Patterns</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Most Productive Day</span>
                    <span className="font-semibold">Tuesday</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Mood</span>
                    <span className="font-semibold">Good 😊</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Peak Writing Time</span>
                    <span className="font-semibold">9-11 AM</span>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}