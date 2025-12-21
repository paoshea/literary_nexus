import { useState, useEffect, useCallback } from 'react';
import { useToast } from '@/hooks/use-toast';

export interface GamificationAction {
  type: 'quote_added' | 'achievement_unlocked' | 'level_up' | 'milestone_reached';
  data: any;
  timestamp: number;
  userId: string;
}

export interface MobileGamificationState {
  isOffline: boolean;
  pendingActions: GamificationAction[];
  hapticEnabled: boolean;
  reducedMotion: boolean;
  touchTargetSize: number;
}

export const useMobileGamification = () => {
  const [state, setState] = useState<MobileGamificationState>(() => ({
    isOffline: typeof navigator !== 'undefined' ? !navigator.onLine : false,
    pendingActions: [],
    hapticEnabled: true,
    reducedMotion: false,
    touchTargetSize: 44 // WCAG 2.1 AA minimum
  }));
  const { toast } = useToast();

  // Initialize mobile preferences
  useEffect(() => {
    const hapticEnabled = localStorage.getItem('gamification-haptic') !== 'false';
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    
    setState(prev => ({
      ...prev,
      hapticEnabled,
      reducedMotion
    }));
  }, []);

  // Network status monitoring
  useEffect(() => {
    const handleOnline = () => {
      setState(prev => ({ ...prev, isOffline: false }));
      syncPendingActions();
    };

    const handleOffline = () => {
      setState(prev => ({ ...prev, isOffline: true }));
      toast({
        title: "You're offline",
        description: "Your progress will sync when you're back online.",
        duration: 3000,
      });
    };

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Initial check
    setState(prev => ({ ...prev, isOffline: !navigator.onLine }));

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [toast]);

  const triggerHaptic = useCallback((type: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') => {
    if (!state.hapticEnabled || !('vibrate' in navigator)) return;

    const patterns = {
      light: [10],
      medium: [50],
      heavy: [100],
      success: [50, 30, 50],
      warning: [100, 50, 100],
      error: [200, 50, 200, 50, 200]
    };

    try {
      navigator.vibrate(patterns[type]);
    } catch (error) {
      console.warn('Haptic feedback not supported:', error);
    }
  }, [state.hapticEnabled]);

  const addQuickAction = useCallback(async (action: Omit<GamificationAction, 'timestamp'>) => {
    const fullAction: GamificationAction = {
      ...action,
      timestamp: Date.now()
    };

    if (state.isOffline) {
      setState(prev => ({
        ...prev,
        pendingActions: [...prev.pendingActions, fullAction]
      }));
      triggerHaptic('light');
      
      toast({
        title: "Action saved offline",
        description: "Will sync when connection returns.",
        duration: 2000,
      });
    } else {
      try {
        await processActionOnline(fullAction);
        triggerHaptic('success');
      } catch (error) {
        // Store for later sync if online processing fails
        setState(prev => ({
          ...prev,
          pendingActions: [...prev.pendingActions, fullAction]
        }));
        triggerHaptic('warning');
      }
    }
  }, [state.isOffline, triggerHaptic, toast]);

  const processActionOnline = async (action: GamificationAction) => {
    const response = await fetch('/api/gamification/action', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(action),
    });

    if (!response.ok) {
      throw new Error(`Failed to process action: ${response.statusText}`);
    }

    return response.json();
  };

  const syncPendingActions = useCallback(async () => {
    if (state.pendingActions.length === 0) return;

    try {
      const response = await fetch('/api/gamification/sync', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ actions: state.pendingActions }),
      });

      if (response.ok) {
        setState(prev => ({ ...prev, pendingActions: [] }));
        triggerHaptic('success');
        
        toast({
          title: "Synced successfully",
          description: `${state.pendingActions.length} actions synced.`,
          duration: 2000,
        });
      }
    } catch (error) {
      console.error('Failed to sync pending actions:', error);
      triggerHaptic('error');
    }
  }, [state.pendingActions, triggerHaptic, toast]);

  const toggleHaptic = useCallback(() => {
    const newValue = !state.hapticEnabled;
    setState(prev => ({ ...prev, hapticEnabled: newValue }));
    localStorage.setItem('gamification-haptic', newValue.toString());
    
    if (newValue) {
      triggerHaptic('medium');
    }
  }, [state.hapticEnabled, triggerHaptic]);

  const quickQuoteAdd = useCallback(async (text: string, reflection?: string) => {
    await addQuickAction({
      type: 'quote_added',
      data: { text, reflection, source: 'mobile_quick_action' },
      userId: 'current' // Will be replaced with actual user ID in backend
    });
  }, [addQuickAction]);

  return {
    ...state,
    triggerHaptic,
    addQuickAction,
    syncPendingActions,
    toggleHaptic,
    quickQuoteAdd,
    hasPendingActions: state.pendingActions.length > 0
  };
};