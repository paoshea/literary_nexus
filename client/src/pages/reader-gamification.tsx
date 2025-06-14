import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useAuth } from "@/hooks/useAuth";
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
  Moon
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
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [engagementLevel, setEngagementLevel] = useState(7);
  const [todayPages, setTodayPages] = useState(0);
  const [readingTime, setReadingTime] = useState(0);
  const [moodNotes, setMoodNotes] = useState('');

  // Mock data - in real app this would come from API
  const streaks: ReadingStreak[] = [
    { type: 'reading', current: 18, best: 45, lastActivity: '2025-06-14' },
    { type: 'mood', current: 7, best: 21, lastActivity: '2025-06-14' },
    { type: 'engagement', current: 10, best: 30, lastActivity: '2025-06-14' }
  ];

  const achievements: ReaderAchievement[] = [
    {
      id: 'first-book',
      title: 'Page Turner',
      description: 'Complete your first book',
      icon: BookOpen,
      progress: 1,
      target: 1,
      completed: true,
      tier: 'bronze',
      points: 100
    },
    {
      id: 'speed-reader',
      title: 'Speed Reader',
      description: 'Read 100 pages in a single day',
      icon: Zap,
      progress: 75,
      target: 100,
      completed: false,
      tier: 'silver',
      points: 300
    },
    {
      id: 'night-owl',
      title: 'Night Owl',
      description: 'Read for 30 consecutive days',
      icon: Moon,
      progress: 18,
      target: 30,
      completed: false,
      tier: 'gold',
      points: 500
    },
    {
      id: 'mood-master',
      title: 'Mindful Reader',
      description: 'Track reading mood for 21 days',
      icon: Heart,
      progress: 7,
      target: 21,
      completed: false,
      tier: 'bronze',
      points: 200
    },
    {
      id: 'book-collector',
      title: 'Book Collector',
      description: 'Add 50 books to your library',
      icon: Trophy,
      progress: 23,
      target: 50,
      completed: false,
      tier: 'silver',
      points: 250
    }
  ];

  const moodOptions = [
    { value: 'energized', emoji: '⚡', label: 'Energized', color: 'bg-yellow-500' },
    { value: 'focused', emoji: '🎯', label: 'Focused', color: 'bg-blue-500' },
    { value: 'relaxed', emoji: '😌', label: 'Relaxed', color: 'bg-green-500' },
    { value: 'tired', emoji: '😴', label: 'Tired', color: 'bg-gray-500' },
    { value: 'distracted', emoji: '🤯', label: 'Distracted', color: 'bg-red-500' }
  ];

  const totalPoints = achievements.filter(a => a.completed).reduce((sum, a) => sum + a.points, 0);
  const currentLevel = Math.floor(totalPoints / 500) + 1;

  const handleMoodSubmit = () => {
    // In real app, this would save to database
    console.log('Reading mood entry:', {
      mood: selectedMood,
      engagement: engagementLevel,
      pages: todayPages,
      time: readingTime,
      notes: moodNotes,
      date: new Date().toISOString().split('T')[0]
    });
    
    // Reset form
    setSelectedMood('');
    setEngagementLevel(7);
    setTodayPages(0);
    setReadingTime(0);
    setMoodNotes('');
  };

  return (
    <div className="container mx-auto p-4 space-y-6">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold flex items-center justify-center gap-2">
          <Trophy className="w-8 h-8 text-purple-500" />
          Reader Achievements
        </h1>
        <p className="text-gray-600 dark:text-gray-300">
          Track your reading streaks, mood, and unlock reading milestones
        </p>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Trophy className="w-5 h-5 text-purple-500" />
              <div>
                <p className="text-2xl font-bold">{totalPoints}</p>
                <p className="text-sm text-gray-500">Total Points</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Flame className="w-5 h-5 text-orange-500" />
              <div>
                <p className="text-2xl font-bold">{streaks[0].current}</p>
                <p className="text-sm text-gray-500">Day Streak</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Award className="w-5 h-5 text-indigo-500" />
              <div>
                <p className="text-2xl font-bold">{achievements.filter(a => a.completed).length}</p>
                <p className="text-sm text-gray-500">Achievements</p>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Star className="w-5 h-5 text-amber-500" />
              <div>
                <p className="text-2xl font-bold">Level {currentLevel}</p>
                <p className="text-sm text-gray-500">Reader Level</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="mood" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="mood">Mood Tracker</TabsTrigger>
          <TabsTrigger value="streaks">Streaks</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="mood" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-pink-500" />
                Daily Reading Mood & Progress Check-in
              </CardTitle>
              <CardDescription>
                Track your reading mood and engagement to optimize your reading habits
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Mood Selection */}
              <div>
                <label className="text-sm font-medium mb-3 block">How are you feeling about reading today?</label>
                <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
                  {moodOptions.map((mood) => (
                    <Button
                      key={mood.value}
                      variant={selectedMood === mood.value ? "default" : "outline"}
                      className={`h-auto p-4 flex flex-col items-center gap-2 ${
                        selectedMood === mood.value ? mood.color + ' text-white' : ''
                      }`}
                      onClick={() => setSelectedMood(mood.value)}
                    >
                      <span className="text-2xl">{mood.emoji}</span>
                      <span className="text-sm">{mood.label}</span>
                    </Button>
                  ))}
                </div>
              </div>

              {/* Engagement Level */}
              <div>
                <label className="text-sm font-medium mb-3 block">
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
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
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
                  className="w-full p-2 border rounded-md dark:bg-gray-800 dark:border-gray-600"
                  placeholder="How long did you read today?"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="text-sm font-medium mb-2 block">Reading notes (optional)</label>
                <textarea
                  value={moodNotes}
                  onChange={(e) => setMoodNotes(e.target.value)}
                  className="w-full p-2 border rounded-md h-20 dark:bg-gray-800 dark:border-gray-600"
                  placeholder="Any thoughts about what you read? Favorite moments or insights?"
                />
              </div>

              <Button 
                onClick={handleMoodSubmit}
                disabled={!selectedMood}
                className="w-full"
              >
                <CheckCircle className="w-4 h-4 mr-2" />
                Submit Reading Check-in
              </Button>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="streaks" className="space-y-4">
          <div className="grid gap-4">
            {streaks.map((streak, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {streak.type === 'reading' && <BookOpen className="w-6 h-6 text-blue-500" />}
                      {streak.type === 'mood' && <Heart className="w-6 h-6 text-pink-500" />}
                      {streak.type === 'engagement' && <Star className="w-6 h-6 text-amber-500" />}
                      <div>
                        <h3 className="font-semibold capitalize">{streak.type} Streak</h3>
                        <p className="text-sm text-gray-500">Last activity: {streak.lastActivity}</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="flex items-center space-x-2">
                        <Flame className="w-5 h-5 text-orange-500" />
                        <span className="text-2xl font-bold">{streak.current}</span>
                      </div>
                      <p className="text-sm text-gray-500">Best: {streak.best} days</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4">
          <div className="grid gap-4">
            {achievements.map((achievement) => {
              const IconComponent = achievement.icon;
              const progressPercentage = (achievement.progress / achievement.target) * 100;
              
              return (
                <Card key={achievement.id} className={achievement.completed ? 'border-green-500' : ''}>
                  <CardContent className="p-6">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-4">
                        <div className={`p-3 rounded-full ${
                          achievement.completed ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-600'
                        }`}>
                          <IconComponent className="w-6 h-6" />
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center space-x-2 mb-2">
                            <h3 className="font-semibold">{achievement.title}</h3>
                            <Badge variant={achievement.tier === 'gold' ? 'default' : 'secondary'}>
                              {achievement.tier}
                            </Badge>
                            {achievement.completed && <CheckCircle className="w-4 h-4 text-green-500" />}
                          </div>
                          <p className="text-gray-600 mb-3">{achievement.description}</p>
                          <div className="space-y-2">
                            <div className="flex justify-between text-sm">
                              <span>Progress</span>
                              <span>{achievement.progress}/{achievement.target}</span>
                            </div>
                            <Progress value={progressPercentage} className="h-2" />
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
                <CardTitle>Reading Consistency</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>This Week</span>
                    <span className="font-semibold">6/7 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>This Month</span>
                    <span className="font-semibold">24/30 days</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Pages/Day</span>
                    <span className="font-semibold">23 pages</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Reading Speed</span>
                    <span className="font-semibold">2.1 pages/min</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Reading Patterns</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex justify-between">
                    <span>Favorite Reading Day</span>
                    <span className="font-semibold">Sunday</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Average Mood</span>
                    <span className="font-semibold">Focused 🎯</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Peak Reading Time</span>
                    <span className="font-semibold">8-10 PM</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Books This Year</span>
                    <span className="font-semibold">12 completed</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="md:col-span-2">
              <CardHeader>
                <CardTitle>Monthly Reading Goal</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex justify-between">
                    <span>Goal: 2 books this month</span>
                    <span className="font-semibold">1.4/2 books</span>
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