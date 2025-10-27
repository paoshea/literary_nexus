import { useState, useEffect } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { 
  Sparkles, 
  BookOpen, 
  Users, 
  Zap, 
  Check, 
  ArrowRight,
  Star,
  TrendingUp
} from "lucide-react";

interface OnboardingStep {
  id: string;
  title: string;
  description: string;
  icon: typeof Sparkles;
  features: string[];
  action?: {
    label: string;
    href: string;
  };
}

const ONBOARDING_STEPS: OnboardingStep[] = [
  {
    id: "welcome",
    title: "Welcome to BookBridge Discover",
    description: "Your AI-powered reading & writing companion - always free!",
    icon: Sparkles,
    features: [
      "3 daily AI conversations with any book",
      "Join unlimited public book clubs",
      "Track your reading progress with AI insights",
      "Access 6 specialized AI personalities"
    ]
  },
  {
    id: "ai-credits",
    title: "Your Daily AI Credits",
    description: "Get 3 AI credits every day (resets at midnight UTC)",
    icon: Zap,
    features: [
      "Ask questions about any book",
      "Get AI-powered summaries",
      "Receive personalized recommendations",
      "Practice with voice AI learning"
    ],
    action: {
      label: "Try AI Reading Companion",
      href: "/books"
    }
  },
  {
    id: "community",
    title: "Join the Community",
    description: "Connect with readers and participate in discussions",
    icon: Users,
    features: [
      "Join public book clubs for free",
      "Participate in reading challenges",
      "Share highlights and reviews",
      "Follow your favorite authors"
    ],
    action: {
      label: "Explore Book Clubs",
      href: "/book-clubs"
    }
  },
  {
    id: "upgrade-path",
    title: "Ready for More?",
    description: "Upgrade when you need unlimited AI conversations",
    icon: TrendingUp,
    features: [
      "Reader Pro: $4.99/mo - 10 daily AI credits",
      "Author: $12.99/mo - 25 daily AI credits + writing tools",
      "Self-Publisher: $24.99/mo - 50 daily AI credits + marketplace",
      "30-day money-back guarantee on all plans"
    ],
    action: {
      label: "View All Plans",
      href: "/pricing"
    }
  }
];

interface FreeTierOnboardingProps {
  onComplete?: () => void;
  autoShow?: boolean;
}

export function FreeTierOnboarding({ onComplete, autoShow = true }: FreeTierOnboardingProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const [hasCompletedOnboarding, setHasCompletedOnboarding] = useState(false);

  useEffect(() => {
    // Check if user has already seen onboarding
    const completed = localStorage.getItem('free-tier-onboarding-completed');
    if (completed) {
      setHasCompletedOnboarding(true);
    } else if (autoShow) {
      setIsVisible(true);
    }
  }, [autoShow]);

  const progress = ((currentStep + 1) / ONBOARDING_STEPS.length) * 100;
  const step = ONBOARDING_STEPS[currentStep];
  const Icon = step.icon;

  const handleNext = () => {
    if (currentStep < ONBOARDING_STEPS.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      handleComplete();
    }
  };

  const handleSkip = () => {
    handleComplete();
  };

  const handleComplete = () => {
    localStorage.setItem('free-tier-onboarding-completed', 'true');
    setIsVisible(false);
    setHasCompletedOnboarding(true);
    onComplete?.();
  };

  const handleRestart = () => {
    localStorage.removeItem('free-tier-onboarding-completed');
    setCurrentStep(0);
    setIsVisible(true);
    setHasCompletedOnboarding(false);
  };

  if (!isVisible || hasCompletedOnboarding) {
    return (
      <Button 
        variant="ghost" 
        size="sm" 
        onClick={handleRestart}
        className="gap-2"
        data-testid="button-restart-onboarding"
      >
        <Star className="h-4 w-4" />
        Quick Start Guide
      </Button>
    );
  }

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4" data-testid="modal-onboarding">
      <Card className="w-full max-w-2xl bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-2xl">
        {/* Progress Bar */}
        <div className="p-6 pb-0">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm text-gray-600 dark:text-gray-400">
              Step {currentStep + 1} of {ONBOARDING_STEPS.length}
            </span>
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={handleSkip}
              data-testid="button-skip-onboarding"
            >
              Skip Tour
            </Button>
          </div>
          <Progress value={progress} className="h-2" data-testid="progress-onboarding" />
        </div>

        {/* Content */}
        <div className="p-8">
          <div className="flex items-start gap-4 mb-6">
            <div className="p-3 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
              <Icon className="h-8 w-8 text-blue-600 dark:text-blue-400" />
            </div>
            <div className="flex-1">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2" data-testid="text-onboarding-title">
                {step.title}
              </h2>
              <p className="text-gray-600 dark:text-gray-300" data-testid="text-onboarding-description">
                {step.description}
              </p>
            </div>
          </div>

          {/* Features List */}
          <div className="space-y-3 mb-6">
            {step.features.map((feature, index) => (
              <div 
                key={index} 
                className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700/50 rounded-lg"
                data-testid={`feature-${index}`}
              >
                <Check className="h-5 w-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                <span className="text-gray-700 dark:text-gray-200">{feature}</span>
              </div>
            ))}
          </div>

          {/* Step-specific Action */}
          {step.action && (
            <div className="mb-6">
              <Button
                asChild
                variant="outline"
                className="w-full gap-2"
                data-testid={`button-action-${step.id}`}
              >
                <a href={step.action.href}>
                  {step.action.label}
                  <BookOpen className="h-4 w-4" />
                </a>
              </Button>
            </div>
          )}

          {/* Navigation */}
          <div className="flex items-center justify-between gap-4">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
              data-testid="button-previous"
            >
              Previous
            </Button>

            <div className="flex gap-2">
              {ONBOARDING_STEPS.map((_, index) => (
                <div
                  key={index}
                  className={`h-2 w-2 rounded-full transition-colors ${
                    index === currentStep
                      ? 'bg-blue-600 dark:bg-blue-400'
                      : index < currentStep
                      ? 'bg-blue-300 dark:bg-blue-600'
                      : 'bg-gray-300 dark:bg-gray-600'
                  }`}
                  data-testid={`indicator-step-${index}`}
                />
              ))}
            </div>

            <Button
              onClick={handleNext}
              className="gap-2"
              data-testid="button-next"
            >
              {currentStep === ONBOARDING_STEPS.length - 1 ? (
                <>
                  Get Started
                  <Sparkles className="h-4 w-4" />
                </>
              ) : (
                <>
                  Next
                  <ArrowRight className="h-4 w-4" />
                </>
              )}
            </Button>
          </div>
        </div>

        {/* Free Forever Badge */}
        <div className="px-8 pb-6">
          <div className="flex items-center justify-center gap-2 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
            <Star className="h-4 w-4 text-green-600 dark:text-green-400" />
            <span className="text-sm font-medium text-green-700 dark:text-green-300">
              Always Free • No Credit Card Required
            </span>
          </div>
        </div>
      </Card>
    </div>
  );
}
