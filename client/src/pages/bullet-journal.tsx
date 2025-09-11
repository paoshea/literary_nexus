import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import { useAuth } from "@/hooks/useAuth";
import { getUserTier } from "@/lib/subscription-utils";
import { useToast } from "@/hooks/use-toast";
import type { BulletJournalReflection } from "@shared/schema";
import { 
  BookOpen, 
  Target, 
  Sparkles, 
  Plus, 
  Calendar,
  Tag,
  TrendingUp,
  Star,
  Circle,
  Minus,
  Check,
  BarChart3,
  Wand2,
  Flame,
  Trophy,
  Zap,
  Trash2,
  Heart,
  Sun,
  Lightbulb
} from "lucide-react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";

interface JournalEntry {
  id: number;
  entryType: 'task' | 'event' | 'note' | 'priority';
  content: string;
  tags: string[];
  entryDate: string;
  createdAt: string;
  isCompleted: boolean;
  isFavorite: boolean;
}

interface Goal {
  id: number;
  title: string;
  description: string;
  category: string;
  targetValue: number;
  currentProgress: number;
  targetDate: string;
  isActive: boolean;
  tags?: string[];
  isFavorite?: boolean;
}

interface AIPrompt {
  id: number;
  promptText: string;
  keywords: string[];
  category: string;
  isFavorite: boolean;
}

export default function BulletJournal() {
  const { user } = useAuth();
  const userTier = user ? getUserTier(user) : 'free';
  const queryClient = useQueryClient();
  const { toast } = useToast();
  
  const [activeTab, setActiveTab] = useState('journal');
  const [newEntry, setNewEntry] = useState('');
  const [newEntryTags, setNewEntryTags] = useState('');
  const [newGoal, setNewGoal] = useState({ title: '', description: '', targetValue: 0, targetDate: '' });
  const [promptKeywords, setPromptKeywords] = useState('');
  const [thoughtOfTheDay, setThoughtOfTheDay] = useState('');

  // Gamification data
  const { data: streakData } = useQuery<{currentStreak: number}>({
    queryKey: ['/api/bullet-journal/streak'],
    enabled: !!user
  });

  const { data: achievements } = useQuery<{totalPoints: number}>({
    queryKey: ['/api/bullet-journal/achievements'],
    enabled: !!user
  });

  // Fetch journal entries
  const { data: entries = [] } = useQuery<JournalEntry[]>({
    queryKey: ['/api/bullet-journal/entries'],
    enabled: !!user
  });

  // Fetch goals
  const { data: goals = [] } = useQuery<Goal[]>({
    queryKey: ['/api/bullet-journal/goals'],
    enabled: !!user
  });

  // Fetch AI prompts
  const { data: prompts = [] } = useQuery<AIPrompt[]>({
    queryKey: ['/api/bullet-journal/prompts'],
    enabled: !!user
  });

  // Generate daily thought on component mount
  useEffect(() => {
    const generateDailyThought = async () => {
      try {
        const response = await apiRequest('/api/bullet-journal/daily-thought', 'POST', {}) as any;
        setThoughtOfTheDay(response.thought);
      } catch (error) {
        // Fallback to inspirational quotes if AI fails
        const fallbackThoughts = [
          "Every small step forward is progress worth celebrating.",
          "Your thoughts shape your reality - make them count.",
          "Today is a blank page. What story will you write?",
          "Growth happens outside your comfort zone.",
          "Gratitude transforms what we have into enough."
        ];
        setThoughtOfTheDay(fallbackThoughts[Math.floor(Math.random() * fallbackThoughts.length)]);
      }
    };

    if (user) {
      generateDailyThought();
    }
  }, [user]);

  // Create journal entry mutation
  const createEntryMutation = useMutation({
    mutationFn: (data: any) => {
      console.log('Creating entry:', data);
      return apiRequest('/api/bullet-journal/entries', 'POST', data);
    },
    onSuccess: async (response) => {
      console.log('Entry created successfully:', response);
      try {
        const data = await response.json();

        // Show AI reflection if generated
        if (data.aiReflection) {
          toast({
            title: "✨ Nexus AI Reflection",
            description: data.aiReflection,
            duration: 8000,
          });
        }
      } catch (error) {
        console.log('Response does not contain JSON data');
      }

      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/entries'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/streak'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/achievements'] });
      setNewEntry('');
      setNewEntryTags('');
    },
    onError: (error) => console.error('Entry creation failed:', error)
  });

  const deleteEntryMutation = useMutation({
    mutationFn: (entryId: number) => {
      console.log('Deleting entry:', entryId);
      return apiRequest(`/api/bullet-journal/entries/${entryId}`, 'DELETE');
    },
    onSuccess: () => {
      console.log('Entry deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/entries'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/streak'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/achievements'] });
    },
    onError: (error) => console.error('Entry deletion failed:', error)
  });

  const toggleEntryFavoriteMutation = useMutation({
    mutationFn: (data: { entryId: number; isFavorite: boolean }) => {
      console.log('Toggling entry favorite:', data);
      return apiRequest(`/api/bullet-journal/entries/${data.entryId}`, 'PATCH', { isFavorite: data.isFavorite });
    },
    onSuccess: () => {
      console.log('Entry favorite toggled successfully');
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/entries'] });
    },
    onError: (error) => console.error('Entry favorite toggle failed:', error)
  });

  // Create goal mutation
  const createGoalMutation = useMutation({
    mutationFn: (data: any) => {
      console.log('Creating goal:', data);
      return apiRequest('POST', '/api/bullet-journal/goals', data);
    },
    onSuccess: (data) => {
      console.log('Goal created successfully:', data);
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/achievements'] });
      setNewGoal({ title: '', description: '', targetValue: 0, targetDate: '' });
    },
    onError: (error) => console.error('Goal creation failed:', error)
  });

  const deleteGoalMutation = useMutation({
    mutationFn: (goalId: number) => {
      console.log('Deleting goal:', goalId);
      return apiRequest('DELETE', `/api/bullet-journal/goals/${goalId}`);
    },
    onSuccess: () => {
      console.log('Goal deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/achievements'] });
    },
    onError: (error) => console.error('Goal deletion failed:', error)
  });

  // Generate AI prompt mutation  
  const generatePromptMutation = useMutation({
    mutationFn: (keywords: string) => {
      console.log('Generating prompt:', keywords);
      return apiRequest('POST', '/api/bullet-journal/prompts/generate', { keywords });
    },
    onSuccess: (data) => {
      console.log('Prompt generated successfully:', data);
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/prompts'] });
      setPromptKeywords('');
    },
    onError: (error) => console.error('Prompt generation failed:', error)
  });

  // Delete AI prompt mutation  
  const deletePromptMutation = useMutation({
    mutationFn: (promptId: number) => {
      console.log('Deleting prompt:', promptId);
      return apiRequest('DELETE', `/api/bullet-journal/prompts/${promptId}`);
    },
    onSuccess: () => {
      console.log('Prompt deleted successfully');
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/prompts'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/achievements'] });
    },
    onError: (error) => console.error('Prompt deletion failed:', error)
  });

  // Toggle prompt favorite mutation
  const togglePromptFavoriteMutation = useMutation({
    mutationFn: (promptId: number) => {
      console.log('Toggling prompt favorite:', promptId);
      return apiRequest('PATCH', `/api/bullet-journal/prompts/${promptId}`, { 
        isFavorite: true // Backend will toggle the current state
      });
    },
    onSuccess: () => {
      console.log('Prompt favorite toggled successfully');
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/prompts'] });
    },
    onError: (error) => console.error('Prompt favorite toggle failed:', error)
  });

  // Use prompt in journal mutation (creates an entry)
  const usePromptInJournalMutation = useMutation({
    mutationFn: (promptText: string) => {
      console.log('Using prompt in journal:', promptText);
      return apiRequest('POST', '/api/bullet-journal/entries', {
        entryType: 'reflection',
        content: `Reflection Prompt: ${promptText}\n\n[Write your thoughts here...]`,
        tags: ['reflection', 'nexus-one']
      });
    },
    onSuccess: (data) => {
      console.log('Prompt used in journal successfully:', data);
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/entries'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/streak'] });
      queryClient.invalidateQueries({ queryKey: ['/api/bullet-journal/achievements'] });
      setActiveTab('journal'); // Switch to journal tab to show the new entry
    },
    onError: (error) => console.error('Using prompt in journal failed:', error)
  });

  const handleAddEntry = () => {
    if (!newEntry.trim()) return;
    
    const tags = newEntryTags.split(',').map(tag => tag.trim()).filter(Boolean);
    createEntryMutation.mutate({
      entryType: 'note',
      content: newEntry,
      tags
    });
  };

  const handleAddGoal = () => {
    if (!newGoal.title.trim()) return;
    
    const goalData = {
      ...newGoal,
      category: 'personal',
      targetValue: newGoal.targetValue || 1,
      // Ensure targetDate is either null or a valid date string
      targetDate: newGoal.targetDate ? newGoal.targetDate : null,
      tags: []
    };
    
    createGoalMutation.mutate(goalData);
  };

  const handleGeneratePrompt = () => {
    if (!promptKeywords.trim()) return;
    generatePromptMutation.mutate(promptKeywords);
  };

  const getEntryIcon = (type: string) => {
    switch (type) {
      case 'task': return <Circle className="w-4 h-4" />;
      case 'event': return <Calendar className="w-4 h-4" />;
      case 'priority': return <Star className="w-4 h-4" />;
      default: return <Minus className="w-4 h-4" />;
    }
  };

  const getTierLimits = () => {
    switch (userTier) {
      case 'free': return { goals: 3, promptsPerDay: 5 };
      case 'reader': return { goals: 10, promptsPerDay: 25 };
      default: return { goals: 999, promptsPerDay: 999 };
    }
  };

  const limits = getTierLimits();

  return (
    <div className="container mx-auto px-4 py-4 sm:py-6 space-y-4 sm:space-y-6 max-w-4xl">
      {/* Header */}
      <div className="text-center space-y-3 sm:space-y-4">
        <h1 className="text-2xl sm:text-3xl font-bold">Bullet Journal</h1>
        <p className="text-sm sm:text-base text-muted-foreground px-4">Track your thoughts, goals, and inspiration</p>
      </div>

      {/* AI-Powered Thought for the Day */}
      {thoughtOfTheDay && (
        <Card className="max-w-2xl mx-auto bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950 dark:to-purple-950 border-blue-200 dark:border-blue-800">
          <CardContent className="p-6">
            <div className="flex items-start gap-3">
              <div className="flex-shrink-0">
                <div className="w-10 h-10 rounded-full bg-gradient-to-r from-blue-500 to-purple-500 flex items-center justify-center">
                  <Lightbulb className="w-5 h-5 text-white" />
                </div>
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-gray-900 dark:text-gray-100 mb-2 flex items-center gap-2">
                  <Sun className="w-4 h-4 text-amber-500" />
                  Thought for Today by Nexus One
                </h3>
                <p className="text-gray-700 dark:text-gray-300 italic leading-relaxed">
                  "{thoughtOfTheDay}"
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Gamification Cards */}
      <div className="text-center mb-8">
        
        {/* Gamification Stats - Mobile Responsive Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-4 mb-6 max-w-4xl mx-auto">
          <Card className="min-h-[80px] touch-target">
            <CardContent className="p-3 text-center">
              <div className="flex items-center justify-center mb-1">
                <Flame className="w-4 h-4 text-orange-500 mr-1" />
                <span className="text-xl sm:text-2xl font-bold text-orange-500">
                  {streakData?.currentStreak || 0}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Day Streak</p>
            </CardContent>
          </Card>
          
          <Card className="min-h-[80px] touch-target">
            <CardContent className="p-3 text-center">
              <div className="flex items-center justify-center mb-1">
                <Trophy className="w-4 h-4 text-yellow-500 mr-1" />
                <span className="text-xl sm:text-2xl font-bold text-yellow-500">
                  {achievements?.totalPoints || 0}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Points</p>
            </CardContent>
          </Card>
          
          <Card className="min-h-[80px] touch-target">
            <CardContent className="p-3 text-center">
              <div className="flex items-center justify-center mb-1">
                <Star className="w-4 h-4 text-purple-500 mr-1" />
                <span className="text-xl sm:text-2xl font-bold text-purple-500">
                  {(entries.filter((entry: any) => entry.isFavorite).length + 
                    goals.filter((goal: any) => goal.isFavorite).length + 
                    prompts.filter((prompt: any) => prompt.isFavorite).length) || 0}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Favorites</p>
            </CardContent>
          </Card>
          
          <Card className="min-h-[80px] touch-target">
            <CardContent className="p-3 text-center">
              <div className="flex items-center justify-center mb-1">
                <Zap className="w-4 h-4 text-blue-500 mr-1" />
                <span className="text-xl sm:text-2xl font-bold text-blue-500">
                  {entries?.length || 0}
                </span>
              </div>
              <p className="text-xs text-muted-foreground">Total Entries</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Main Tabs - Mobile Optimized */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
        <TabsList className="grid w-full grid-cols-3 h-12 sm:h-10">
          <TabsTrigger value="journal" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm min-h-[44px] touch-target">
            <BookOpen className="w-4 h-4" />
            <span className="hidden xs:inline">Journal</span>
            <span className="xs:hidden">Notes</span>
          </TabsTrigger>
          <TabsTrigger value="goals" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm min-h-[44px] touch-target">
            <Target className="w-4 h-4" />
            <span className="hidden xs:inline">Goals</span>
            <span className="xs:hidden">Goals</span>
          </TabsTrigger>
          <TabsTrigger value="prompts" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm min-h-[44px] touch-target">
            <Sparkles className="w-4 h-4" />
            <span className="hidden xs:inline">AI Prompts</span>
            <span className="xs:hidden">AI</span>
          </TabsTrigger>
        </TabsList>

        {/* Journal Tab */}
        <TabsContent value="journal" className="space-y-6">
          {/* New Entry Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Plus className="w-5 h-5" />
                New Journal Entry
              </CardTitle>
              <CardDescription>
                What's on your mind?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 p-4 sm:p-6">
              <div>
                <Textarea
                  placeholder="Start writing your thoughts, reflections, or tasks..."
                  value={newEntry}
                  onChange={(e) => setNewEntry(e.target.value)}
                  className="min-h-[120px] text-base sm:text-sm resize-none"
                />
              </div>
              <div>
                <Label htmlFor="tags" className="text-sm font-medium">Tags (comma-separated)</Label>
                <Input
                  id="tags"
                  placeholder="e.g., work, reflection, gratitude"
                  value={newEntryTags}
                  onChange={(e) => setNewEntryTags(e.target.value)}
                  className="mt-1 text-base sm:text-sm"
                />
                <div className="mt-3 flex flex-wrap gap-2">
                  {['gratitude', 'reflection', 'goals', 'work', 'personal', 'ideas', 'habits'].map((tag) => (
                    <Badge 
                      key={tag} 
                      variant="outline" 
                      className="cursor-pointer hover:bg-blue-50 text-xs touch-target min-h-[36px] px-3"
                      onClick={() => {
                        const currentTags = newEntryTags.split(',').map(t => t.trim()).filter(Boolean);
                        if (!currentTags.includes(tag)) {
                          setNewEntryTags(currentTags.length > 0 ? `${newEntryTags}, ${tag}` : tag);
                        }
                      }}
                    >
                      {tag}
                    </Badge>
                  ))}
                </div>
              </div>
              <Button 
                onClick={handleAddEntry}
                disabled={!newEntry.trim() || createEntryMutation.isPending}
                className="w-full min-h-[48px] touch-target text-base sm:text-sm"
              >
                <Plus className="w-4 h-4 mr-2" />
                {createEntryMutation.isPending ? 'Adding...' : 'Add Entry'}
              </Button>
            </CardContent>
          </Card>

          {/* Journal Entries */}
          <Card>
            <CardHeader>
              <CardTitle>My Journal</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {entries.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No journal entries yet. Start writing your first entry above!
                  </p>
                ) : (
                  entries.map((entry: JournalEntry) => (
                    <div key={entry.id} className="border rounded-lg p-4 space-y-2">
                      <div className="flex items-start gap-2">
                        {getEntryIcon(entry.entryType)}
                        <div className="flex-1">
                          <p className="text-sm text-muted-foreground mb-1">
                            {new Date(entry.createdAt).toLocaleDateString()} at{' '}
                            {new Date(entry.createdAt).toLocaleTimeString([], { 
                              hour: '2-digit', 
                              minute: '2-digit' 
                            })}
                          </p>
                          <p className="mb-2">{entry.content}</p>
                          {entry.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mb-2">
                              {entry.tags.map((tag, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  <Tag className="w-3 h-3 mr-1" />
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                          <div className="flex gap-2 mt-2">
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => toggleEntryFavoriteMutation.mutate({
                                entryId: entry.id,
                                isFavorite: !entry.isFavorite
                              })}
                            >
                              <Heart className={`w-3 h-3 mr-1 ${entry.isFavorite ? 'fill-current text-red-500' : ''}`} />
                              {entry.isFavorite ? 'Favorited' : 'Favorite'}
                            </Button>
                            <Button 
                              size="sm" 
                              variant="outline"
                              onClick={() => deleteEntryMutation.mutate(entry.id)}
                              className="text-red-600 hover:text-red-700"
                            >
                              <Trash2 className="w-3 h-3 mr-1" />
                              Delete
                            </Button>
                          </div>
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Goals Tab */}
        <TabsContent value="goals" className="space-y-6">
          {/* New Goal Card */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="w-5 h-5" />
                Set a New Goal
              </CardTitle>
              <CardDescription>
                What do you want to achieve?
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Input
                  placeholder="e.g., Read 5 books this month"
                  value={newGoal.title}
                  onChange={(e) => setNewGoal({...newGoal, title: e.target.value})}
                />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="target" className="text-sm font-medium">Target Value</Label>
                  <Input
                    id="target"
                    type="number"
                    placeholder="5"
                    value={newGoal.targetValue || ''}
                    onChange={(e) => setNewGoal({...newGoal, targetValue: parseInt(e.target.value) || 0})}
                    className="mt-1 text-base sm:text-sm"
                  />
                </div>
                <div>
                  <Label htmlFor="date" className="text-sm font-medium">Target Date</Label>
                  <Input
                    id="date"
                    type="date"
                    value={newGoal.targetDate}
                    onChange={(e) => setNewGoal({...newGoal, targetDate: e.target.value})}
                    className="mt-1 text-base sm:text-sm"
                  />
                </div>
              </div>
              <Button 
                onClick={handleAddGoal}
                disabled={!newGoal.title.trim() || createGoalMutation.isPending || goals.length >= limits.goals}
                className="w-full"
              >
                <Target className="w-4 h-4 mr-2" />
                Add Goal
              </Button>
              {goals.length >= limits.goals && (
                <p className="text-xs text-muted-foreground text-center">
                  {userTier === 'free' ? 'Upgrade to Reader tier for more goals' : `Goal limit: ${limits.goals}`}
                </p>
              )}
            </CardContent>
          </Card>

          {/* Goals List */}
          <Card>
            <CardHeader>
              <CardTitle>My Goals</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {goals.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No goals set yet. Create your first goal above!
                  </p>
                ) : (
                  goals.map((goal: Goal) => {
                    const progress = goal.targetValue > 0 ? (goal.currentProgress / goal.targetValue) * 100 : 0;
                    return (
                      <div key={goal.id} className="border rounded-lg p-4 space-y-3">
                        <div>
                          <h3 className="font-medium">{goal.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            Set on: {new Date(goal.targetDate).toLocaleDateString()}
                          </p>
                          {goal.tags && goal.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {goal.tags.map((tag, index) => (
                                <Badge key={index} variant="secondary" className="text-xs">
                                  {tag}
                                </Badge>
                              ))}
                            </div>
                          )}
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span>{goal.currentProgress} / {goal.targetValue}</span>
                            <span>{Math.round(progress)}%</span>
                          </div>
                          <Progress value={progress} className="h-2" />
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <Button 
                            size="sm" 
                            variant="outline"
                            className="min-h-[40px] touch-target flex-1 sm:flex-none"
                          >
                            <TrendingUp className="w-4 h-4 mr-1" />
                            <span className="hidden sm:inline">Update Progress</span>
                            <span className="sm:hidden">Update</span>
                          </Button>
                          <Button 
                            size="sm" 
                            variant="outline"
                            onClick={() => deleteGoalMutation.mutate(goal.id)}
                            className="text-red-600 hover:text-red-700 min-h-[40px] touch-target flex-1 sm:flex-none"
                          >
                            <Trash2 className="w-4 h-4 mr-1" />
                            <span className="hidden sm:inline">Delete</span>
                            <span className="sm:hidden">🗑️</span>
                          </Button>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* AI Prompts Tab */}
        <TabsContent value="prompts" className="space-y-6">
          {/* AI Prompt Generator */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5" />
                AI Journal Prompt Generator
              </CardTitle>
              <CardDescription>
                Enter keywords (e.g., "reflective writing", "anxiety", "creativity") to get a custom journal prompt.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="keywords">Keywords</Label>
                <Input
                  id="keywords"
                  placeholder="Enter keywords..."
                  value={promptKeywords}
                  onChange={(e) => setPromptKeywords(e.target.value)}
                />
              </div>
              <Button 
                onClick={handleGeneratePrompt}
                disabled={!promptKeywords.trim() || generatePromptMutation.isPending}
                className="w-full"
              >
                <Wand2 className="w-4 h-4 mr-2" />
                Generate Prompt
              </Button>
              <p className="text-xs text-muted-foreground text-center">
                {userTier === 'free' ? `${limits.promptsPerDay} prompts per day` : 'Unlimited prompts'}
              </p>
            </CardContent>
          </Card>

          {/* Generated Prompts */}
          <Card>
            <CardHeader>
              <CardTitle>Generated Prompts</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {prompts.length === 0 ? (
                  <p className="text-center text-muted-foreground py-8">
                    No prompts generated yet. Try generating your first prompt above!
                  </p>
                ) : (
                  prompts.map((prompt: AIPrompt) => (
                    <div key={prompt.id} className="border rounded-lg p-4 space-y-2">
                      <p className="font-medium">{prompt.promptText}</p>
                      {prompt.keywords.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {prompt.keywords.map((keyword, index) => (
                            <Badge key={index} variant="outline" className="text-xs">
                              {keyword}
                            </Badge>
                          ))}
                        </div>
                      )}
                      <div className="flex flex-wrap gap-2">
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => usePromptInJournalMutation.mutate(prompt.promptText)}
                          disabled={usePromptInJournalMutation.isPending}
                          className="min-h-[40px] touch-target flex-1 sm:flex-none"
                        >
                          <BookOpen className="w-4 h-4 mr-1" />
                          <span className="hidden sm:inline">Use in Journal</span>
                          <span className="sm:hidden">Use</span>
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => togglePromptFavoriteMutation.mutate(prompt.id)}
                          disabled={togglePromptFavoriteMutation.isPending}
                          className="min-h-[40px] touch-target flex-1 sm:flex-none"
                        >
                          <Star className={`w-4 h-4 mr-1 ${prompt.isFavorite ? 'fill-current text-yellow-500' : ''}`} />
                          <span className="hidden sm:inline">{prompt.isFavorite ? 'Favorited' : 'Favorite'}</span>
                          <span className="sm:hidden">❤️</span>
                        </Button>
                        <Button 
                          size="sm" 
                          variant="outline"
                          onClick={() => deletePromptMutation.mutate(prompt.id)}
                          className="text-red-600 hover:text-red-700 min-h-[40px] touch-target flex-1 sm:flex-none"
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          <span className="hidden sm:inline">Delete</span>
                          <span className="sm:hidden">🗑️</span>
                        </Button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}