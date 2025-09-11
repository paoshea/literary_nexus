import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { useLocation } from "wouter";
import { 
  BookOpen, 
  Target, 
  Clock, 
  Users, 
  Sparkles,
  CheckCircle,
  ArrowRight,
  ArrowLeft,
  Heart,
  Star,
  Zap,
  Trophy,
  Calendar,
  Bell,
  Settings,
  BarChart3,
  Globe,
  Headphones,
  Coffee,
  Moon,
  Sunrise,
  Sunset,
  Lightbulb
} from "lucide-react";

interface OnboardingStep {
  day: number;
  week: number;
  stepKey: string;
  title: string;
  description: string;
  content: any;
  requiredActions: string[];
  unlockedFeatures: string[];
  estimatedDuration: number;
  completed?: boolean;
  completedAt?: Date;
}

interface OnboardingProgress {
  id: number;
  userId: string;
  currentStep: number;
  currentWeek: number;
  completedSteps: Record<string, any>;
  readingPreferences: Record<string, any>;
  firstBookAdded: boolean;
  readingGoalSet: boolean;
  dailyReadingGoal: number;
  weeklyReadingGoal: number;
  preferredReadingTime: string;
  reminderSettings: Record<string, any>;
  onboardingCompleted: boolean;
  featureUnlocks: Record<string, any>;
}

// Helper to fetch typed JSON from apiRequest (which returns a Response)
async function apiJson<T>(method: string, url: string, body?: any): Promise<T> {
  const res: Response = await apiRequest(method, url, body);
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

const readingGenres = [
  { id: "fiction", label: "Fiction", icon: "📚" },
  { id: "non-fiction", label: "Non-Fiction", icon: "📖" },
  { id: "mystery", label: "Mystery & Thriller", icon: "🔍" },
  { id: "romance", label: "Romance", icon: "💕" },
  { id: "sci-fi", label: "Science Fiction", icon: "🚀" },
  { id: "fantasy", label: "Fantasy", icon: "🧙‍♂️" },
  { id: "biography", label: "Biography & Memoir", icon: "👤" },
  { id: "history", label: "History", icon: "🏛️" },
  { id: "business", label: "Business & Economics", icon: "💼" },
  { id: "self-help", label: "Self-Help", icon: "🌟" },
  { id: "health", label: "Health & Wellness", icon: "🌿" },
  { id: "travel", label: "Travel", icon: "✈️" },
  { id: "cooking", label: "Cooking & Food", icon: "🍳" },
  { id: "technology", label: "Technology", icon: "💻" }
];

const readingTimes = [
  { id: "morning", label: "Morning (6-9 AM)", icon: <Sunrise className="w-4 h-4" />, description: "Start your day with reading" },
  { id: "afternoon", label: "Afternoon (12-3 PM)", icon: <Coffee className="w-4 h-4" />, description: "Perfect lunch break reading" },
  { id: "evening", label: "Evening (6-9 PM)", icon: <Sunset className="w-4 h-4" />, description: "Unwind with a good book" },
  { id: "night", label: "Night (9 PM-12 AM)", icon: <Moon className="w-4 h-4" />, description: "Relax before bedtime" }
];

export default function ReaderOnboarding() {
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const [currentStepData, setCurrentStepData] = useState<any>({});
  const [selectedGenres, setSelectedGenres] = useState<string[]>([]);
  const [selectedReadingTime, setSelectedReadingTime] = useState("");
  const [dailyGoal, setDailyGoal] = useState(15);
  const [weeklyGoal, setWeeklyGoal] = useState(2);
  const [reminderEnabled, setReminderEnabled] = useState(true);
  const [reminderTime, setReminderTime] = useState("20:00");
  const [showCompletionDialog, setShowCompletionDialog] = useState(false);

  // Get onboarding progress
  const { data: progress, isLoading: progressLoading } = useQuery<OnboardingProgress>({
    queryKey: ["/api/onboarding/progress"],
    queryFn: () => apiJson<OnboardingProgress>("GET", "/api/onboarding/progress"),
    retry: false,
  });

  // Get all steps with progress
  const { data: steps, isLoading: stepsLoading } = useQuery<OnboardingStep[]>({
    queryKey: ["/api/onboarding/steps"],
    queryFn: () => apiJson<OnboardingStep[]>("GET", "/api/onboarding/steps"),
    retry: false,
  });

  // Get current step
  const { data: currentStep, isLoading: currentStepLoading } = useQuery<OnboardingStep>({
    queryKey: ["/api/onboarding/current-step"],
    queryFn: () => apiJson<OnboardingStep>("GET", "/api/onboarding/current-step"),
    retry: false,
    enabled: !progress?.onboardingCompleted
  });

  // Initialize onboarding mutation
  const initializeMutation = useMutation({
    mutationFn: () => apiRequest("POST", "/api/onboarding/initialize"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/steps"] });
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/current-step"] });
      toast({
        title: "Welcome to BookBridge! 🎉",
        description: "Your reading journey has begun. Let's get you set up!",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Setup Error",
        description: error.message || "Failed to initialize onboarding",
        variant: "destructive",
      });
    },
  });

  // Complete step mutation
  const completeStepMutation = useMutation({
    mutationFn: ({ stepKey, stepData }: { stepKey: string; stepData?: any }) =>
      apiJson<{ onboardingCompleted?: boolean }>(
        "POST",
        `/api/onboarding/complete-step/${stepKey}`,
        stepData || {}
      ),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/progress"] });
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/steps"] });
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/current-step"] });

      if (data?.onboardingCompleted) {
        setShowCompletionDialog(true);
      } else {
        toast({
          title: "Step Completed! ✅",
          description: `Great job! You've unlocked new features and are ready for the next step.`,
        });
      }
    },
    onError: (error: any) => {
      toast({
        title: "Step Error",
        description: error.message || "Failed to complete step",
        variant: "destructive",
      });
    },
  });

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: (preferences: any) =>
      apiRequest("POST", "/api/onboarding/preferences", preferences),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/onboarding/progress"] });
      toast({
        title: "Preferences Saved! 💾",
        description: "Your reading preferences have been updated.",
      });
    },
  });

  // Initialize onboarding if not exists
  useEffect(() => {
    if (user && !progress && !progressLoading && !initializeMutation.isPending) {
      initializeMutation.mutate();
    }
  }, [user, progress, progressLoading]);

  // Load user's existing preferences
  useEffect(() => {
    if (progress?.readingPreferences) {
      const prefs = progress.readingPreferences as any;
      setSelectedGenres(prefs.genres || []);
      setSelectedReadingTime(prefs.readingTime || "");
      setDailyGoal(progress.dailyReadingGoal || 15);
      setWeeklyGoal(progress.weeklyReadingGoal || 2);

      const reminders = (progress.reminderSettings as any) || {};
      setReminderEnabled(reminders.enabled !== false);
      setReminderTime(reminders.time || "20:00");
    }
  }, [progress]);

  const handleCompleteStep = (stepKey: string, customData?: any) => {
    let stepData = customData || currentStepData;

    // Add step-specific data
    if (stepKey === "day2_preferences") {
      stepData = {
        preferences: {
          genres: selectedGenres,
          readingTime: selectedReadingTime,
          goals: {
            daily: dailyGoal,
            weekly: weeklyGoal
          }
        }
      };
    } else if (stepKey === "day4_reading_habits") {
      stepData = {
        reminders: {
          enabled: reminderEnabled,
          time: reminderTime,
          frequency: "daily"
        },
        preferredTime: selectedReadingTime
      };
    }

    completeStepMutation.mutate({ stepKey, stepData });
  };

  const renderStepContent = (step: OnboardingStep) => {
    switch (step.stepKey) {
      case "day1_welcome":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="text-6xl">📚</div>
              <div className="space-y-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Welcome to BookBridge!
                </h1>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                  We're excited to help you discover amazing books and build lasting reading habits.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {step.content.features.map((feature: string, index: number) => (
                <Card key={index} className="text-center">
                  <CardContent className="p-4">
                    <div className="text-2xl mb-2">
                      {index === 0 ? "📖" : index === 1 ? "⏱️" : "📊"}
                    </div>
                    <p className="text-sm font-medium">{feature}</p>
                  </CardContent>
                </Card>
              ))}
            </div>

            <div className="space-y-3">
              <h3 className="font-semibold text-gray-900 dark:text-gray-100">Today's Goals:</h3>
              <div className="space-y-2">
                {step.content.goals.map((goal: string, index: number) => (
                  <div key={index} className="flex items-center space-x-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm text-gray-600 dark:text-gray-300">{goal}</span>
                  </div>
                ))}
              </div>
            </div>

            <Button 
              onClick={() => handleCompleteStep(step.stepKey)}
              className="w-full"
              disabled={completeStepMutation.isPending}
            >
              {completeStepMutation.isPending ? "Getting Started..." : "Let's Begin! 🚀"}
            </Button>
          </div>
        );

      case "day2_preferences":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                🎯 Discover Your Reading Style
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Tell us about your reading preferences so we can personalize your experience
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <Label className="text-base font-semibold">What genres interest you? (Select all that apply)</Label>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                  {readingGenres.map((genre) => (
                    <div
                      key={genre.id}
                      className={`p-3 border rounded-lg cursor-pointer transition-all ${
                        selectedGenres.includes(genre.id)
                          ? "border-blue-500 bg-blue-50 dark:bg-blue-900/20"
                          : "border-gray-200 dark:border-gray-700 hover:border-gray-300"
                      }`}
                      onClick={() => {
                        setSelectedGenres(prev =>
                          prev.includes(genre.id)
                            ? prev.filter(g => g !== genre.id)
                            : [...prev, genre.id]
                        );
                      }}
                    >
                      <div className="text-center space-y-1">
                        <div className="text-lg">{genre.icon}</div>
                        <div className="text-xs font-medium">{genre.label}</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-3">
                <Label className="text-base font-semibold">When do you prefer to read?</Label>
                <RadioGroup value={selectedReadingTime} onValueChange={setSelectedReadingTime}>
                  {readingTimes.map((time) => (
                    <div key={time.id} className="flex items-center space-x-3 p-3 border rounded-lg">
                      <RadioGroupItem value={time.id} id={time.id} />
                      <div className="flex items-center space-x-2 flex-1">
                        {time.icon}
                        <div>
                          <Label htmlFor={time.id} className="font-medium cursor-pointer">
                            {time.label}
                          </Label>
                          <p className="text-xs text-gray-500">{time.description}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </RadioGroup>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="daily-goal">Daily Reading Goal (minutes)</Label>
                  <Input
                    id="daily-goal"
                    type="number"
                    min="5"
                    max="120"
                    value={dailyGoal}
                    onChange={(e) => setDailyGoal(Number(e.target.value))}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="weekly-goal">Weekly Reading Goal (books)</Label>
                  <Input
                    id="weekly-goal"
                    type="number"
                    min="1"
                    max="10"
                    value={weeklyGoal}
                    onChange={(e) => setWeeklyGoal(Number(e.target.value))}
                  />
                </div>
              </div>
            </div>

            <Button 
              onClick={() => handleCompleteStep(step.stepKey)}
              className="w-full"
              disabled={completeStepMutation.isPending || selectedGenres.length === 0 || !selectedReadingTime}
            >
              {completeStepMutation.isPending ? "Saving Preferences..." : "Save Preferences 💾"}
            </Button>
          </div>
        );

      case "day3_first_book":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                📖 Add Your First Book
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Let's add your first book and set up your reading goals
              </p>
            </div>

            <Card className="p-6">
              <div className="space-y-4">
                <div className="text-center space-y-2">
                  <BookOpen className="w-12 h-12 mx-auto text-blue-500" />
                  <h3 className="font-semibold">Ready to start reading?</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-300">
                    Click the button below to browse our library and add your first book
                  </p>
                </div>

                <Button 
                  onClick={() => setLocation("/books")}
                  variant="outline"
                  className="w-full"
                >
                  Browse Library 📚
                </Button>
              </div>
            </Card>

            <div className="text-center">
              <p className="text-sm text-gray-500 mb-4">
                Already added a book? Complete this step to continue.
              </p>
              <Button 
                onClick={() => handleCompleteStep(step.stepKey, { bookId: 1, goal: { daily: dailyGoal, weekly: weeklyGoal } })}
                disabled={completeStepMutation.isPending}
              >
                {completeStepMutation.isPending ? "Completing..." : "I've Added My First Book! ✅"}
              </Button>
            </div>
          </div>
        );

      case "day4_reading_habits":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                ⏰ Build Reading Habits
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Set up reminders and establish your daily reading routine
              </p>
            </div>

            <div className="space-y-6">
              <div className="space-y-4">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="reminders"
                    checked={reminderEnabled}
                    onCheckedChange={(checked) => setReminderEnabled(checked as boolean)}
                  />
                  <Label htmlFor="reminders" className="text-base font-medium">
                    Enable daily reading reminders
                  </Label>
                </div>

                {reminderEnabled && (
                  <div className="space-y-2 ml-6">
                    <Label htmlFor="reminder-time">Reminder time</Label>
                    <Input
                      id="reminder-time"
                      type="time"
                      value={reminderTime}
                      onChange={(e) => setReminderTime(e.target.value)}
                      className="max-w-xs"
                    />
                  </div>
                )}
              </div>

              <Card className="p-4 bg-blue-50 dark:bg-blue-900/20 border-blue-200 dark:border-blue-700">
                <div className="flex items-start space-x-2">
                  <Lightbulb className="w-5 h-5 text-blue-600 mt-0.5" />
                  <div className="space-y-1">
                    <p className="font-medium text-blue-800 dark:text-blue-200">Habit Building Tip</p>
                    <p className="text-sm text-blue-700 dark:text-blue-300">
                      Consistency is key! Even 10-15 minutes of daily reading can build a strong habit over time.
                    </p>
                  </div>
                </div>
              </Card>
            </div>

            <Button 
              onClick={() => handleCompleteStep(step.stepKey)}
              className="w-full"
              disabled={completeStepMutation.isPending}
            >
              {completeStepMutation.isPending ? "Setting Up Habits..." : "Set Up My Reading Habits 🎯"}
            </Button>
          </div>
        );

      case "day5_tracking":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                📊 Track Your Progress
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Learn how to monitor your reading progress and achievements
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {step.content.features.map((feature: string, index: number) => (
                <Card key={index} className="p-4">
                  <div className="flex items-center space-x-3">
                    <div className="text-2xl">
                      {index === 0 ? "📈" : index === 1 ? "📊" : index === 2 ? "🏆" : "😊"}
                    </div>
                    <div>
                      <h3 className="font-medium">{feature}</h3>
                      <p className="text-xs text-gray-500">Coming soon to your dashboard</p>
                    </div>
                  </div>
                </Card>
              ))}
            </div>

            <div className="space-y-4">
              <Button 
                onClick={() => setLocation("/reading-stats")}
                variant="outline"
                className="w-full"
              >
                <BarChart3 className="w-4 h-4 mr-2" />
                Explore Analytics
              </Button>

              <Button 
                onClick={() => handleCompleteStep(step.stepKey)}
                className="w-full"
                disabled={completeStepMutation.isPending}
              >
                {completeStepMutation.isPending ? "Unlocking Features..." : "Unlock Analytics Features 📊"}
              </Button>
            </div>
          </div>
        );

      case "day6_community":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                👥 Join the Reading Community
              </h2>
              <p className="text-gray-600 dark:text-gray-300">
                Discover book clubs, discussions, and connect with fellow readers
              </p>
            </div>

            <div className="space-y-4">
              {step.content.community.map((feature: string, index: number) => (
                <Card key={index} className="p-4 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="text-xl">
                        {index === 0 ? "📚" : index === 1 ? "💬" : index === 2 ? "⭐" : "🏆"}
                      </div>
                      <span className="font-medium">{feature}</span>
                    </div>
                    <ArrowRight className="w-4 h-4 text-gray-400" />
                  </div>
                </Card>
              ))}
            </div>

            <div className="space-y-4">
              <Button 
                onClick={() => setLocation("/book-clubs")}
                variant="outline"
                className="w-full"
              >
                <Users className="w-4 h-4 mr-2" />
                Explore Book Clubs
              </Button>

              <Button 
                onClick={() => handleCompleteStep(step.stepKey)}
                className="w-full"
                disabled={completeStepMutation.isPending}
              >
                {completeStepMutation.isPending ? "Joining Community..." : "Join the Community 🤝"}
              </Button>
            </div>
          </div>
        );

      case "day7_mastery":
        return (
          <div className="space-y-6">
            <div className="text-center space-y-4">
              <div className="text-6xl">🏆</div>
              <div className="space-y-2">
                <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                  Reading Mastery Unlocked!
                </h2>
                <p className="text-lg text-gray-600 dark:text-gray-300">
                  Congratulations! You've completed your first week and unlocked all core features.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {step.content.advanced.map((feature: string, index: number) => (
                <Card key={index} className="p-4 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20">
                  <div className="flex items-center space-x-3">
                    <Trophy className="w-6 h-6 text-yellow-500" />
                    <span className="font-medium text-gray-900 dark:text-gray-100">{feature}</span>
                  </div>
                </Card>
              ))}
            </div>

            <Card className="p-6 bg-gradient-to-r from-green-50 to blue-50 dark:from-green-900/20 dark:to-blue-900/20">
              <div className="text-center space-y-2">
                <Sparkles className="w-8 h-8 mx-auto text-yellow-500" />
                <h3 className="font-bold text-lg">What's Next?</h3>
                <p className="text-sm text-gray-600 dark:text-gray-300">
                  {step.content.nextSteps}
                </p>
              </div>
            </Card>

            <Button 
              onClick={() => handleCompleteStep(step.stepKey)}
              className="w-full bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700"
              disabled={completeStepMutation.isPending}
            >
              {completeStepMutation.isPending ? "Completing Journey..." : "Complete My Reading Journey! 🎉"}
            </Button>
          </div>
        );

      default:
        return (
          <div className="text-center space-y-4">
            <p>Step content not available</p>
            <Button onClick={() => handleCompleteStep(step.stepKey)}>
              Continue
            </Button>
          </div>
        );
    }
  };

  if (progressLoading || stepsLoading || currentStepLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6 flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="animate-spin text-4xl">📚</div>
          <p className="text-gray-600 dark:text-gray-300">Loading your reading journey...</p>
        </div>
      </div>
    );
  }

  if (progress?.onboardingCompleted) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6 flex items-center justify-center">
        <Card className="max-w-md w-full p-8 text-center space-y-6">
          <div className="text-6xl">🎉</div>
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100">
              Welcome Back!
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              You've already completed your onboarding journey. Ready to continue reading?
            </p>
          </div>
          <div className="space-y-2">
            <Button onClick={() => setLocation("/reader-dashboard")} className="w-full">
              Go to Dashboard
            </Button>
            <Button onClick={() => setLocation("/books")} variant="outline" className="w-full">
              Browse Library
            </Button>
          </div>
        </Card>
      </div>
    );
  }

  if (!currentStep) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 p-6 flex items-center justify-center">
        <Card className="max-w-md w-full p-8 text-center space-y-6">
          <div className="text-4xl">⚠️</div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-gray-900 dark:text-gray-100">
              Setup Required
            </h1>
            <p className="text-gray-600 dark:text-gray-300">
              We're setting up your onboarding journey. Please wait...
            </p>
          </div>
          <Button 
            onClick={() => initializeMutation.mutate()}
            disabled={initializeMutation.isPending}
          >
            {initializeMutation.isPending ? "Initializing..." : "Start Onboarding"}
          </Button>
        </Card>
      </div>
    );
  }

  const progressPercentage = progress ? (progress.currentStep / 7) * 100 : 0;
  const completedStepsCount = steps?.filter((step: OnboardingStep) => step.completed).length || 0;

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="text-center space-y-4 mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
            Your 7-Day Reading Journey
          </h1>
          <div className="space-y-2">
            <div className="flex justify-center space-x-2">
              <Badge variant="secondary">Day {currentStep.day} of 7</Badge>
              <Badge variant="outline">Week {currentStep.week}</Badge>
            </div>
            <Progress value={progressPercentage} className="max-w-md mx-auto" />
            <p className="text-sm text-gray-600 dark:text-gray-300">
              {completedStepsCount} of 7 steps completed • {currentStep.estimatedDuration} min remaining
            </p>
          </div>
        </div>

        {/* Progress Overview */}
        <div className="grid grid-cols-7 gap-2 mb-8">
          {steps?.map((step: OnboardingStep, index: number) => (
            <div
              key={step.stepKey}
              className={`text-center p-2 rounded-lg border ${
                step.completed
                  ? "bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700"
                  : step.day === currentStep.day
                  ? "bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-700"
                  : "bg-gray-50 border-gray-200 dark:bg-gray-800 dark:border-gray-700"
              }`}
            >
              <div className="text-lg">
                {step.completed ? "✅" : step.day === currentStep.day ? "📍" : "⭕"}
              </div>
              <div className="text-xs font-medium">Day {step.day}</div>
            </div>
          ))}
        </div>

        {/* Current Step Content */}
        <Card className="max-w-2xl mx-auto">
          <CardHeader className="text-center">
            <div className="space-y-2">
              <CardTitle className="text-xl">{currentStep.title}</CardTitle>
              <p className="text-gray-600 dark:text-gray-300">{currentStep.description}</p>
            </div>
          </CardHeader>
          <CardContent>
            {renderStepContent(currentStep)}
          </CardContent>
        </Card>

        {/* Completion Dialog */}
        <Dialog open={showCompletionDialog} onOpenChange={setShowCompletionDialog}>
          <DialogContent className="max-w-md">
            <DialogHeader className="text-center space-y-4">
              <div className="text-6xl">🎉</div>
              <DialogTitle className="text-2xl">Congratulations!</DialogTitle>
              <DialogDescription className="text-base">
                You've completed your 7-day reading journey! All features are now unlocked and you're ready to explore everything BookBridge has to offer.
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-2 mt-6">
              <Button onClick={() => setLocation("/reader-dashboard")} className="w-full">
                Go to Dashboard
              </Button>
              <Button onClick={() => setLocation("/books")} variant="outline" className="w-full">
                Start Reading
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      </div>
    </div>
  );
}
