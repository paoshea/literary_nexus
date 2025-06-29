import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Plus, Quote, Zap, X } from 'lucide-react';
import { useMobileGamification } from '@/hooks/useMobileGamification';
import { cn } from '@/lib/utils';

interface MobileQuickActionsProps {
  className?: string;
}

export function MobileQuickActions({ className }: MobileQuickActionsProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [quoteText, setQuoteText] = useState('');
  const [reflection, setReflection] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const { 
    quickQuoteAdd, 
    triggerHaptic, 
    isOffline, 
    hasPendingActions,
    touchTargetSize,
    reducedMotion 
  } = useMobileGamification();

  const handleExpandFAB = () => {
    setIsExpanded(true);
    triggerHaptic('light');
  };

  const handleCollapse = () => {
    setIsExpanded(false);
    setQuoteText('');
    setReflection('');
    triggerHaptic('light');
  };

  const handleSubmit = async () => {
    if (!quoteText.trim()) return;
    
    setIsSubmitting(true);
    triggerHaptic('medium');
    
    try {
      await quickQuoteAdd(quoteText.trim(), reflection.trim() || undefined);
      setQuoteText('');
      setReflection('');
      setIsExpanded(false);
      triggerHaptic('success');
    } catch (error) {
      console.error('Failed to add quote:', error);
      triggerHaptic('error');
    } finally {
      setIsSubmitting(false);
    }
  };

  const fabSize = Math.max(touchTargetSize, 56); // Ensure proper touch target

  return (
    <div className={cn("fixed bottom-4 right-4 z-50", className)}>
      {/* Floating Action Button */}
      {!isExpanded && (
        <Button
          onClick={handleExpandFAB}
          size="lg"
          className={cn(
            "rounded-full shadow-lg bg-blue-600 hover:bg-blue-700 text-white",
            "transition-all duration-200",
            !reducedMotion && "hover:scale-105 active:scale-95",
            isOffline && "bg-gray-500 hover:bg-gray-600"
          )}
          style={{ 
            width: fabSize, 
            height: fabSize,
            minWidth: fabSize,
            minHeight: fabSize 
          }}
        >
          {hasPendingActions ? (
            <div className="relative">
              <Plus className="h-6 w-6" />
              <div className="absolute -top-1 -right-1 w-3 h-3 bg-orange-500 rounded-full border-2 border-white" />
            </div>
          ) : (
            <Plus className="h-6 w-6" />
          )}
        </Button>
      )}

      {/* Expanded Quick Quote Form */}
      {isExpanded && (
        <Card className={cn(
          "w-80 shadow-xl bg-white dark:bg-gray-800 border-blue-200 dark:border-blue-700",
          !reducedMotion && "animate-in slide-in-from-bottom-2 duration-200"
        )}>
          <CardContent className="p-4 space-y-4">
            {/* Header */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Quote className="h-5 w-5 text-blue-600" />
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">
                  Quick Quote
                </h3>
                {isOffline && (
                  <div className="px-2 py-1 bg-orange-100 dark:bg-orange-900 rounded text-xs text-orange-800 dark:text-orange-200">
                    Offline
                  </div>
                )}
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleCollapse}
                className="h-8 w-8 p-0"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            {/* Quote Input */}
            <div className="space-y-2">
              <Textarea
                placeholder="Add your inspirational quote..."
                value={quoteText}
                onChange={(e) => setQuoteText(e.target.value)}
                className="min-h-[80px] text-sm resize-none"
                maxLength={500}
              />
              <div className="text-xs text-gray-500 text-right">
                {quoteText.length}/500
              </div>
            </div>

            {/* Reflection Input */}
            <div className="space-y-2">
              <Textarea
                placeholder="Your reflection (optional)..."
                value={reflection}
                onChange={(e) => setReflection(e.target.value)}
                className="min-h-[60px] text-sm resize-none"
                maxLength={300}
              />
              <div className="text-xs text-gray-500 text-right">
                {reflection.length}/300
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2">
              <Button
                variant="outline"
                onClick={handleCollapse}
                className="flex-1"
                style={{ minHeight: touchTargetSize }}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSubmit}
                disabled={!quoteText.trim() || isSubmitting}
                className="flex-1 bg-blue-600 hover:bg-blue-700"
                style={{ minHeight: touchTargetSize }}
              >
                {isSubmitting ? (
                  <div className="flex items-center gap-2">
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    <span>Adding...</span>
                  </div>
                ) : (
                  <div className="flex items-center gap-2">
                    <Zap className="h-4 w-4" />
                    <span>Add Quote</span>
                  </div>
                )}
              </Button>
            </div>

            {/* Offline Notice */}
            {isOffline && (
              <div className="text-xs text-orange-600 dark:text-orange-400 bg-orange-50 dark:bg-orange-950 p-2 rounded">
                Your quote will be saved and synced when you're back online.
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}