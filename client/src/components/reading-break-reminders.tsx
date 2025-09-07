import { useState, useEffect, useRef } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Clock, 
  Coffee, 
  Eye, 
  Heart,
  Brain,
  PersonStanding,
  AlertCircle,
  CheckCircle2,
  Play,
  Pause,
  RotateCcw,
  Bell,
  BellOff,
  Timer,
  Zap,
  Target,
  Activity
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface BreakReminder {
  id: string;
  type: 'micro' | 'short' | 'long';
  interval: number; // minutes
  duration: number; // seconds
  title: string;
  description: string;
  exercises: string[];
  benefits: string[];
  icon: any;
}

interface ReadingBreakRemindersProps {
  isReading?: boolean;
  sessionStartTime?: Date;
  onBreakStart?: (breakType: string) => void;
  onBreakComplete?: (breakType: string, duration: number) => void;
  className?: string;
}

const breakTypes: BreakReminder[] = [
  {
    id: 'micro',
    type: 'micro',
    interval: 20, // Every 20 minutes
    duration: 20, // 20 seconds
    title: '20-20-20 Eye Break',
    description: 'Look at something 20 feet away for 20 seconds',
    exercises: [
      'Look out the window at distant objects',
      'Focus on something across the room',
      'Blink slowly 10 times',
      'Close eyes and relax for 5 seconds'
    ],
    benefits: ['Reduces eye strain', 'Prevents dry eyes', 'Maintains focus'],
    icon: Eye
  },
  {
    id: 'short',
    type: 'short',
    interval: 45, // Every 45 minutes
    duration: 300, // 5 minutes
    title: 'Movement & Stretch',
    description: 'Light movement to refresh your body and mind',
    exercises: [
      'Stand up and walk around',
      'Stretch your neck and shoulders',
      'Do 10 gentle arm circles',
      'Take 5 deep breaths',
      'Drink a glass of water'
    ],
    benefits: ['Improves circulation', 'Reduces muscle tension', 'Boosts energy'],
    icon: PersonStanding
  },
  {
    id: 'long',
    type: 'long',
    interval: 90, // Every 90 minutes
    duration: 900, // 15 minutes
    title: 'Mindful Rest',
    description: 'Extended break for complete mental refresh',
    exercises: [
      'Take a short walk outside',
      'Have a healthy snack',
      'Practice brief meditation',
      'Chat with someone',
      'Do some light stretching',
      'Reflect on what you\'ve read'
    ],
    benefits: ['Prevents mental fatigue', 'Improves comprehension', 'Enhances retention'],
    icon: Brain
  }
];

export function ReadingBreakReminders({
  isReading = false,
  sessionStartTime,
  onBreakStart,
  onBreakComplete,
  className = ""
}: ReadingBreakRemindersProps) {
  const { toast } = useToast();
  
  const [isEnabled, setIsEnabled] = useState(true);
  const [currentBreak, setCurrentBreak] = useState<BreakReminder | null>(null);
  const [breakTimer, setBreakTimer] = useState(0);
  const [isOnBreak, setIsOnBreak] = useState(false);
  const [nextBreakTimes, setNextBreakTimes] = useState<Record<string, Date>>({});
  const [sessionTime, setSessionTime] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [breakHistory, setBreakHistory] = useState<Array<{ type: string; time: Date; completed: boolean }>>([]);

  const sessionTimerRef = useRef<NodeJS.Timeout>();
  const breakTimerRef = useRef<NodeJS.Timeout>();
  const checkIntervalRef = useRef<NodeJS.Timeout>();

  // Calculate next break times based on session start
  useEffect(() => {
    if (sessionStartTime && isReading) {
      const nextTimes: Record<string, Date> = {};
      
      breakTypes.forEach(breakType => {
        const nextTime = new Date(sessionStartTime);
        nextTime.setMinutes(nextTime.getMinutes() + breakType.interval);
        nextTimes[breakType.id] = nextTime;
      });
      
      setNextBreakTimes(nextTimes);
    }
  }, [sessionStartTime, isReading]);

  // Session timer
  useEffect(() => {
    if (isReading && sessionStartTime && !isOnBreak) {
      sessionTimerRef.current = setInterval(() => {
        const now = new Date();
        const elapsed = Math.floor((now.getTime() - sessionStartTime.getTime()) / 1000);
        setSessionTime(elapsed);
      }, 1000);
    } else {
      if (sessionTimerRef.current) {
        clearInterval(sessionTimerRef.current);
      }
    }

    return () => {
      if (sessionTimerRef.current) {
        clearInterval(sessionTimerRef.current);
      }
    };
  }, [isReading, sessionStartTime, isOnBreak]);

  // Break reminder checker
  useEffect(() => {
    if (isReading && isEnabled && !isOnBreak) {
      checkIntervalRef.current = setInterval(() => {
        const now = new Date();
        
        // Check if any break is due
        for (const breakType of breakTypes) {
          const nextBreakTime = nextBreakTimes[breakType.id];
          if (nextBreakTime && now >= nextBreakTime) {
            triggerBreakReminder(breakType);
            break; // Only trigger one break at a time
          }
        }
      }, 5000); // Check every 5 seconds
    } else {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    }

    return () => {
      if (checkIntervalRef.current) {
        clearInterval(checkIntervalRef.current);
      }
    };
  }, [isReading, isEnabled, isOnBreak, nextBreakTimes]);

  // Break timer
  useEffect(() => {
    if (isOnBreak && currentBreak) {
      breakTimerRef.current = setInterval(() => {
        setBreakTimer(prev => {
          if (prev >= currentBreak.duration) {
            completeBreak();
            return 0;
          }
          return prev + 1;
        });
      }, 1000);
    } else {
      if (breakTimerRef.current) {
        clearInterval(breakTimerRef.current);
      }
    }

    return () => {
      if (breakTimerRef.current) {
        clearInterval(breakTimerRef.current);
      }
    };
  }, [isOnBreak, currentBreak]);

  const triggerBreakReminder = (breakType: BreakReminder) => {
    if (soundEnabled) {
      // Play gentle notification sound
      const audio = new Audio('data:audio/wav;base64,UklGRnoGAABXQVZFZm10IBAAAAABAAEAQB8AAEAfAAABAAgAZGF0YQoGAACBhYqFbF1fdJivrJBhNjVgodDbq2EcBj+a2/LDciUFLIHO8tiJNwgZaLvt559NEAxQp+PwtmMcBjiR1/LMeSwFJHfH8N2QQAoUXrTp66hVFApGn+DyvmEcBj2X2/LHdCUELYPQ8teEOAkZabzt6Z1NEAxPqOHvorheH');
      audio.volume = 0.3;
      audio.play().catch(() => {}); // Ignore errors if audio fails
    }

    setCurrentBreak(breakType);
    setBreakTimer(0);
    
    // Update next break time
    const nextTime = new Date();
    nextTime.setMinutes(nextTime.getMinutes() + breakType.interval);
    setNextBreakTimes(prev => ({ ...prev, [breakType.id]: nextTime }));

    // Add to history
    setBreakHistory(prev => [...prev, { type: breakType.id, time: new Date(), completed: false }]);

    if (onBreakStart) {
      onBreakStart(breakType.id);
    }

    toast({
      title: `Break Time! ${getBreakIcon(breakType.type)}`,
      description: breakType.title,
      duration: 5000,
    });
  };

  const startBreak = () => {
    setIsOnBreak(true);
  };

  const skipBreak = () => {
    setCurrentBreak(null);
    setBreakTimer(0);
    
    // Mark as skipped in history
    setBreakHistory(prev => 
      prev.map((item, index) => 
        index === prev.length - 1 ? { ...item, completed: false } : item
      )
    );
  };

  const completeBreak = () => {
    if (currentBreak) {
      setIsOnBreak(false);
      
      // Mark as completed in history
      setBreakHistory(prev => 
        prev.map((item, index) => 
          index === prev.length - 1 ? { ...item, completed: true } : item
        )
      );

      if (onBreakComplete) {
        onBreakComplete(currentBreak.id, breakTimer);
      }

      toast({
        title: "Break Complete! 🌟",
        description: "Great job taking care of yourself. Back to reading!",
      });

      setCurrentBreak(null);
      setBreakTimer(0);
    }
  };

  const formatTime = (seconds: number) => {
    const minutes = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${minutes}:${secs.toString().padStart(2, '0')}`;
  };

  const getBreakIcon = (type: string) => {
    switch (type) {
      case 'micro': return '👁️';
      case 'short': return '🚶';
      case 'long': return '🧘';
      default: return '⏰';
    }
  };

  const getTimeUntilNextBreak = () => {
    if (!nextBreakTimes || Object.keys(nextBreakTimes).length === 0) return null;
    
    const now = new Date();
    const nextBreaks = Object.entries(nextBreakTimes)
      .map(([type, time]) => ({ type, time, diff: time.getTime() - now.getTime() }))
      .filter(item => item.diff > 0)
      .sort((a, b) => a.diff - b.diff);

    return nextBreaks[0] || null;
  };

  const nextBreak = getTimeUntilNextBreak();

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Break Reminder Controls */}
      <Card>
        <CardHeader className="pb-4">
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="text-base flex items-center gap-2">
                <Heart className="h-4 w-4 text-red-500" />
                Reading Break Reminders
              </CardTitle>
              <CardDescription>
                Gentle reminders to take care of your health while reading
              </CardDescription>
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-2">
                <Bell className="h-4 w-4" />
                <Switch
                  checked={soundEnabled}
                  onCheckedChange={setSoundEnabled}
                />
              </div>
              <Switch
                checked={isEnabled}
                onCheckedChange={setIsEnabled}
              />
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Session Time and Next Break */}
          {isReading && (
            <div className="grid grid-cols-2 gap-4">
              <div className="text-center p-3 bg-blue-50 dark:bg-blue-950/30 rounded-lg">
                <div className="text-lg font-bold text-blue-600">
                  {formatTime(sessionTime)}
                </div>
                <div className="text-xs text-muted-foreground">Reading Time</div>
              </div>
              
              {nextBreak && (
                <div className="text-center p-3 bg-green-50 dark:bg-green-950/30 rounded-lg">
                  <div className="text-lg font-bold text-green-600">
                    {formatTime(Math.floor(nextBreak.diff / 1000))}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Next {nextBreak.type} break
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Break Types Overview */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
            {breakTypes.map((breakType) => {
              const IconComponent = breakType.icon;
              const nextTime = nextBreakTimes[breakType.id];
              const isUpcoming = nextTime && nextTime.getTime() - new Date().getTime() <= 300000; // 5 minutes
              
              return (
                <div
                  key={breakType.id}
                  className={`p-3 border rounded-lg ${
                    isUpcoming ? 'border-orange-200 bg-orange-50 dark:bg-orange-950/30' : ''
                  }`}
                >
                  <div className="flex items-center gap-2 mb-2">
                    <IconComponent className="h-4 w-4" />
                    <span className="font-medium text-sm">{breakType.title}</span>
                    {isUpcoming && (
                      <Badge variant="secondary" className="text-xs">
                        Soon
                      </Badge>
                    )}
                  </div>
                  <div className="text-xs text-muted-foreground">
                    Every {breakType.interval} min • {breakType.duration/60} min break
                  </div>
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* Active Break Modal */}
      <AnimatePresence>
        {currentBreak && !isOnBreak && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
          >
            <Card className="w-full max-w-md">
              <CardHeader>
                <div className="text-center">
                  <div className="text-4xl mb-2">{getBreakIcon(currentBreak.type)}</div>
                  <CardTitle>{currentBreak.title}</CardTitle>
                  <CardDescription>{currentBreak.description}</CardDescription>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Suggested exercises:</h4>
                  <ul className="text-sm text-muted-foreground space-y-1">
                    {currentBreak.exercises.map((exercise, index) => (
                      <li key={index} className="flex items-center gap-2">
                        <CheckCircle2 className="h-3 w-3 text-green-500" />
                        {exercise}
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="space-y-2">
                  <h4 className="font-medium text-sm">Benefits:</h4>
                  <div className="flex flex-wrap gap-1">
                    {currentBreak.benefits.map((benefit, index) => (
                      <Badge key={index} variant="secondary" className="text-xs">
                        {benefit}
                      </Badge>
                    ))}
                  </div>
                </div>

                <div className="flex gap-2 pt-4">
                  <Button
                    onClick={startBreak}
                    className="flex-1"
                  >
                    <Play className="h-4 w-4 mr-2" />
                    Start Break ({Math.floor(currentBreak.duration / 60)} min)
                  </Button>
                  <Button
                    variant="outline"
                    onClick={skipBreak}
                  >
                    Skip
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Break Timer */}
      <AnimatePresence>
        {isOnBreak && currentBreak && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
          >
            <Card className="border-2 border-green-200 dark:border-green-800">
              <CardHeader>
                <CardTitle className="text-center flex items-center justify-center gap-2">
                  <Pause className="h-5 w-5 text-green-600" />
                  Break in Progress
                </CardTitle>
              </CardHeader>
              
              <CardContent className="space-y-4">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600 mb-2">
                    {formatTime(currentBreak.duration - breakTimer)}
                  </div>
                  <div className="text-sm text-muted-foreground">
                    Time remaining
                  </div>
                </div>

                <Progress 
                  value={(breakTimer / currentBreak.duration) * 100} 
                  className="h-3"
                />

                <div className="text-center">
                  <Button
                    onClick={completeBreak}
                    variant="outline"
                    size="sm"
                  >
                    <CheckCircle2 className="h-4 w-4 mr-2" />
                    End Break Early
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Break History */}
      {breakHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle className="text-sm flex items-center gap-2">
              <Activity className="h-4 w-4" />
              Today's Break History
            </CardTitle>
          </CardHeader>
          
          <CardContent>
            <div className="space-y-2">
              {breakHistory.slice(-5).map((item, index) => (
                <div key={index} className="flex items-center justify-between text-sm">
                  <div className="flex items-center gap-2">
                    <span>{getBreakIcon(item.type)}</span>
                    <span className="capitalize">{item.type} break</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-muted-foreground">
                      {item.time.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                    {item.completed ? (
                      <CheckCircle2 className="h-4 w-4 text-green-500" />
                    ) : (
                      <AlertCircle className="h-4 w-4 text-orange-500" />
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}