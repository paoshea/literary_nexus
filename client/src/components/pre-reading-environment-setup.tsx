import { useState, useEffect } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { 
  Lightbulb, 
  Coffee, 
  Volume2, 
  VolumeX, 
  Monitor, 
  Sun, 
  Moon, 
  Phone, 
  Bell,
  BellOff,
  Clock,
  CheckCircle2,
  AlertCircle,
  Settings,
  Target,
  Zap,
  Headphones,
  Leaf
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

interface ReadingEnvironment {
  lighting: 'natural' | 'warm' | 'bright' | 'dim';
  ambientSound: 'silence' | 'nature' | 'cafe' | 'rain' | 'music';
  distractionMode: 'focus' | 'normal' | 'social';
  sessionGoal: number; // minutes
  breakReminders: boolean;
  notificationsBlocked: boolean;
  fontSizeAdjusted: boolean;
  beverageReady: boolean;
  comfortableSeating: boolean;
}

interface EnvironmentSuggestion {
  id: string;
  category: 'lighting' | 'audio' | 'focus' | 'comfort' | 'preparation';
  title: string;
  description: string;
  icon: any;
  priority: 'high' | 'medium' | 'low';
  timeOfDay?: 'morning' | 'afternoon' | 'evening';
  sessionLength?: 'short' | 'medium' | 'long';
}

interface PreReadingEnvironmentSetupProps {
  onEnvironmentReady?: (environment: ReadingEnvironment) => void;
  showQuickSetup?: boolean;
  autoSuggest?: boolean;
}

export function PreReadingEnvironmentSetup({
  onEnvironmentReady,
  showQuickSetup = true,
  autoSuggest = true
}: PreReadingEnvironmentSetupProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  
  const [environment, setEnvironment] = useState<ReadingEnvironment>({
    lighting: 'natural',
    ambientSound: 'silence',
    distractionMode: 'focus',
    sessionGoal: 30,
    breakReminders: true,
    notificationsBlocked: false,
    fontSizeAdjusted: false,
    beverageReady: false,
    comfortableSeating: false
  });

  const [setupStage, setSetupStage] = useState<'suggestions' | 'customize' | 'ready'>('suggestions');
  const [completedSuggestions, setCompletedSuggestions] = useState<Set<string>>(new Set());

  // Get time-of-day and personalized suggestions
  const getEnvironmentSuggestions = (): EnvironmentSuggestion[] => {
    const currentHour = new Date().getHours();
    const timeOfDay = currentHour < 12 ? 'morning' : currentHour < 17 ? 'afternoon' : 'evening';
    const sessionLength = environment.sessionGoal <= 20 ? 'short' : environment.sessionGoal <= 45 ? 'medium' : 'long';

    const allSuggestions: EnvironmentSuggestion[] = [
      // Lighting suggestions
      {
        id: 'natural-light',
        category: 'lighting',
        title: 'Optimize Natural Lighting',
        description: 'Position yourself near a window with indirect natural light to reduce eye strain.',
        icon: Sun,
        priority: 'high',
        timeOfDay: 'morning'
      },
      {
        id: 'warm-lighting',
        category: 'lighting',
        title: 'Use Warm Lighting',
        description: 'Switch to warm, soft lighting for comfortable evening reading.',
        icon: Lightbulb,
        priority: 'high',
        timeOfDay: 'evening'
      },
      
      // Audio suggestions
      {
        id: 'ambient-sound',
        category: 'audio',
        title: 'Set Ambient Background',
        description: 'Choose gentle background sounds like rain or nature to enhance focus.',
        icon: Headphones,
        priority: 'medium'
      },
      {
        id: 'silence-mode',
        category: 'audio',
        title: 'Create Silence Zone',
        description: 'Eliminate all audio distractions for deep concentration.',
        icon: VolumeX,
        priority: 'high',
        sessionLength: 'long'
      },

      // Focus suggestions
      {
        id: 'phone-away',
        category: 'focus',
        title: 'Put Phone Away',
        description: 'Place your phone in another room or use Do Not Disturb mode.',
        icon: Phone,
        priority: 'high'
      },
      {
        id: 'notifications-off',
        category: 'focus',
        title: 'Block Notifications',
        description: 'Turn off all non-essential notifications for your reading session.',
        icon: BellOff,
        priority: 'high'
      },

      // Comfort suggestions
      {
        id: 'beverage-ready',
        category: 'comfort',
        title: 'Prepare Your Beverage',
        description: 'Have water, tea, or coffee ready to stay hydrated without interruption.',
        icon: Coffee,
        priority: 'medium'
      },
      {
        id: 'comfortable-seating',
        category: 'comfort',
        title: 'Adjust Seating',
        description: 'Ensure your chair and posture support comfortable reading for the session length.',
        icon: Leaf,
        priority: 'medium',
        sessionLength: 'long'
      },

      // Preparation suggestions
      {
        id: 'session-goal',
        category: 'preparation',
        title: 'Set Reading Goal',
        description: 'Define a specific time goal to maintain motivation and track progress.',
        icon: Target,
        priority: 'high'
      },
      {
        id: 'break-timer',
        category: 'preparation',
        title: 'Enable Break Reminders',
        description: 'Set up gentle reminders to take breaks during longer sessions.',
        icon: Clock,
        priority: 'medium',
        sessionLength: 'long'
      }
    ];

    // Filter suggestions based on context
    return allSuggestions.filter(suggestion => {
      if (suggestion.timeOfDay && suggestion.timeOfDay !== timeOfDay) return false;
      if (suggestion.sessionLength && suggestion.sessionLength !== sessionLength) return false;
      return true;
    }).sort((a, b) => {
      const priorityOrder = { high: 3, medium: 2, low: 1 };
      return priorityOrder[b.priority] - priorityOrder[a.priority];
    });
  };

  const suggestions = getEnvironmentSuggestions();

  const handleSuggestionComplete = (suggestionId: string) => {
    setCompletedSuggestions(prev => new Set([...prev, suggestionId]));
    
    // Apply suggestion effects to environment
    switch (suggestionId) {
      case 'natural-light':
        setEnvironment(prev => ({ ...prev, lighting: 'natural' }));
        break;
      case 'warm-lighting':
        setEnvironment(prev => ({ ...prev, lighting: 'warm' }));
        break;
      case 'ambient-sound':
        setEnvironment(prev => ({ ...prev, ambientSound: 'nature' }));
        break;
      case 'silence-mode':
        setEnvironment(prev => ({ ...prev, ambientSound: 'silence' }));
        break;
      case 'phone-away':
      case 'notifications-off':
        setEnvironment(prev => ({ ...prev, distractionMode: 'focus', notificationsBlocked: true }));
        break;
      case 'beverage-ready':
        setEnvironment(prev => ({ ...prev, beverageReady: true }));
        break;
      case 'comfortable-seating':
        setEnvironment(prev => ({ ...prev, comfortableSeating: true }));
        break;
      case 'break-timer':
        setEnvironment(prev => ({ ...prev, breakReminders: true }));
        break;
    }

    toast({
      title: "Environment Improved! ✨",
      description: `${suggestions.find(s => s.id === suggestionId)?.title} applied`,
    });
  };

  const completionPercentage = (completedSuggestions.size / suggestions.length) * 100;

  const quickEnvironmentSetup = (type: 'focused' | 'relaxed' | 'social') => {
    const presets: Record<string, Partial<ReadingEnvironment>> = {
      focused: {
        lighting: 'bright',
        ambientSound: 'silence',
        distractionMode: 'focus',
        breakReminders: true,
        notificationsBlocked: true
      },
      relaxed: {
        lighting: 'warm',
        ambientSound: 'nature',
        distractionMode: 'normal',
        breakReminders: true,
        notificationsBlocked: false
      },
      social: {
        lighting: 'natural',
        ambientSound: 'cafe',
        distractionMode: 'social',
        breakReminders: false,
        notificationsBlocked: false
      }
    };

    setEnvironment(prev => ({ ...prev, ...presets[type] }));
    setSetupStage('ready');
    
    toast({
      title: `${type.charAt(0).toUpperCase() + type.slice(1)} Mode Activated! 🎯`,
      description: "Your reading environment is optimized and ready.",
    });
  };

  const handleStartReading = () => {
    if (onEnvironmentReady) {
      onEnvironmentReady(environment);
    }
    
    toast({
      title: "Perfect Reading Environment! 🌟",
      description: "Everything is set up for a great reading session.",
    });
  };

  const getCategoryIcon = (category: string) => {
    switch (category) {
      case 'lighting': return Sun;
      case 'audio': return Headphones;
      case 'focus': return Target;
      case 'comfort': return Leaf;
      case 'preparation': return Settings;
      default: return CheckCircle2;
    }
  };

  const getCategoryColor = (category: string) => {
    switch (category) {
      case 'lighting': return 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/30';
      case 'audio': return 'text-purple-600 bg-purple-100 dark:bg-purple-900/30';
      case 'focus': return 'text-blue-600 bg-blue-100 dark:bg-blue-900/30';
      case 'comfort': return 'text-green-600 bg-green-100 dark:bg-green-900/30';
      case 'preparation': return 'text-orange-600 bg-orange-100 dark:bg-orange-900/30';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-900/30';
    }
  };

  if (!isAuthenticated) return null;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle className="flex items-center gap-2">
                <Zap className="h-5 w-5 text-primary" />
                Optimize Your Reading Environment
              </CardTitle>
              <CardDescription>
                Create the perfect setup for your reading session
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold text-primary">{Math.round(completionPercentage)}%</div>
              <div className="text-xs text-muted-foreground">Setup Complete</div>
            </div>
          </div>
        </CardHeader>

        <CardContent className="space-y-6">
          {/* Quick Setup Options */}
          {showQuickSetup && setupStage === 'suggestions' && (
            <div className="space-y-3">
              <h3 className="font-medium flex items-center gap-2">
                <Zap className="h-4 w-4" />
                Quick Setup Presets
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                <Button
                  variant="outline"
                  onClick={() => quickEnvironmentSetup('focused')}
                  className="h-auto p-4 flex flex-col items-center gap-2"
                >
                  <Target className="h-5 w-5 text-blue-600" />
                  <div className="text-center">
                    <div className="font-medium">Deep Focus</div>
                    <div className="text-xs text-muted-foreground">Minimal distractions</div>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => quickEnvironmentSetup('relaxed')}
                  className="h-auto p-4 flex flex-col items-center gap-2"
                >
                  <Leaf className="h-5 w-5 text-green-600" />
                  <div className="text-center">
                    <div className="font-medium">Relaxed Reading</div>
                    <div className="text-xs text-muted-foreground">Comfortable & calm</div>
                  </div>
                </Button>
                
                <Button
                  variant="outline"
                  onClick={() => quickEnvironmentSetup('social')}
                  className="h-auto p-4 flex flex-col items-center gap-2"
                >
                  <Coffee className="h-5 w-5 text-orange-600" />
                  <div className="text-center">
                    <div className="font-medium">Cafe Style</div>
                    <div className="text-xs text-muted-foreground">Social & lively</div>
                  </div>
                </Button>
              </div>
            </div>
          )}

          {/* Environment Suggestions */}
          {setupStage === 'suggestions' && (
            <AnimatePresence>
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-medium">Personalized Suggestions</h3>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setSetupStage('customize')}
                  >
                    Customize Manually
                  </Button>
                </div>
                
                <div className="grid gap-3">
                  {suggestions.map((suggestion) => {
                    const isCompleted = completedSuggestions.has(suggestion.id);
                    const IconComponent = suggestion.icon;
                    const CategoryIcon = getCategoryIcon(suggestion.category);
                    
                    return (
                      <motion.div
                        key={suggestion.id}
                        initial={{ opacity: 0, y: 10 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -10 }}
                        className={`p-4 border rounded-lg transition-all ${
                          isCompleted 
                            ? 'bg-green-50 dark:bg-green-950/30 border-green-200 dark:border-green-800' 
                            : 'bg-white dark:bg-gray-950 hover:shadow-md'
                        }`}
                      >
                        <div className="flex items-start gap-3">
                          <div className={`p-2 rounded-lg ${getCategoryColor(suggestion.category)}`}>
                            <IconComponent className="h-4 w-4" />
                          </div>
                          
                          <div className="flex-1 space-y-2">
                            <div className="flex items-center gap-2">
                              <h4 className="font-medium">{suggestion.title}</h4>
                              <Badge 
                                variant={suggestion.priority === 'high' ? 'default' : 'secondary'}
                                className="text-xs"
                              >
                                {suggestion.priority}
                              </Badge>
                            </div>
                            <p className="text-sm text-muted-foreground">
                              {suggestion.description}
                            </p>
                          </div>
                          
                          <Button
                            size="sm"
                            variant={isCompleted ? "default" : "outline"}
                            onClick={() => handleSuggestionComplete(suggestion.id)}
                            disabled={isCompleted}
                            className="shrink-0"
                          >
                            {isCompleted ? (
                              <>
                                <CheckCircle2 className="h-4 w-4 mr-1" />
                                Done
                              </>
                            ) : (
                              'Apply'
                            )}
                          </Button>
                        </div>
                      </motion.div>
                    );
                  })}
                </div>
              </div>
            </AnimatePresence>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4 border-t">
            {setupStage === 'suggestions' && (
              <>
                <Button
                  onClick={() => setSetupStage('ready')}
                  disabled={completionPercentage < 50}
                  className="flex-1"
                >
                  Continue to Reading
                  {completionPercentage < 50 && (
                    <span className="ml-2 text-xs opacity-70">
                      ({Math.round(completionPercentage)}% complete)
                    </span>
                  )}
                </Button>
                <Button
                  variant="outline"
                  onClick={() => setSetupStage('customize')}
                >
                  Custom Setup
                </Button>
              </>
            )}

            {setupStage === 'customize' && (
              <>
                <Button
                  variant="outline"
                  onClick={() => setSetupStage('suggestions')}
                >
                  Back to Suggestions
                </Button>
                <Button
                  onClick={() => setSetupStage('ready')}
                  className="flex-1"
                >
                  Finish Setup
                </Button>
              </>
            )}

            {setupStage === 'ready' && (
              <Button
                onClick={handleStartReading}
                className="w-full"
                size="lg"
              >
                <CheckCircle2 className="h-5 w-5 mr-2" />
                Start Reading Session
              </Button>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}