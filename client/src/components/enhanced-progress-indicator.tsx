import React from 'react';
import { Check, Circle, Clock } from 'lucide-react';
import { cn } from '@/lib/utils';

interface ProgressStep {
  key: string;
  title: string;
  description: string;
  icon: React.ElementType;
}

interface EnhancedProgressIndicatorProps {
  steps: ProgressStep[];
  currentStep: number;
  completedSteps: Record<string, boolean>;
  onStepClick: (stepIndex: number) => void;
  className?: string;
}

export function EnhancedProgressIndicator({
  steps,
  currentStep,
  completedSteps,
  onStepClick,
  className
}: EnhancedProgressIndicatorProps) {
  const totalSteps = steps.length;
  const completedCount = Object.values(completedSteps).filter(Boolean).length;
  const progressPercentage = (completedCount / totalSteps) * 100;

  return (
    <div className={cn("w-full space-y-4", className)}>
      {/* Progress Bar */}
      <div className="space-y-2">
        <div className="flex justify-between items-center text-sm">
          <span className="font-medium text-gray-700 dark:text-gray-300">
            Progress: {completedCount} of {totalSteps} completed
          </span>
          <span className="text-gray-500 dark:text-gray-400">
            {Math.round(progressPercentage)}%
          </span>
        </div>
        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
          <div 
            className="bg-blue-600 h-2 rounded-full transition-all duration-500 ease-out"
            style={{ width: `${progressPercentage}%` }}
          />
        </div>
      </div>

      {/* Step Indicators */}
      <div className="flex flex-col sm:flex-row justify-between gap-2 sm:gap-1">
        {steps.map((step, index) => {
          const isCompleted = completedSteps[step.key];
          const isCurrent = index === currentStep;
          const isClickable = index <= currentStep || isCompleted;
          const StepIcon = step.icon;

          return (
            <button
              key={step.key}
              onClick={() => isClickable && onStepClick(index)}
              disabled={!isClickable}
              className={cn(
                "flex flex-col items-center p-3 rounded-lg transition-all duration-200",
                "min-w-0 flex-1 text-center",
                isClickable 
                  ? "cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800" 
                  : "cursor-not-allowed opacity-60",
                isCurrent && "bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800",
                isCompleted && !isCurrent && "bg-green-50 dark:bg-green-900/20"
              )}
            >
              {/* Step Icon/Number */}
              <div className={cn(
                "w-8 h-8 rounded-full flex items-center justify-center mb-2 transition-colors",
                isCompleted 
                  ? "bg-green-500 text-white" 
                  : isCurrent 
                    ? "bg-blue-500 text-white"
                    : "bg-gray-300 dark:bg-gray-600 text-gray-600 dark:text-gray-300"
              )}>
                {isCompleted ? (
                  <Check className="w-4 h-4" />
                ) : isCurrent ? (
                  <Clock className="w-4 h-4" />
                ) : (
                  <Circle className="w-4 h-4" />
                )}
              </div>

              {/* Step Content */}
              <div className="space-y-1">
                <h3 className={cn(
                  "text-sm font-medium truncate",
                  isCurrent 
                    ? "text-blue-700 dark:text-blue-300" 
                    : isCompleted 
                      ? "text-green-700 dark:text-green-300"
                      : "text-gray-600 dark:text-gray-400"
                )}>
                  {step.title}
                </h3>
                <p className={cn(
                  "text-xs leading-tight line-clamp-2",
                  isCurrent 
                    ? "text-blue-600 dark:text-blue-400" 
                    : isCompleted 
                      ? "text-green-600 dark:text-green-400"
                      : "text-gray-500 dark:text-gray-500"
                )}>
                  {step.description}
                </p>
              </div>

              {/* Step Number Badge */}
              <div className={cn(
                "mt-2 w-6 h-6 rounded-full text-xs font-bold flex items-center justify-center",
                isCurrent 
                  ? "bg-blue-100 dark:bg-blue-800 text-blue-700 dark:text-blue-300"
                  : isCompleted 
                    ? "bg-green-100 dark:bg-green-800 text-green-700 dark:text-green-300"
                    : "bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400"
              )}>
                {index + 1}
              </div>
            </button>
          );
        })}
      </div>

      {/* Current Step Details */}
      {steps[currentStep] && (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <div className="flex-shrink-0">
              {steps[currentStep] && React.createElement(steps[currentStep].icon, { className: "w-5 h-5 text-blue-600 dark:text-blue-400" })}
            </div>
            <div>
              <h4 className="font-medium text-blue-900 dark:text-blue-100 mb-1">
                Current Step: {steps[currentStep].title}
              </h4>
              <p className="text-sm text-blue-700 dark:text-blue-300">
                {steps[currentStep].description}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}