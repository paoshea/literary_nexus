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
  PenTool,
  BookOpen,
  Clock,
  Zap,
  Star,
  Heart,
  TrendingUp,
  Award,
  CheckCircle,
  BarChart3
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
  const { user } = useAuth();
  const [selectedMood, setSelectedMood] = useState<string>('');
  const [productivityScore, setProductivityScore] = useState(7);
  const [todayWords, setTodayWords] = useState(0);
  const [moodNotes, setMoodNotes] = useState('');

  // Mock data - in real app this would come from API
  const streaks: Streak[] = [
    { type: 'writing', current: 12, best: 28, lastActivity: '2025-06-14' },
    { type: 'mood', current: 5, best: 15, lastActivity: '2025-06-14' },
    { type: 'productivity', current: 8, best: 20, lastActivity: '2025-06-14' }
  ];

  const achievements: Achievement[] = [
    {
      id: 'first-chapter',
      title: 'Chapter Master',
      description: 'Complete your first chapter',
      icon: BookOpen,
      progress: 1,
      target: 1,
      completed: true,
      tier: 'bronze',
      points: 100
    },
    {
      id: 'word-warrior',
      title: 'Word Warrior',
      description: 'Write 10,000 words',
      icon: PenTool,
      progress: 7500,
      target: 10000,
      completed: false,
      tier: 'silver',
      points: 250
    },
    {
      id: 'streak-master',
      title: 'Streak Master',
      description: 'Maintain a 30-day writing streak',
      icon: Flame,
      progress: 12,
      target: 30,
      completed: false,
      tier: 'gold',
      points: 500
    },
    {
      id: 'mood-tracker',
      title: 'Mood Master',
      description: 'Track your mood for 14 consecutive days',
      icon: Heart,
      progress: 5,
      target: 14,
      completed: false,
      tier: 'bronze',
      points: 150
    }
  ];

  const moodOptions = [
    { value: 'excellent', emoji: '🚀', label: 'Excellent', color: 'bg-green-500' },
    { value: 'good', emoji: '😊', label: 'Good', color: 'bg-blue-500' },
    { value: 'neutral', emoji: '😐', label: 'Neutral', color: 'bg-gray-500' },
    { value: 'poor', emoji: '😔', label: 'Poor', color: 'bg-orange-500' },
    { value: 'terrible', emoji: '😰', label: 'Terrible', color: 'bg-red-500' }
  ];

  const totalPoints = achievements.filter(a => a.completed).reduce((sum, a) => sum + a.points, 0);

  const handleMoodSubmit = () => {
    // In real app, this would save to database
    console.log('Mood entry:', {
      mood: selectedMood,
      productivity: productivityScore,
      words: todayWords,
      notes: moodNotes,
      date: new Date().toISOString().split('T')[0]
    });
    
    // Reset form
    setSelectedMood('');
    setProductivityScore(7);
    setTodayWords(0);
    setMoodNotes('');
  };

  return (
    <div className="container mx-auto p-4 space-y-6 pt-20 sm:pt-16">


      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center space-x-2">
              <Trophy className="w-5 h-5 text-yellow-500" />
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
              <Award className="w-5 h-5 text-purple-500" />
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
              <BarChart3 className="w-5 h-5 text-blue-500" />
              <div>
                <p className="text-2xl font-bold">Level 3</p>
                <p className="text-sm text-gray-500">Author Level</p>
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
          <div className="grid gap-4">
            {streaks.map((streak, index) => (
              <Card key={index}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      {streak.type === 'writing' && <PenTool className="w-6 h-6 text-blue-500" />}
                      {streak.type === 'mood' && <Heart className="w-6 h-6 text-red-500" />}
                      {streak.type === 'productivity' && <Zap className="w-6 h-6 text-yellow-500" />}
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

      {/* Footer Header */}
      <div className="text-center space-y-2 pt-8 border-t">
        <h2 className="text-2xl font-bold flex items-center justify-center gap-2">
          <Trophy className="w-6 h-6 text-yellow-500" />
          Author Achievements
        </h2>
        <p className="text-gray-600 dark:text-gray-300">
          Track your writing streaks, mood, and unlock achievements
        </p>
      </div>
    </div>
  );
}