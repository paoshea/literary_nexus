import { useState, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { 
  Bot, 
  Sparkles, 
  Brain, 
  Wand2, 
  BookOpen, 
  FileText, 
  MessageSquare, 
  ChevronRight, 
  Trophy, 
  Star,
  Check,
  Play,
  ArrowRight,
  Lightbulb,
  Target,
  Zap
} from "lucide-react";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  content: string;
  action: string;
  completed: boolean;
}

interface NexusPersonality {
  id: string;
  name: string;
  style: string;
  description: string;
  greeting: string;
  helpStyle: string;
}

const personalities: NexusPersonality[] = [
  {
    id: "mentor",
    name: "The Mentor",
    style: "Wise & Supportive",
    description: "Patient guidance with deep writing insights",
    greeting: "Welcome, fellow storyteller! I'm here to nurture your creative journey with wisdom gained from countless narratives.",
    helpStyle: "Offers thoughtful analysis and gentle guidance"
  },
  {
    id: "collaborator", 
    name: "The Collaborator",
    style: "Friendly & Creative",
    description: "Enthusiastic creative partner for brainstorming",
    greeting: "Hey there, creative genius! Ready to cook up some amazing stories together? I'm pumped to be your writing buddy!",
    helpStyle: "Energetic brainstorming and collaborative ideation"
  },
  {
    id: "analyst",
    name: "The Analyst",
    style: "Precise & Detailed",
    description: "Technical excellence and structural analysis",
    greeting: "Greetings. I'm here to optimize your writing with precision, data-driven insights, and technical excellence.",
    helpStyle: "Detailed analysis with specific, actionable feedback"
  },
  {
    id: "storyteller",
    name: "The Storyteller",
    style: "Imaginative & Inspiring",
    description: "Magical inspiration and narrative mastery",
    greeting: "Once upon a time, a writer discovered an AI companion who could weave magic into words. That writer is you!",
    helpStyle: "Narrative-driven advice with creative metaphors"
  }
];

const onboardingSteps: OnboardingStep[] = [
  {
    id: "welcome",
    title: "Meet Your AI Companion",
    description: "Choose Nexus's personality style",
    icon: Bot,
    content: "Select how you'd like Nexus to interact with you throughout your writing journey.",
    action: "Choose Personality",
    completed: false
  },
  {
    id: "chat",
    title: "Start a Conversation",
    description: "Try the chat feature",
    icon: MessageSquare,
    content: "Ask Nexus anything about writing, get creative help, or discuss your projects.",
    action: "Try Chat",
    completed: false
  },
  {
    id: "writing",
    title: "Writing Assistant",
    description: "Improve your prose",
    icon: FileText,
    content: "Get instant feedback on grammar, style, tone, and structure.",
    action: "Try Writing Tools",
    completed: false
  },
  {
    id: "content",
    title: "Content Generation",
    description: "Expand your ideas",
    icon: Wand2,
    content: "Generate scenes, develop characters, and expand your storytelling.",
    action: "Try Content Generation",
    completed: false
  },
  {
    id: "analysis",
    title: "Document Analysis",
    description: "Get comprehensive feedback",
    icon: Brain,
    content: "Upload manuscripts for detailed analysis and scoring.",
    action: "Try Analysis",
    completed: false
  },
  {
    id: "complete",
    title: "You're All Set!",
    description: "Ready to create amazing stories",
    icon: Trophy,
    content: "You've mastered the basics. Nexus is ready to help you create extraordinary content.",
    action: "Start Writing",
    completed: false
  }
];

interface AiOnboardingGuideProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: (personality: string) => void;
  onStepAction: (stepId: string) => void;
}

export function AiOnboardingGuide({ isOpen, onClose, onComplete, onStepAction }: AiOnboardingGuideProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedPersonality, setSelectedPersonality] = useState<string | null>(null);
  const [steps, setSteps] = useState(onboardingSteps);
  const [showPersonalityDetails, setShowPersonalityDetails] = useState<string | null>(null);

  const currentStepData = steps[currentStep];
  const progress = ((currentStep + 1) / steps.length) * 100;

  useEffect(() => {
    // Load saved progress
    const savedProgress = localStorage.getItem('nexus-onboarding-progress');
    if (savedProgress) {
      const progress = JSON.parse(savedProgress);
      setSteps(progress.steps || onboardingSteps);
      setCurrentStep(progress.currentStep || 0);
      setSelectedPersonality(progress.personality || null);
    }
  }, []);

  const saveProgress = () => {
    localStorage.setItem('nexus-onboarding-progress', JSON.stringify({
      steps,
      currentStep,
      personality: selectedPersonality
    }));
  };

  const handleStepComplete = () => {
    const updatedSteps = [...steps];
    updatedSteps[currentStep] = { ...updatedSteps[currentStep], completed: true };
    setSteps(updatedSteps);
    
    if (currentStep < steps.length - 1) {
      setCurrentStep(currentStep + 1);
    }
    
    saveProgress();
  };

  const handlePersonalitySelect = (personalityId: string) => {
    setSelectedPersonality(personalityId);
    handleStepComplete();
  };

  const handleStepAction = (stepId: string) => {
    onStepAction(stepId);
    handleStepComplete();
  };

  const handleFinish = () => {
    if (selectedPersonality) {
      onComplete(selectedPersonality);
      localStorage.setItem('nexus-onboarding-completed', 'true');
      localStorage.setItem('nexus-personality', selectedPersonality);
    }
    onClose();
  };

  if (!isOpen) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="glass-modal max-w-4xl max-h-[90vh] overflow-hidden bg-white/20 backdrop-blur-md border border-white/30 shadow-2xl">
        <DialogHeader>
          <div className="flex items-center gap-3">
            <div className="glass-card relative p-2 bg-blue-100/80 rounded-full backdrop-blur-sm shadow-lg">
              <Bot className="w-8 h-8 text-blue-500" />
              <Sparkles className="w-4 h-4 absolute -top-1 -right-1 text-yellow-500" />
            </div>
            <div>
              <DialogTitle className="text-2xl bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">Welcome to Nexus</DialogTitle>
              <DialogDescription>
                Your AI writing companion is ready to transform your creative process
              </DialogDescription>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6">
          {/* Progress Bar */}
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span>Setup Progress</span>
              <span>{Math.round(progress)}% Complete</span>
            </div>
            <Progress value={progress} className="h-2" />
          </div>

          {/* Step Navigation */}
          <div className="flex gap-2 overflow-x-auto pb-2">
            {steps.map((step, index) => (
              <Button
                key={step.id}
                variant={index === currentStep ? "default" : step.completed ? "secondary" : "outline"}
                size="sm"
                className="flex-shrink-0"
                onClick={() => setCurrentStep(index)}
              >
                {step.completed && <Check className="w-3 h-3 mr-1" />}
                {step.title}
              </Button>
            ))}
          </div>

          {/* Current Step Content */}
          <Card className="glass-card min-h-[400px] bg-white/20 backdrop-blur-md border border-white/30 shadow-lg">
            <CardHeader>
              <div className="flex items-center gap-3">
                <div className="glass-card p-3 bg-blue-100/80 dark:bg-blue-900/80 rounded-lg backdrop-blur-sm shadow-lg">
                  {currentStep === 0 && <Bot className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
                  {currentStep === 1 && <MessageSquare className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
                  {currentStep === 2 && <FileText className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
                  {currentStep === 3 && <Wand2 className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
                  {currentStep === 4 && <BookOpen className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
                  {currentStep === 5 && <Trophy className="w-6 h-6 text-blue-600 dark:text-blue-400" />}
                </div>
                <div>
                  <CardTitle>{currentStepData.title}</CardTitle>
                  <CardDescription>{currentStepData.description}</CardDescription>
                </div>
              </div>
            </CardHeader>
            
            <CardContent className="space-y-6">
              {currentStepData.id === "welcome" && (
                <div className="space-y-4">
                  <p className="text-center text-lg mb-6">{currentStepData.content}</p>
                  
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {personalities.map((personality) => (
                      <Card 
                        key={personality.id}
                        className={`cursor-pointer transition-all border-2 ${
                          selectedPersonality === personality.id 
                            ? 'border-blue-500 bg-blue-50 dark:bg-blue-950' 
                            : 'border-gray-200 hover:border-gray-300'
                        }`}
                        onClick={() => handlePersonalitySelect(personality.id)}
                      >
                        <CardContent className="p-4">
                          <div className="flex justify-between items-start mb-3">
                            <div>
                              <h3 className="font-semibold text-lg">{personality.name}</h3>
                              <Badge variant="secondary" className="mt-1">
                                {personality.style}
                              </Badge>
                            </div>
                            {selectedPersonality === personality.id && (
                              <Check className="w-5 h-5 text-blue-500" />
                            )}
                          </div>
                          
                          <p className="text-sm text-muted-foreground mb-3">
                            {personality.description}
                          </p>
                          
                          <Alert className="mb-3">
                            <Lightbulb className="w-4 h-4" />
                            <AlertDescription className="text-xs">
                              "{personality.greeting}"
                            </AlertDescription>
                          </Alert>
                          
                          <div className="text-xs text-muted-foreground">
                            <strong>Help Style:</strong> {personality.helpStyle}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}

              {currentStepData.id !== "welcome" && currentStepData.id !== "complete" && (
                <div className="space-y-6">
                  <div className="text-center">
                    <p className="text-lg mb-4">{currentStepData.content}</p>
                    
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-lg p-6 mb-6">
                      <div className="flex items-center justify-center gap-3 mb-4">
                        {currentStep === 1 && <MessageSquare className="w-8 h-8 text-blue-500" />}
                        {currentStep === 2 && <FileText className="w-8 h-8 text-blue-500" />}
                        {currentStep === 3 && <Wand2 className="w-8 h-8 text-blue-500" />}
                        {currentStep === 4 && <BookOpen className="w-8 h-8 text-blue-500" />}
                        <ArrowRight className="w-5 h-5 text-gray-400" />
                        <Target className="w-8 h-8 text-green-500" />
                      </div>
                      
                      <p className="text-sm text-muted-foreground mb-4">
                        Click the button below to try this feature. You'll be taken to the relevant tab 
                        to explore the functionality firsthand.
                      </p>
                      
                      <Button 
                        onClick={() => handleStepAction(currentStepData.id)}
                        className="gap-2"
                      >
                        <Play className="w-4 h-4" />
                        {currentStepData.action}
                      </Button>
                    </div>
                  </div>
                </div>
              )}

              {currentStepData.id === "complete" && (
                <div className="text-center space-y-6">
                  <div className="space-y-4">
                    <Trophy className="w-16 h-16 text-yellow-500 mx-auto" />
                    <h3 className="text-2xl font-bold">Congratulations! 🎉</h3>
                    <p className="text-lg text-muted-foreground">
                      You've successfully completed the Nexus onboarding experience
                    </p>
                  </div>

                  {selectedPersonality && (
                    <Alert>
                      <Bot className="w-4 h-4" />
                      <AlertDescription>
                        <strong>Your AI Personality:</strong> {personalities.find(p => p.id === selectedPersonality)?.name}
                        <br />
                        <em>"{personalities.find(p => p.id === selectedPersonality)?.greeting}"</em>
                      </AlertDescription>
                    </Alert>
                  )}

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-6">
                    {steps.slice(1, -1).map((step, index) => (
                      <div key={step.id} className="text-center p-3 bg-green-50 dark:bg-green-950 rounded-lg">
                        {index === 0 && <MessageSquare className="w-6 h-6 text-green-600 mx-auto mb-2" />}
                        {index === 1 && <FileText className="w-6 h-6 text-green-600 mx-auto mb-2" />}
                        {index === 2 && <Wand2 className="w-6 h-6 text-green-600 mx-auto mb-2" />}
                        {index === 3 && <BookOpen className="w-6 h-6 text-green-600 mx-auto mb-2" />}
                        <p className="text-xs font-medium">{step.title}</p>
                        <Check className="w-4 h-4 text-green-500 mx-auto mt-1" />
                      </div>
                    ))}
                  </div>

                  <Button onClick={handleFinish} size="lg" className="gap-2">
                    <Zap className="w-5 h-5" />
                    Start Creating with Nexus
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Navigation */}
          <div className="flex justify-between">
            <Button 
              variant="outline" 
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              Previous
            </Button>
            
            <div className="flex gap-2">
              {currentStep < steps.length - 1 && (
                <Button 
                  onClick={() => setCurrentStep(currentStep + 1)}
                  disabled={currentStepData.id === "welcome" && !selectedPersonality}
                >
                  Next
                  <ChevronRight className="w-4 h-4 ml-1" />
                </Button>
              )}
              
              {currentStep === steps.length - 1 && (
                <Button onClick={handleFinish}>
                  Complete Setup
                </Button>
              )}
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}