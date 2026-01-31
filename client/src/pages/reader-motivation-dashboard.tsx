import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Slider } from '@/components/ui/slider';
import { toast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { useAuth } from '@/hooks/useAuth';
import { cn } from '@/lib/utils';
import { 
  BookOpen, 
  Target, 
  TrendingUp, 
  Award, 
  BarChart3, 
  Heart, 
  Star, 
  Trophy, 
  Clock,
  Plus,
  Zap,
  Flame,
  Brain,
  Eye,
  Calendar,
  Users,
  MessageSquare,
  ThumbsUp
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, BarChart, Bar, PieChart, Pie, Cell } from 'recharts';
import { motion, AnimatePresence } from 'framer-motion';

const emojiCategories = {
  reading: {
    name: 'Reading',
    emojis: ['📚', '📖', '📕', '📗', '📘', '📙', '📓', '📔', '🔖', '📑']
  },
  emotions: {
    name: 'Emotions',
    emojis: ['😊', '😍', '🤔', '😢', '😮', '🥳', '😎', '🤩', '😇', '🥰']
  },
  achievements: {
    name: 'Achievements', 
    emojis: ['🏆', '🎯', '⭐', '🌟', '💪', '🔥', '✨', '💎', '🏅', '🎖️']
  },
  reactions: {
    name: 'Reactions',
    emojis: ['👍', '👏', '❤️', '💯', '🙌', '👀', '💭', '💡', '🎉', '✅']
  }
};

const EmojiPicker = ({ onEmojiSelect, trigger }: { 
  onEmojiSelect: (emoji: string) => void; 
  trigger: React.ReactElement;
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [activeCategory, setActiveCategory] = useState<keyof typeof emojiCategories>('reading');
  const [recentEmojis, setRecentEmojis] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem('recentEmojis');
      return saved ? JSON.parse(saved) : [];
    } catch { return []; }
  });

  const handleEmojiSelect = (emoji: string) => {
    onEmojiSelect(emoji);
    setIsOpen(false);
    
    const updatedRecent = [emoji, ...recentEmojis.filter(e => e !== emoji)].slice(0, 8);
    setRecentEmojis(updatedRecent);
    try {
      localStorage.setItem('recentEmojis', JSON.stringify(updatedRecent));
    } catch {}
  };

  return (
    <div className="relative">
      {React.cloneElement(trigger, {
        onClick: () => setIsOpen(!isOpen)
      })}

      <AnimatePresence>
        {isOpen && (
          <>
            <div 
              className="fixed inset-0 z-40" 
              onClick={() => setIsOpen(false)}
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: -10 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: -10 }}
              className="absolute top-full left-0 mt-2 p-3 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg shadow-xl z-50 w-72"
            >
              {recentEmojis.length > 0 && (
                <div className="mb-3">
                  <p className="text-xs text-gray-500 dark:text-gray-400 mb-1 font-medium">Recent</p>
                  <div className="flex flex-wrap gap-1">
                    {recentEmojis.map((emoji, idx) => (
                      <button
                        key={`recent-${idx}`}
                        onClick={() => handleEmojiSelect(emoji)}
                        className="text-xl hover:bg-gray-100 dark:hover:bg-gray-700 rounded p-1.5 transition-colors"
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                </div>
              )}
              
              <div className="flex gap-1 mb-2 border-b border-gray-200 dark:border-gray-700 pb-2">
                {Object.entries(emojiCategories).map(([key, category]) => (
                  <button
                    key={key}
                    onClick={() => setActiveCategory(key as keyof typeof emojiCategories)}
                    className={cn(
                      "px-2 py-1 text-xs rounded transition-colors",
                      activeCategory === key
                        ? "bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300"
                        : "hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-600 dark:text-gray-400"
                    )}
                  >
                    {category.name}
                  </button>
                ))}
              </div>
              
              <div className="grid grid-cols-5 gap-1">
                {emojiCategories[activeCategory].emojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => handleEmojiSelect(emoji)}
                    className="text-xl hover:bg-gray-100 dark:hover:bg-gray-700 rounded p-1.5 transition-colors hover:scale-110"
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  );
};

const tierIcons: Record<string, string> = {
  bronze: '🥉',
  silver: '🥈', 
  gold: '🥇',
  platinum: '💎',
  diamond: '👑'
};

const tierColors: Record<string, string> = {
  bronze: 'from-amber-600 to-amber-800',
  silver: 'from-gray-300 to-gray-500',
  gold: 'from-yellow-400 to-yellow-600',
  platinum: 'from-cyan-300 to-cyan-500',
  diamond: 'from-purple-400 to-pink-500'
};

const confettiColors = ['#FFD700', '#FF6B6B', '#4ECDC4', '#45B7D1', '#96CEB4', '#FFEAA7'];

const AchievementCelebration = ({ achievements, onComplete }: {
  achievements: Array<{
    name?: string;
    title?: string;
    description?: string;
    tier?: string;
    pointsValue?: number;
    iconName?: string;
  }>;
  onComplete: () => void;
}) => {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showConfetti, setShowConfetti] = useState(true);
  const [windowHeight, setWindowHeight] = useState(800);
  
  const confettiParticles = React.useMemo(() => 
    [...Array(50)].map((_, i) => ({
      id: i,
      left: (i * 2 + (i % 7) * 5) % 100,
      duration: 2 + (i % 5) * 0.5,
      delay: (i % 10) * 0.05,
      rotation: (i * 15) % 360 - 180,
      color: confettiColors[i % 6]
    })), []
  );

  React.useEffect(() => {
    if (typeof window !== 'undefined') {
      setWindowHeight(window.innerHeight);
    }
  }, []);
  
  const currentAchievement = achievements[currentIndex];
  const tier = currentAchievement?.tier || 'gold';
  const tierIcon = tierIcons[tier] || '🏆';
  const tierColor = tierColors[tier] || tierColors.gold;

  const handleNext = () => {
    if (currentIndex < achievements.length - 1) {
      setCurrentIndex(prev => prev + 1);
    } else {
      onComplete();
    }
  };

  return (
    <AnimatePresence>
      <motion.div 
        className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
      >
        {showConfetti && (
          <div className="absolute inset-0 pointer-events-none overflow-hidden">
            {confettiParticles.map((particle) => (
              <motion.div
                key={particle.id}
                className="absolute w-3 h-3 rounded-full"
                style={{
                  left: `${particle.left}%`,
                  backgroundColor: particle.color
                }}
                initial={{ y: -20, opacity: 1, rotate: 0 }}
                animate={{ 
                  y: windowHeight + 20,
                  opacity: [1, 1, 0],
                  rotate: particle.rotation
                }}
                transition={{ 
                  duration: particle.duration,
                  delay: particle.delay,
                  ease: 'easeOut'
                }}
                onAnimationComplete={() => particle.id === 0 && setShowConfetti(false)}
              />
            ))}
          </div>
        )}

        <motion.div
          initial={{ opacity: 0, scale: 0.5, y: 50 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.5, y: 50 }}
          transition={{ type: 'spring', damping: 15 }}
          className="relative bg-white dark:bg-gray-800 rounded-2xl p-8 max-w-md mx-4 text-center shadow-2xl border border-gray-200 dark:border-gray-700"
        >
          <motion.div
            className={`absolute -top-8 left-1/2 -translate-x-1/2 w-16 h-16 rounded-full bg-gradient-to-br ${tierColor} flex items-center justify-center shadow-lg`}
            initial={{ scale: 0, rotate: -180 }}
            animate={{ scale: 1, rotate: 0 }}
            transition={{ type: 'spring', delay: 0.2 }}
          >
            <span className="text-3xl">{tierIcon}</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-6"
          >
            <h2 className="text-2xl font-bold mb-1 text-gray-900 dark:text-gray-100">
              Achievement Unlocked!
            </h2>
            {achievements.length > 1 && (
              <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">
                {currentIndex + 1} of {achievements.length}
              </p>
            )}
          </motion.div>

          <motion.div
            key={currentIndex}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            className="my-6"
          >
            <motion.div
              animate={{ scale: [1, 1.1, 1] }}
              transition={{ repeat: 2, duration: 0.5 }}
              className="text-6xl mb-4"
            >
              {currentAchievement?.iconName || tierIcon}
            </motion.div>
            
            <h3 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              {currentAchievement?.name || currentAchievement?.title || "New Achievement"}
            </h3>
            
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              {currentAchievement?.description || "You've reached a new milestone!"}
            </p>

            {currentAchievement?.pointsValue && (
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ delay: 0.5, type: 'spring' }}
                className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-yellow-100 to-amber-100 dark:from-yellow-900/30 dark:to-amber-900/30 rounded-full"
              >
                <Star className="w-5 h-5 text-yellow-500" />
                <span className="font-bold text-yellow-700 dark:text-yellow-400">
                  +{currentAchievement.pointsValue} XP
                </span>
              </motion.div>
            )}
          </motion.div>

          {achievements.length > 1 && (
            <div className="flex justify-center gap-1.5 mb-4">
              {achievements.map((_, idx) => (
                <motion.div
                  key={idx}
                  className={`w-2 h-2 rounded-full ${
                    idx === currentIndex 
                      ? 'bg-blue-500' 
                      : idx < currentIndex 
                        ? 'bg-green-500' 
                        : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                  animate={idx === currentIndex ? { scale: [1, 1.3, 1] } : {}}
                  transition={{ repeat: Infinity, duration: 1 }}
                />
              ))}
            </div>
          )}

          <Button 
            onClick={handleNext} 
            className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white font-semibold py-3"
            size="lg"
          >
            {currentIndex < achievements.length - 1 ? 'Next Achievement' : 'Awesome!'}
          </Button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
};

interface ReadingStats {
  totalBooksRead: number;
  totalPagesRead: number;
  totalReadingTime: number;
  currentStreak: number;
  longestStreak: number;
  averageReadingSpeed: number;
  level: number;
  experiencePoints: number;
  pointsToNextLevel: number;
  weeklyGoalProgress: number;
  monthlyGoalProgress: number;
  completedGoals: number;
}

interface ReadingGoal {
  id: string;
  title: string;
  description: string;
  type: 'books' | 'pages' | 'time' | 'streak';
  targetValue: number;
  currentProgress: number;
  deadline: string;
  status: 'active' | 'completed' | 'paused';
}

interface ReadingAchievement {
  id: string;
  title: string;
  description: string;
  category: 'milestone' | 'consistency' | 'exploration' | 'community';
  tier: 'bronze' | 'silver' | 'gold' | 'platinum' | 'diamond';
  isCompleted: boolean;
  progress: number;
  progressRequired: number;
  completedAt?: string;
  iconName: string;
  pointsValue: number;
}

interface CommunityPost {
  id: string;
  user: {
    name: string;
    avatar?: string;
    level: number;
  };
  content: string;
  timestamp: string;
  reactions: Array<{
    emoji: string;
    count: number;
    userReacted: boolean;
  }>;
  bookReference?: {
    title: string;
    author: string;
  };
}

interface ReadingSession {
  id: string;
  bookTitle: string;
  pagesRead: number;
  timeSpent: number;
  mood: 'excited' | 'engaged' | 'neutral' | 'tired' | 'distracted';
  notes?: string;
  date: string;
}

export default function ReaderMotivationDashboard() {
  const { user, isAuthenticated } = useAuth();
  const queryClient = useQueryClient();
  
  const [activeTab, setActiveTab] = useState('overview');
  const [goalDialog, setGoalDialog] = useState(false);
  const [sessionDialog, setSessionDialog] = useState(false);
  const [moodDialog, setMoodDialog] = useState(false);
  const [celebrationData, setCelebrationData] = useState<any>(null);
  
  // Form states
  const [newGoal, setNewGoal] = useState({
    title: '',
    type: 'books' as const,
    targetValue: 1,
    deadline: ''
  });
  
  const [newSession, setNewSession] = useState({
    bookTitle: '',
    pagesRead: 0,
    timeSpent: 0,
    mood: 'engaged' as const,
    notes: ''
  });
  
  const [moodEntry, setMoodEntry] = useState({
    mood: 'engaged' as const,
    focusLevel: 3,
    comprehensionLevel: 3,
    energyLevel: 3,
    readingContext: '',
    notes: ''
  });

  // Fetch reading analytics data
  const { data: readingStats, isLoading: statsLoading } = useQuery<ReadingStats>({
    queryKey: ['/api/reading/analytics'],
    enabled: isAuthenticated,
  });

  // Fetch reading goals
  const { data: readingGoals, isLoading: goalsLoading } = useQuery<ReadingGoal[]>({
    queryKey: ['/api/reading/goals'],
    enabled: isAuthenticated,
  });

  // Fetch reading achievements
  const { data: readingAchievements, isLoading: achievementsLoading } = useQuery<ReadingAchievement[]>({
    queryKey: ['/api/reading/achievements'],
    enabled: isAuthenticated,
  });

  // Fetch community posts
  const { data: communityPosts, isLoading: postsLoading } = useQuery<CommunityPost[]>({
    queryKey: ['/api/reading/community-posts'],
    enabled: isAuthenticated,
  });

  // Fetch recent reading sessions
  const { data: recentSessions, isLoading: sessionsLoading } = useQuery<ReadingSession[]>({
    queryKey: ['/api/reading/sessions'],
    enabled: isAuthenticated,
  });

  // Create reading goal mutation
  const createGoalMutation = useMutation({
    mutationFn: (goalData: any) => apiRequest('POST', '/api/reading/goals', goalData),
    onSuccess: async (response) => {
      const data = await response.json();
      queryClient.invalidateQueries({ queryKey: ['/api/reading/goals'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      
      if (data?.newAchievements?.length > 0) {
        setCelebrationData({
          type: 'achievement',
          achievements: data.newAchievements
        });
      }
      
      setGoalDialog(false);
      setNewGoal({ title: '', type: 'books', targetValue: 1, deadline: '' });
      
      toast({
        title: "Reading Goal Created",
        description: "Your new reading goal has been set successfully!"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to create reading goal",
        variant: "destructive"
      });
    }
  });

  // Record reading session mutation
  const recordSessionMutation = useMutation({
    mutationFn: (sessionData: any) => apiRequest('POST', '/api/reading/sessions', sessionData),
    onSuccess: async (response) => {
      const data = await response.json();
      queryClient.invalidateQueries({ queryKey: ['/api/reading/sessions'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reading/analytics'] });
      queryClient.invalidateQueries({ queryKey: ['/api/reading/achievements'] });
      
      if (data?.newAchievements?.length > 0) {
        setCelebrationData({
          type: 'achievement',
          achievements: data.newAchievements
        });
      }
      
      setSessionDialog(false);
      setNewSession({ bookTitle: '', pagesRead: 0, timeSpent: 0, mood: 'engaged', notes: '' });
      
      toast({
        title: "Reading Session Recorded",
        description: `Great job! You read ${newSession.pagesRead} pages in ${newSession.timeSpent} minutes.`
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record reading session",
        variant: "destructive"
      });
    }
  });

  // Mood entry mutation
  const recordMoodMutation = useMutation({
    mutationFn: (moodData: any) => apiRequest('POST', '/api/reading/mood-entries', moodData),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/mood-history'] });
      
      setMoodDialog(false);
      setMoodEntry({
        mood: 'engaged',
        focusLevel: 3,
        comprehensionLevel: 3,
        energyLevel: 3,
        readingContext: '',
        notes: ''
      });
      
      toast({
        title: "Mood Recorded",
        description: "Your reading mood has been logged successfully!"
      });
    },
    onError: (error: any) => {
      toast({
        title: "Error",
        description: error.message || "Failed to record mood",
        variant: "destructive"
      });
    }
  });

  // React to community post mutation
  const reactToPostMutation = useMutation({
    mutationFn: ({ postId, emoji }: { postId: string; emoji: string }) => 
      apiRequest('POST', `/api/reading/community-posts/${postId}/react`, { emoji }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading/community-posts'] });
    }
  });

  const handleCreateGoal = () => {
    if (!newGoal.title.trim()) {
      toast({
        title: "Error",
        description: "Please enter a goal title",
        variant: "destructive"
      });
      return;
    }
    
    createGoalMutation.mutate({
      ...newGoal,
      deadline: newGoal.deadline || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split('T')[0]
    });
  };

  const handleRecordSession = () => {
    if (!newSession.bookTitle.trim() || newSession.pagesRead <= 0 || newSession.timeSpent <= 0) {
      toast({
        title: "Error",
        description: "Please fill in all required fields",
        variant: "destructive"
      });
      return;
    }
    
    recordSessionMutation.mutate(newSession);
  };

  const handleRecordMood = () => {
    recordMoodMutation.mutate(moodEntry);
  };

  const handleEmojiReaction = (postId: string, emoji: string) => {
    reactToPostMutation.mutate({ postId, emoji });
  };

  // Sample data for fallback
  const sampleStats: ReadingStats = {
    totalBooksRead: 24,
    totalPagesRead: 7542,
    totalReadingTime: 14680, // minutes
    currentStreak: 12,
    longestStreak: 28,
    averageReadingSpeed: 45, // pages per hour
    level: 8,
    experiencePoints: 3250,
    pointsToNextLevel: 750,
    weeklyGoalProgress: 78,
    monthlyGoalProgress: 65,
    completedGoals: 15
  };

  const currentStats = readingStats || sampleStats;

  // Calculate reading time in hours
  const readingHours = Math.floor(currentStats.totalReadingTime / 60);
  const readingMinutes = currentStats.totalReadingTime % 60;

  // Generate sample chart data
  const readingTrendData = [
    { day: 'Mon', pages: 35, time: 90 },
    { day: 'Tue', pages: 42, time: 105 },
    { day: 'Wed', pages: 28, time: 75 },
    { day: 'Thu', pages: 51, time: 135 },
    { day: 'Fri', pages: 38, time: 95 },
    { day: 'Sat', pages: 65, time: 180 },
    { day: 'Sun', pages: 48, time: 125 }
  ];

  const genreData = [
    { name: 'Fiction', value: 35, color: '#3B82F6' },
    { name: 'Non-Fiction', value: 25, color: '#10B981' },
    { name: 'Biography', value: 20, color: '#F59E0B' },
    { name: 'Science', value: 15, color: '#EF4444' },
    { name: 'Philosophy', value: 5, color: '#8B5CF6' }
  ];

  const sampleAchievements: ReadingAchievement[] = [
    {
      id: '1',
      title: 'First Page',
      description: 'Read your first page',
      category: 'milestone',
      tier: 'bronze',
      isCompleted: true,
      progress: 1,
      progressRequired: 1,
      completedAt: '2024-01-15',
      iconName: 'BookOpen',
      pointsValue: 50
    },
    {
      id: '2',
      title: 'Bookworm',
      description: 'Read 10 books',
      category: 'milestone',
      tier: 'silver',
      isCompleted: false,
      progress: 7,
      progressRequired: 10,
      iconName: 'Award',
      pointsValue: 200
    },
    {
      id: '3',
      title: 'Speed Reader',
      description: 'Read 50 pages in one session',
      category: 'milestone',
      tier: 'gold',
      isCompleted: true,
      progress: 50,
      progressRequired: 50,
      completedAt: '2024-02-20',
      iconName: 'Zap',
      pointsValue: 300
    }
  ];

  const samplePosts: CommunityPost[] = [
    {
      id: '1',
      user: { name: 'Sarah M.', level: 12 },
      content: 'Just finished "Atomic Habits" - incredible insights on building sustainable reading routines! Anyone else read this?',
      timestamp: '2 hours ago',
      reactions: [
        { emoji: '📚', count: 8, userReacted: false },
        { emoji: '💡', count: 5, userReacted: true },
        { emoji: '👏', count: 3, userReacted: false }
      ],
      bookReference: { title: 'Atomic Habits', author: 'James Clear' }
    },
    {
      id: '2',
      user: { name: 'Marcus T.', level: 15 },
      content: 'Reading challenge update: 15/20 books completed this year! The momentum is building 🚀',
      timestamp: '4 hours ago',
      reactions: [
        { emoji: '🎉', count: 12, userReacted: false },
        { emoji: '🔥', count: 7, userReacted: false },
        { emoji: '💪', count: 4, userReacted: true }
      ]
    }
  ];

  const currentAchievements = readingAchievements || sampleAchievements;
  const currentPosts = communityPosts || samplePosts;

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 flex items-center justify-center">
        <Card className="w-full max-w-md">
          <CardHeader className="text-center">
            <BookOpen className="h-12 w-12 mx-auto text-blue-600 mb-4" />
            <CardTitle>Reader Motivation Dashboard</CardTitle>
            <CardDescription>Sign in to access your reading analytics and achievements</CardDescription>
          </CardHeader>
          <CardContent>
            <Button className="w-full" onClick={() => window.location.href = '/auth/login'}>
              Sign In to Continue
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 -mt-14 pt-14 lg:mt-0 lg:pt-0">
      <div className="container mx-auto px-4 sm:px-6 py-8">
        {/* Header */}
        <motion.div 
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-8 gap-4"
        >
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Reader Motivation Hub
            </h1>
            <p className="text-muted-foreground">
              Welcome back, {user?.firstName}! Level {currentStats.level} Reader
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <Dialog open={sessionDialog} onOpenChange={setSessionDialog}>
              <DialogTrigger asChild>
                <Button className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700">
                  <Plus className="h-4 w-4 mr-2" />
                  Log Session
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Record Reading Session</DialogTitle>
                  <DialogDescription>
                    Track your reading progress and earn achievements
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="bookTitle">Book Title</Label>
                    <Input
                      id="bookTitle"
                      value={newSession.bookTitle}
                      onChange={(e) => setNewSession(prev => ({ ...prev, bookTitle: e.target.value }))}
                      placeholder="Enter book title"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="pagesRead">Pages Read</Label>
                      <Input
                        id="pagesRead"
                        type="number"
                        value={newSession.pagesRead}
                        onChange={(e) => setNewSession(prev => ({ ...prev, pagesRead: parseInt(e.target.value) || 0 }))}
                        placeholder="0"
                      />
                    </div>
                    <div>
                      <Label htmlFor="timeSpent">Time (minutes)</Label>
                      <Input
                        id="timeSpent"
                        type="number"
                        value={newSession.timeSpent}
                        onChange={(e) => setNewSession(prev => ({ ...prev, timeSpent: parseInt(e.target.value) || 0 }))}
                        placeholder="0"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="mood">Reading Mood</Label>
                    <Select value={newSession.mood} onValueChange={(value: any) => setNewSession(prev => ({ ...prev, mood: value }))}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="excited">😄 Excited</SelectItem>
                        <SelectItem value="engaged">🎯 Engaged</SelectItem>
                        <SelectItem value="neutral">😐 Neutral</SelectItem>
                        <SelectItem value="tired">😴 Tired</SelectItem>
                        <SelectItem value="distracted">😵 Distracted</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div>
                    <Label htmlFor="notes">Notes (Optional)</Label>
                    <Textarea
                      id="notes"
                      value={newSession.notes}
                      onChange={(e) => setNewSession(prev => ({ ...prev, notes: e.target.value }))}
                      placeholder="Any thoughts about this reading session?"
                      rows={3}
                    />
                  </div>
                  <Button 
                    onClick={handleRecordSession} 
                    disabled={recordSessionMutation.isPending}
                    className="w-full"
                  >
                    {recordSessionMutation.isPending ? 'Recording...' : 'Record Session'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
            
            <Dialog open={goalDialog} onOpenChange={setGoalDialog}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <Target className="h-4 w-4 mr-2" />
                  Set Goal
                </Button>
              </DialogTrigger>
              <DialogContent>
                <DialogHeader>
                  <DialogTitle>Create Reading Goal</DialogTitle>
                  <DialogDescription>
                    Set a new reading goal to stay motivated
                  </DialogDescription>
                </DialogHeader>
                <div className="space-y-4">
                  <div>
                    <Label htmlFor="goalTitle">Goal Title</Label>
                    <Input
                      id="goalTitle"
                      value={newGoal.title}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, title: e.target.value }))}
                      placeholder="e.g., Read 5 books this month"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label htmlFor="goalType">Goal Type</Label>
                      <Select value={newGoal.type} onValueChange={(value: any) => setNewGoal(prev => ({ ...prev, type: value }))}>
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="books">Books</SelectItem>
                          <SelectItem value="pages">Pages</SelectItem>
                          <SelectItem value="time">Minutes</SelectItem>
                          <SelectItem value="streak">Day Streak</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="targetValue">Target</Label>
                      <Input
                        id="targetValue"
                        type="number"
                        value={newGoal.targetValue}
                        onChange={(e) => setNewGoal(prev => ({ ...prev, targetValue: parseInt(e.target.value) || 1 }))}
                        placeholder="1"
                      />
                    </div>
                  </div>
                  <div>
                    <Label htmlFor="deadline">Deadline (Optional)</Label>
                    <Input
                      id="deadline"
                      type="date"
                      value={newGoal.deadline}
                      onChange={(e) => setNewGoal(prev => ({ ...prev, deadline: e.target.value }))}
                    />
                  </div>
                  <Button 
                    onClick={handleCreateGoal} 
                    disabled={createGoalMutation.isPending}
                    className="w-full"
                  >
                    {createGoalMutation.isPending ? 'Creating...' : 'Create Goal'}
                  </Button>
                </div>
              </DialogContent>
            </Dialog>
          </div>
        </motion.div>

        {/* Level Progress Bar */}
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="mb-8"
        >
          <Card className="bg-gradient-to-r from-blue-500 to-purple-600 text-white">
            <CardContent className="p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-3">
                  <div className="bg-white/20 rounded-full p-2">
                    <Star className="h-6 w-6" />
                  </div>
                  <div>
                    <h3 className="font-semibold">Level {currentStats.level} Reader</h3>
                    <p className="text-white/80 text-sm">{currentStats.experiencePoints} XP</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-white/80 text-sm">Next Level</p>
                  <p className="font-semibold">{currentStats.pointsToNextLevel} XP remaining</p>
                </div>
              </div>
              <Progress 
                value={(currentStats.experiencePoints / (currentStats.experiencePoints + currentStats.pointsToNextLevel)) * 100} 
                className="bg-white/20"
              />
            </CardContent>
          </Card>
        </motion.div>

        {/* Main Content Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="achievements">Achievements</TabsTrigger>
            <TabsTrigger value="community">Community</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Stats Cards */}
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Books Read</p>
                        <p className="text-2xl font-bold">{currentStats.totalBooksRead}</p>
                      </div>
                      <BookOpen className="h-8 w-8 text-blue-500" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Pages Read</p>
                        <p className="text-2xl font-bold">{currentStats.totalPagesRead.toLocaleString()}</p>
                      </div>
                      <BarChart3 className="h-8 w-8 text-green-500" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Reading Time</p>
                        <p className="text-2xl font-bold">{readingHours}h {readingMinutes}m</p>
                      </div>
                      <Clock className="h-8 w-8 text-purple-500" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
                <Card>
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Current Streak</p>
                        <p className="text-2xl font-bold">{currentStats.currentStreak}</p>
                      </div>
                      <Flame className="h-8 w-8 text-orange-500" />
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            {/* Goals Progress */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Target className="h-5 w-5" />
                    Reading Goals Progress
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Weekly Goal</span>
                      <span>{currentStats.weeklyGoalProgress}%</span>
                    </div>
                    <Progress value={currentStats.weeklyGoalProgress} className="mb-4" />
                  </div>
                  <div>
                    <div className="flex justify-between text-sm mb-2">
                      <span>Monthly Goal</span>
                      <span>{currentStats.monthlyGoalProgress}%</span>
                    </div>
                    <Progress value={currentStats.monthlyGoalProgress} />
                  </div>
                </CardContent>
              </Card>
            </motion.div>

            {/* Recent Activity */}
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.6 }}>
              <Card>
                <CardHeader>
                  <CardTitle>Recent Reading Activity</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <BookOpen className="h-5 w-5 text-blue-500" />
                      <div>
                        <p className="font-medium">Finished "The Psychology of Learning"</p>
                        <p className="text-sm text-muted-foreground">2 hours ago • 45 pages</p>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
                      <Award className="h-5 w-5 text-gold-500" />
                      <div>
                        <p className="font-medium">Earned "Speed Reader" achievement</p>
                        <p className="text-sm text-muted-foreground">1 day ago • +300 XP</p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Achievements Tab */}
          <TabsContent value="achievements" className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Trophy className="h-5 w-5" />
                    Reading Achievements
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {currentAchievements.map((achievement, index) => (
                      <motion.div
                        key={achievement.id}
                        initial={{ opacity: 0, scale: 0.95 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-4 rounded-lg border-2 transition-all ${
                          achievement.isCompleted 
                            ? 'border-gold-300 bg-gradient-to-br from-yellow-50 to-orange-50' 
                            : 'border-gray-200 bg-gray-50'
                        }`}
                      >
                        <div className="flex items-center gap-3 mb-3">
                          <div className={`p-2 rounded-full ${
                            achievement.isCompleted ? 'bg-gold-100' : 'bg-gray-200'
                          }`}>
                            <Award className={`h-5 w-5 ${
                              achievement.isCompleted ? 'text-gold-600' : 'text-gray-400'
                            }`} />
                          </div>
                          <div>
                            <h3 className="font-semibold">{achievement.title}</h3>
                            <Badge variant={achievement.isCompleted ? 'default' : 'secondary'}>
                              {achievement.tier}
                            </Badge>
                          </div>
                        </div>
                        <p className="text-sm text-muted-foreground mb-3">{achievement.description}</p>
                        {!achievement.isCompleted && (
                          <div>
                            <div className="flex justify-between text-xs mb-1">
                              <span>Progress</span>
                              <span>{achievement.progress}/{achievement.progressRequired}</span>
                            </div>
                            <Progress value={(achievement.progress / achievement.progressRequired) * 100} />
                          </div>
                        )}
                        {achievement.isCompleted && (
                          <div className="flex items-center gap-2 text-sm">
                            <Star className="h-4 w-4 text-gold-500" />
                            <span className="text-gold-600 font-medium">+{achievement.pointsValue} XP</span>
                          </div>
                        )}
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Community Tab */}
          <TabsContent value="community" className="space-y-6">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Users className="h-5 w-5" />
                    Reading Community
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {currentPosts.map((post, index) => (
                      <motion.div
                        key={post.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className="p-4 bg-muted/50 rounded-lg space-y-3"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {post.user.name.charAt(0)}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <span className="font-semibold">{post.user.name}</span>
                              <Badge variant="outline">Level {post.user.level}</Badge>
                            </div>
                            <span className="text-sm text-muted-foreground">{post.timestamp}</span>
                          </div>
                        </div>
                        
                        <p className="text-sm">{post.content}</p>
                        
                        {post.bookReference && (
                          <div className="p-2 bg-blue-50 rounded border-l-4 border-blue-400">
                            <p className="text-sm font-medium">{post.bookReference.title}</p>
                            <p className="text-xs text-muted-foreground">by {post.bookReference.author}</p>
                          </div>
                        )}
                        
                        <div className="flex items-center gap-2">
                          {post.reactions.map((reaction, reactionIndex) => (
                            <Button
                              key={reactionIndex}
                              variant={reaction.userReacted ? "default" : "outline"}
                              size="sm"
                              className="h-8 px-2"
                              onClick={() => handleEmojiReaction(post.id, reaction.emoji)}
                            >
                              <span className="mr-1">{reaction.emoji}</span>
                              <span className="text-xs">{reaction.count}</span>
                            </Button>
                          ))}
                          <EmojiPicker
                            onEmojiSelect={(emoji) => handleEmojiReaction(post.id, emoji)}
                            trigger={
                              <Button variant="ghost" size="sm" className="h-8 px-2">
                                <Plus className="h-4 w-4" />
                              </Button>
                            }
                          />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>

          {/* Analytics Tab */}
          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
                <Card>
                  <CardHeader>
                    <CardTitle>Daily Reading Trend</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <LineChart data={readingTrendData}>
                        <CartesianGrid strokeDasharray="3 3" />
                        <XAxis dataKey="day" />
                        <YAxis />
                        <Tooltip />
                        <Line type="monotone" dataKey="pages" stroke="#3B82F6" strokeWidth={2} />
                      </LineChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>

              <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
                <Card>
                  <CardHeader>
                    <CardTitle>Genre Distribution</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={genreData}
                          cx="50%"
                          cy="50%"
                          outerRadius={80}
                          fill="#8884d8"
                          dataKey="value"
                          label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                        >
                          {genreData.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={entry.color} />
                          ))}
                        </Pie>
                        <Tooltip />
                      </PieChart>
                    </ResponsiveContainer>
                  </CardContent>
                </Card>
              </motion.div>
            </div>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
              <Card>
                <CardHeader>
                  <CardTitle>Reading Time Analysis</CardTitle>
                </CardHeader>
                <CardContent>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={readingTrendData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="day" />
                      <YAxis />
                      <Tooltip />
                      <Bar dataKey="time" fill="#10B981" />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </motion.div>
          </TabsContent>
        </Tabs>

        {/* Mood Tracking Dialog */}
        <Dialog open={moodDialog} onOpenChange={setMoodDialog}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Track Reading Mood</DialogTitle>
              <DialogDescription>
                How are you feeling about your reading today?
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <Label htmlFor="readingMood">Current Mood</Label>
                <Select value={moodEntry.mood} onValueChange={(value: any) => setMoodEntry(prev => ({ ...prev, mood: value }))}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="excited">😄 Excited</SelectItem>
                    <SelectItem value="engaged">🎯 Engaged</SelectItem>
                    <SelectItem value="neutral">😐 Neutral</SelectItem>
                    <SelectItem value="tired">😴 Tired</SelectItem>
                    <SelectItem value="distracted">😵 Distracted</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div>
                <Label>Focus Level: {moodEntry.focusLevel}/5</Label>
                <Slider
                  value={[moodEntry.focusLevel]}
                  onValueChange={(value) => setMoodEntry(prev => ({ ...prev, focusLevel: value[0] }))}
                  max={5}
                  min={1}
                  step={1}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Comprehension Level: {moodEntry.comprehensionLevel}/5</Label>
                <Slider
                  value={[moodEntry.comprehensionLevel]}
                  onValueChange={(value) => setMoodEntry(prev => ({ ...prev, comprehensionLevel: value[0] }))}
                  max={5}
                  min={1}
                  step={1}
                  className="mt-2"
                />
              </div>

              <div>
                <Label>Energy Level: {moodEntry.energyLevel}/5</Label>
                <Slider
                  value={[moodEntry.energyLevel]}
                  onValueChange={(value) => setMoodEntry(prev => ({ ...prev, energyLevel: value[0] }))}
                  max={5}
                  min={1}
                  step={1}
                  className="mt-2"
                />
              </div>

              <div>
                <Label htmlFor="readingContext">Reading Context</Label>
                <Input
                  id="readingContext"
                  value={moodEntry.readingContext}
                  onChange={(e) => setMoodEntry(prev => ({ ...prev, readingContext: e.target.value }))}
                  placeholder="e.g., At home, commuting, library"
                />
              </div>

              <div>
                <Label htmlFor="moodNotes">Notes (Optional)</Label>
                <Textarea
                  id="moodNotes"
                  value={moodEntry.notes}
                  onChange={(e) => setMoodEntry(prev => ({ ...prev, notes: e.target.value }))}
                  placeholder="Any thoughts about your reading mood today?"
                  rows={3}
                />
              </div>

              <Button 
                onClick={handleRecordMood} 
                disabled={recordMoodMutation.isPending}
                className="w-full"
              >
                {recordMoodMutation.isPending ? 'Recording...' : 'Record Mood'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>

        {/* Achievement Celebration Component */}
        {celebrationData && (
          <AchievementCelebration
            achievements={celebrationData.achievements}
            onComplete={() => setCelebrationData(null)}
          />
        )}
      </div>
    </div>
  );
}