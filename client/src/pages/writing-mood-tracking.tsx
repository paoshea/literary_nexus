import { useEffect } from "react";
import { writingMoods, writingMoodScore } from "@shared/feature-contracts";
import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation } from "@tanstack/react-query";
import { queryClient, apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { CalendarDays, TrendingUp, Smile, Zap, Heart, Brain, Coffee, Target } from "lucide-react";
import { format, parseISO, startOfWeek, endOfWeek, eachDayOfInterval } from "date-fns";

interface MoodEntry {
  id: number;
  userId: string;
  date: string;
  mood: number;
  energy: number;
  motivation: number;
  notes: string;
  createdAt: string;
}

interface MoodFormData {
  mood: number;
  energy: number;
  motivation: number;
  notes: string;
}

const moodEmojis = {
  1: "😞", 2: "😕", 3: "😐", 4: "🙂", 5: "😊"
};

const energyEmojis = {
  1: "😴", 2: "😑", 3: "😐", 4: "⚡", 5: "🔥"
};

const motivationEmojis = {
  1: "😩", 2: "😔", 3: "😐", 4: "💪", 5: "🚀"
};

export default function WritingMoodTracking() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [moodData, setMoodData] = useState<MoodFormData>({
    mood: 3,
    energy: 3,
    motivation: 3,
    notes: ""
  });

  // Fetch mood history
  const { data: moodHistory, isLoading } = useQuery({
    queryKey: ['/api/motivation/mood-history'],
    enabled: !!user
  });

  // Fetch today's mood entry
  const { data: todayEntry } = useQuery({
    queryKey: ['/api/writing/mood-entries', selectedDate],
    queryFn: async () => (await apiRequest("GET", `/api/writing/mood-entries?date=${selectedDate}`)).json(),
    enabled: !!user
  });
  useEffect(() => {
    const entry = Array.isArray(todayEntry) ? todayEntry[0] : undefined;
    setMoodData(entry ? {
      mood: writingMoodScore(entry.mood), energy: entry.energy,
      motivation: entry.motivation, notes: entry.notes || "",
    } : { mood: 3, energy: 3, motivation: 3, notes: "" });
  }, [todayEntry, selectedDate]);

  // Create/update mood entry mutation
  const saveMoodMutation = useMutation({
    mutationFn: (data: MoodFormData) => {
      // Convert numeric mood to string for database
      return apiRequest('POST', '/api/writing/mood-entries', { 
        ...data, 
        mood: writingMoods[data.mood - 1],
        date: selectedDate 
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/motivation/mood-history'] });
      queryClient.invalidateQueries({ queryKey: ['/api/writing/mood-entries'] });
      toast({
        title: "Mood Entry Saved",
        description: "Your writing mood has been recorded successfully!"
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to save mood entry. Please try again.",
        variant: "destructive"
      });
    }
  });

  const handleSaveMood = () => {
    saveMoodMutation.mutate(moodData);
  };

  const getWeekData = () => {
    const historyArray = Array.isArray(moodHistory) ? moodHistory : [];
    
    const today = new Date();
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    const weekEnd = endOfWeek(today, { weekStartsOn: 1 });
    const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });
    
    return weekDays.map(day => {
      const dayStr = format(day, 'yyyy-MM-dd');
      const entry = historyArray.find((entry: MoodEntry) => 
        entry.date.split('T')[0] === dayStr
      );
      return {
        date: dayStr,
        day: format(day, 'EEE'),
        mood: writingMoodScore(entry?.mood),
        energy: entry?.energy || 0,
        motivation: entry?.motivation || 0,
        hasEntry: !!entry
      };
    });
  };

  const weekData = getWeekData();
  const historyArray = Array.isArray(moodHistory) ? moodHistory : [];
  const averages = historyArray.length > 0 ? {
    mood: historyArray.reduce((sum: number, entry: MoodEntry) => sum + writingMoodScore(entry.mood), 0) / historyArray.length,
    energy: historyArray.reduce((sum: number, entry: MoodEntry) => sum + entry.energy, 0) / historyArray.length,
    motivation: historyArray.reduce((sum: number, entry: MoodEntry) => sum + entry.motivation, 0) / historyArray.length
  } : { mood: 0, energy: 0, motivation: 0 };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 p-4">
        <div className="max-w-4xl mx-auto">
          <div className="animate-pulse space-y-6">
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/3"></div>
            <div className="grid gap-6 md:grid-cols-2">
              <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
              <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-100 dark:from-gray-900 dark:via-purple-900 dark:to-indigo-900 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center justify-center gap-2">
            <Brain className="w-8 h-8 text-purple-600" />
            Writing Mood Tracking
          </h1>
          <p className="text-gray-600 dark:text-gray-300">
            Track your daily writing mood, energy, and motivation levels
          </p>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          {/* Today's Mood Entry */}
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-purple-200 dark:border-purple-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CalendarDays className="w-5 h-5 text-purple-600" />
                Today's Mood Entry
              </CardTitle>
              <CardDescription>
                Record how you're feeling about your writing today
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* Mood Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Smile className="w-4 h-4" />
                    Mood
                  </label>
                  <span className="text-2xl">{moodEmojis[moodData.mood as keyof typeof moodEmojis]}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={moodData.mood}
                  onChange={(e) => setMoodData(prev => ({ ...prev, mood: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Poor</span>
                  <span>Excellent</span>
                </div>
              </div>

              {/* Energy Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    Energy Level
                  </label>
                  <span className="text-2xl">{energyEmojis[moodData.energy as keyof typeof energyEmojis]}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={moodData.energy}
                  onChange={(e) => setMoodData(prev => ({ ...prev, energy: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Drained</span>
                  <span>Energetic</span>
                </div>
              </div>

              {/* Motivation Slider */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <label className="text-sm font-medium flex items-center gap-2">
                    <Target className="w-4 h-4" />
                    Motivation
                  </label>
                  <span className="text-2xl">{motivationEmojis[moodData.motivation as keyof typeof motivationEmojis]}</span>
                </div>
                <input
                  type="range"
                  min="1"
                  max="5"
                  value={moodData.motivation}
                  onChange={(e) => setMoodData(prev => ({ ...prev, motivation: parseInt(e.target.value) }))}
                  className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer slider"
                />
                <div className="flex justify-between text-xs text-gray-500">
                  <span>Unmotivated</span>
                  <span>Inspired</span>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-2">
                <label className="text-sm font-medium">Notes (Optional)</label>
                <Textarea
                  placeholder="How are you feeling about your writing today? Any specific thoughts or reflections..."
                  value={moodData.notes}
                  onChange={(e) => setMoodData(prev => ({ ...prev, notes: e.target.value }))}
                  rows={3}
                />
              </div>

              <Button 
                onClick={handleSaveMood}
                disabled={saveMoodMutation.isPending}
                className="w-full bg-purple-600 hover:bg-purple-700"
              >
                {saveMoodMutation.isPending ? "Saving..." : "Save Mood Entry"}
              </Button>
            </CardContent>
          </Card>

          {/* Mood Analytics */}
          <div className="space-y-6">
            {/* Weekly Overview */}
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-purple-200 dark:border-purple-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-purple-600" />
                  This Week's Overview
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-7 gap-2 mb-4">
                  {weekData.map((day, index) => (
                    <div key={index} className="text-center">
                      <div className="text-xs font-medium text-gray-500 mb-1">{day.day}</div>
                      <div className={`w-8 h-8 rounded-full mx-auto flex items-center justify-center text-xs font-medium ${
                        day.hasEntry 
                          ? 'bg-purple-100 dark:bg-purple-900 text-purple-700 dark:text-purple-300 border-2 border-purple-300' 
                          : 'bg-gray-100 dark:bg-gray-700 text-gray-400 border-2 border-gray-200 dark:border-gray-600'
                      }`}>
                        {day.hasEntry && day.mood > 0 ? Math.round((day.mood + day.energy + day.motivation) / 3) : '-'}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Average Scores */}
            <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-purple-200 dark:border-purple-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Coffee className="w-5 h-5 text-purple-600" />
                  Your Averages
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <Smile className="w-4 h-4" />
                      Mood
                    </span>
                    <Badge variant="secondary">{averages.mood.toFixed(1)}/5</Badge>
                  </div>
                  <Progress value={averages.mood * 20} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <Zap className="w-4 h-4" />
                      Energy
                    </span>
                    <Badge variant="secondary">{averages.energy.toFixed(1)}/5</Badge>
                  </div>
                  <Progress value={averages.energy * 20} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-center">
                    <span className="text-sm font-medium flex items-center gap-2">
                      <Target className="w-4 h-4" />
                      Motivation
                    </span>
                    <Badge variant="secondary">{averages.motivation.toFixed(1)}/5</Badge>
                  </div>
                  <Progress value={averages.motivation * 20} className="h-2" />
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Recent Entries */}
        {historyArray.length > 0 && (
          <Card className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-sm border-purple-200 dark:border-purple-700">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="w-5 h-5 text-purple-600" />
                Recent Mood Entries
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {historyArray.slice(0, 5).map((entry: MoodEntry, index: number) => (
                  <div key={index} className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <div className="text-sm font-medium text-gray-600 dark:text-gray-300">
                        {format(parseISO(entry.date), 'MMM dd')}
                      </div>
                      <div className="flex gap-1">
                        <span>{moodEmojis[entry.mood as keyof typeof moodEmojis]}</span>
                        <span>{energyEmojis[entry.energy as keyof typeof energyEmojis]}</span>
                        <span>{motivationEmojis[entry.motivation as keyof typeof motivationEmojis]}</span>
                      </div>
                    </div>
                    {entry.notes && (
                      <div className="text-xs text-gray-500 dark:text-gray-400 max-w-xs truncate">
                        {entry.notes}
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <style dangerouslySetInnerHTML={{
        __html: `
          .slider::-webkit-slider-thumb {
            appearance: none;
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: #7c3aed;
            cursor: pointer;
            border: 2px solid #ffffff;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          }
          
          .slider::-moz-range-thumb {
            height: 20px;
            width: 20px;
            border-radius: 50%;
            background: #7c3aed;
            cursor: pointer;
            border: 2px solid #ffffff;
            box-shadow: 0 2px 4px rgba(0,0,0,0.2);
          }
        `
      }} />
    </div>
  );
}