import { useState, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useMutation } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { apiRequest } from "@/lib/queryClient";
import { queryClient } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

import {
  Play,
  Pause,
  Square,
  Clock,
  Target,
  Timer,
  PenTool,
  Save,
  RotateCcw,
  Settings,
} from "lucide-react";

// Form validation schema
const sessionFormSchema = z.object({
  projectName: z.string().min(1, "Project name is required"),
  targetWords: z.number().min(1, "Target word count must be at least 1"),
  sessionType: z.enum(["draft", "edit", "research", "outline", "review"]),
  notes: z.string().optional(),
});

type SessionFormData = z.infer<typeof sessionFormSchema>;

type TimerState = "idle" | "running" | "paused" | "completed";

interface WritingSession {
  id?: number;
  userId: string;
  projectName: string;
  sessionType: string;
  startTime: Date;
  endTime?: Date;
  duration: number; // in seconds
  targetWords: number;
  actualWords: number;
  notes?: string;
  status: "active" | "completed" | "cancelled";
  createdAt: Date;
}

export default function WritingSessionTimer() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  // Timer state
  const [timerState, setTimerState] = useState<TimerState>("idle");
  const [timeElapsed, setTimeElapsed] = useState(0); // in seconds
  const [targetTime, setTargetTime] = useState(25 * 60); // 25 minutes in seconds
  const [currentSession, setCurrentSession] = useState<Partial<WritingSession> | null>(null);
  const [isSessionDialogOpen, setIsSessionDialogOpen] = useState(false);
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = useState(false);
  
  // Timer ref for interval
  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const startTimeRef = useRef<Date | null>(null);
  
  // Session form
  const sessionForm = useForm<SessionFormData>({
    resolver: zodResolver(sessionFormSchema),
    defaultValues: {
      projectName: "",
      targetWords: 500,
      sessionType: "draft",
      notes: "",
    },
  });

  // Timer settings form
  const settingsForm = useForm({
    defaultValues: {
      pomodoroLength: 25,
      shortBreakLength: 5,
      longBreakLength: 15,
      autoStartBreaks: false,
    },
  });

  // Format time display
  const formatTime = (seconds: number): string => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Calculate progress percentage
  const getProgress = (): number => {
    if (targetTime === 0) return 0;
    return Math.min((timeElapsed / targetTime) * 100, 100);
  };

  // Timer effect
  useEffect(() => {
    if (timerState === "running") {
      timerRef.current = setInterval(() => {
        setTimeElapsed(prev => prev + 1);
      }, 1000);
    } else {
      if (timerRef.current) {
        clearInterval(timerRef.current);
        timerRef.current = null;
      }
    }

    return () => {
      if (timerRef.current) {
        clearInterval(timerRef.current);
      }
    };
  }, [timerState]);

  // Auto-complete when target time reached
  useEffect(() => {
    if (timeElapsed >= targetTime && timerState === "running") {
      handleComplete();
    }
  }, [timeElapsed, targetTime, timerState]);

  // Start session mutation
  const startSessionMutation = useMutation({
    mutationFn: (data: SessionFormData) => {
      const sessionData = {
        ...data,
        userId: user?.id || "9023199",
        startTime: new Date(),
        duration: 0,
        actualWords: 0,
        status: "active",
      };
      return apiRequest('POST', '/api/writing/sessions', sessionData);
    },
    onSuccess: async (response) => {
      const sessionData = await response.json();
      setCurrentSession(sessionData);
      startTimeRef.current = new Date();
      setTimerState("running");
      setIsSessionDialogOpen(false);
      toast({
        title: "Session Started",
        description: "Your writing session has begun. Good luck!",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to start writing session. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Complete session mutation
  const completeSessionMutation = useMutation({
    mutationFn: (sessionData: Partial<WritingSession>) => {
      return apiRequest('PATCH', `/api/writing/sessions/${sessionData.id}`, {
        endTime: new Date(),
        duration: timeElapsed,
        actualWords: sessionData.actualWords || 0,
        status: "completed",
        notes: sessionData.notes,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/writing/sessions'] });
      toast({
        title: "Session Completed",
        description: "Great work! Your writing session has been saved.",
      });
    },
  });

  // Timer controls
  const handleStart = () => {
    if (timerState === "idle") {
      setIsSessionDialogOpen(true);
    } else if (timerState === "paused") {
      setTimerState("running");
    }
  };

  const handlePause = () => {
    if (timerState === "running") {
      setTimerState("paused");
    }
  };

  const handleStop = () => {
    setTimerState("idle");
    setTimeElapsed(0);
    setCurrentSession(null);
    startTimeRef.current = null;
  };

  const handleComplete = () => {
    setTimerState("completed");
    if (currentSession) {
      // Open dialog to collect final session data
      setIsSessionDialogOpen(true);
    }
  };

  const handleReset = () => {
    setTimeElapsed(0);
    if (timerState === "running") {
      startTimeRef.current = new Date();
    }
  };

  // Session form submission
  const onSessionSubmit = (data: SessionFormData) => {
    if (timerState === "completed" && currentSession) {
      // Complete the session
      completeSessionMutation.mutate({
        ...currentSession,
        actualWords: data.targetWords, // This would normally come from word count
        notes: data.notes,
      });
      handleStop();
    } else {
      // Start new session
      startSessionMutation.mutate(data);
    }
  };

  // Get session type icon
  const getSessionTypeIcon = (type: string) => {
    switch (type) {
      case "draft": return <PenTool className="h-4 w-4" />;
      case "edit": return <Settings className="h-4 w-4" />;
      case "research": return <Target className="h-4 w-4" />;
      case "outline": return <Clock className="h-4 w-4" />;
      case "review": return <Save className="h-4 w-4" />;
      default: return <PenTool className="h-4 w-4" />;
    }
  };

  return (
    <div className="container mx-auto p-6 max-w-4xl">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Writing Session Timer</h1>
          <p className="text-muted-foreground mt-2">
            Track your writing sessions and stay focused with the Pomodoro technique
          </p>
        </div>
        
        <Dialog open={isSettingsDialogOpen} onOpenChange={setIsSettingsDialogOpen}>
          <DialogTrigger asChild>
            <Button variant="outline" size="sm">
              <Settings className="w-4 h-4 mr-2" />
              Settings
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Timer Settings</DialogTitle>
              <DialogDescription>
                Customize your writing session preferences
              </DialogDescription>
            </DialogHeader>
            <div className="space-y-4">
              <div>
                <label className="text-sm font-medium">Pomodoro Length (minutes)</label>
                <Input
                  type="number"
                  value={Math.floor(targetTime / 60)}
                  onChange={(e) => setTargetTime(parseInt(e.target.value) * 60)}
                  min={1}
                  max={120}
                />
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Main Timer */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Timer Display */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Timer className="h-5 w-5" />
              Writing Timer
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-6">
            {/* Current Session Info */}
            {currentSession && (
              <div className="p-4 bg-primary/5 rounded-lg">
                <div className="flex items-center gap-2 mb-2">
                  {getSessionTypeIcon(currentSession.sessionType || "draft")}
                  <span className="font-medium">{currentSession.projectName}</span>
                  <Badge variant="secondary">{currentSession.sessionType}</Badge>
                </div>
                <p className="text-sm text-muted-foreground">
                  Target: {currentSession.targetWords} words
                </p>
              </div>
            )}

            {/* Timer Circle */}
            <div className="text-center">
              <div className="relative w-48 h-48 mx-auto mb-6">
                <svg className="w-full h-full transform -rotate-90" viewBox="0 0 100 100">
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="currentColor"
                    strokeWidth="2"
                    fill="none"
                    className="text-muted-foreground/20"
                  />
                  <circle
                    cx="50"
                    cy="50"
                    r="45"
                    stroke="currentColor"
                    strokeWidth="3"
                    fill="none"
                    strokeDasharray={`${2 * Math.PI * 45}`}
                    strokeDashoffset={`${2 * Math.PI * 45 * (1 - getProgress() / 100)}`}
                    className="text-primary transition-all duration-1000"
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="text-center">
                    <div className="text-4xl font-bold">{formatTime(timeElapsed)}</div>
                    <div className="text-sm text-muted-foreground">
                      / {formatTime(targetTime)}
                    </div>
                  </div>
                </div>
              </div>

              {/* Timer Status */}
              <Badge
                variant={
                  timerState === "running" ? "default" :
                  timerState === "paused" ? "secondary" :
                  timerState === "completed" ? "destructive" : "outline"
                }
                className="mb-4"
              >
                {timerState.charAt(0).toUpperCase() + timerState.slice(1)}
              </Badge>
            </div>

            {/* Timer Controls */}
            <div className="flex justify-center gap-2">
              {timerState === "idle" && (
                <Button onClick={handleStart} className="px-8">
                  <Play className="w-4 h-4 mr-2" />
                  Start Session
                </Button>
              )}
              
              {timerState === "running" && (
                <>
                  <Button onClick={handlePause} variant="outline">
                    <Pause className="w-4 h-4 mr-2" />
                    Pause
                  </Button>
                  <Button onClick={handleStop} variant="destructive">
                    <Square className="w-4 h-4 mr-2" />
                    Stop
                  </Button>
                  <Button onClick={handleReset} variant="outline" size="sm">
                    <RotateCcw className="w-4 h-4" />
                  </Button>
                </>
              )}
              
              {timerState === "paused" && (
                <>
                  <Button onClick={handleStart}>
                    <Play className="w-4 h-4 mr-2" />
                    Resume
                  </Button>
                  <Button onClick={handleStop} variant="destructive">
                    <Square className="w-4 h-4 mr-2" />
                    Stop
                  </Button>
                </>
              )}
              
              {timerState === "completed" && (
                <>
                  <Button onClick={handleComplete} className="px-8">
                    <Save className="w-4 h-4 mr-2" />
                    Save Session
                  </Button>
                  <Button onClick={handleStop} variant="outline">
                    <RotateCcw className="w-4 h-4 mr-2" />
                    New Session
                  </Button>
                </>
              )}
            </div>
          </CardContent>
        </Card>

        {/* Session Statistics */}
        <Card>
          <CardHeader>
            <CardTitle>Session Stats</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-4 bg-primary/5 rounded-lg">
                <div className="text-2xl font-bold text-primary">{formatTime(timeElapsed)}</div>
                <div className="text-sm text-muted-foreground">Time Elapsed</div>
              </div>
              <div className="text-center p-4 bg-green-50 dark:bg-green-950 rounded-lg">
                <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                  {Math.round(getProgress())}%
                </div>
                <div className="text-sm text-muted-foreground">Progress</div>
              </div>
            </div>

            {currentSession && (
              <div className="space-y-3 mt-6">
                <h4 className="font-medium">Current Session</h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Project:</span>
                    <span className="font-medium">{currentSession.projectName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Type:</span>
                    <span className="font-medium capitalize">{currentSession.sessionType}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Target Words:</span>
                    <span className="font-medium">{currentSession.targetWords}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Started:</span>
                    <span className="font-medium">
                      {startTimeRef.current?.toLocaleTimeString()}
                    </span>
                  </div>
                </div>
              </div>
            )}

            {/* Quick Start Presets */}
            <div className="mt-6">
              <h4 className="font-medium mb-3">Quick Start</h4>
              <div className="grid grid-cols-2 gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { setTargetTime(15 * 60); handleStart(); }}
                  disabled={timerState !== "idle"}
                >
                  15 min
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { setTargetTime(25 * 60); handleStart(); }}
                  disabled={timerState !== "idle"}
                >
                  25 min
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { setTargetTime(45 * 60); handleStart(); }}
                  disabled={timerState !== "idle"}
                >
                  45 min
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => { setTargetTime(60 * 60); handleStart(); }}
                  disabled={timerState !== "idle"}
                >
                  60 min
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Session Dialog */}
      <Dialog open={isSessionDialogOpen} onOpenChange={setIsSessionDialogOpen}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>
              {timerState === "completed" ? "Complete Session" : "Start Writing Session"}
            </DialogTitle>
            <DialogDescription>
              {timerState === "completed" 
                ? "Add final details about your completed writing session."
                : "Set up your writing session parameters."
              }
            </DialogDescription>
          </DialogHeader>
          <Form {...sessionForm}>
            <form onSubmit={sessionForm.handleSubmit(onSessionSubmit)} className="space-y-4">
              <FormField
                control={sessionForm.control}
                name="projectName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Project Name</FormLabel>
                    <FormControl>
                      <Input placeholder="My Novel Chapter 1" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={sessionForm.control}
                name="sessionType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Session Type</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select session type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="draft">First Draft</SelectItem>
                        <SelectItem value="edit">Editing</SelectItem>
                        <SelectItem value="research">Research</SelectItem>
                        <SelectItem value="outline">Outlining</SelectItem>
                        <SelectItem value="review">Review</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={sessionForm.control}
                name="targetWords"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      {timerState === "completed" ? "Words Written" : "Target Words"}
                    </FormLabel>
                    <FormControl>
                      <Input
                        type="number"
                        placeholder="500"
                        {...field}
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={sessionForm.control}
                name="notes"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes (Optional)</FormLabel>
                    <FormControl>
                      <Textarea 
                        placeholder="Session reflections, ideas, or challenges..."
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <div className="flex justify-end space-x-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsSessionDialogOpen(false)}
                >
                  Cancel
                </Button>
                <Button
                  type="submit"
                  disabled={startSessionMutation.isPending || completeSessionMutation.isPending}
                >
                  {startSessionMutation.isPending || completeSessionMutation.isPending
                    ? "Processing..."
                    : timerState === "completed"
                    ? "Save Session"
                    : "Start Session"
                  }
                </Button>
              </div>
            </form>
          </Form>
        </DialogContent>
      </Dialog>
    </div>
  );
}