import { useEffect, useState } from 'react';
import confetti from 'canvas-confetti';
import { getUserTier, TIER_COLORS, TIER_ICONS, TIER_MESSAGES } from '@/lib/subscription-utils';
import { useAuth } from '@/hooks/useAuth';
import type { AuthenticatedUser } from '@shared/schema';

interface TierCelebrationProps {
  trigger?: boolean;
}

export function TierCelebration({ trigger = false }: TierCelebrationProps) {
  const { user } = useAuth();
  const [isVisible, setIsVisible] = useState(false);

  console.log('🎉 TierCelebration render:', { trigger, hasUser: !!user, userId: user?.id });

  useEffect(() => {
    if (!trigger || !user) {
      console.log('🎉 Celebration skipped:', { trigger, hasUser: !!user });
      return;
    }

    // Prevent celebration in external browsers to avoid infinite loops
    const isExternalBrowser = !window.location.hostname.includes('replit.app') && 
                             !window.location.hostname.includes('replit.dev') &&
                             !window.location.hostname.includes('replit.io');
    
    if (isExternalBrowser) {
      console.log('Skipping tier celebration in external browser to prevent infinite loops');
      return;
    }

    const celebrationKey = `tier-celebration-${user.id}-${getUserTier(user)}`;
    const hasSeenCelebration = localStorage.getItem(celebrationKey);

    // FOR TESTING: Always trigger for Platform Owner
    if (!hasSeenCelebration || user.platformRole === 'platform_owner') {
      console.log('🎉 Showing tier celebration for', getUserTier(user));
      setIsVisible(true);
      localStorage.setItem(celebrationKey, 'true');
      
      // Trigger confetti effect
      const currentTier = getUserTier(user);
      const tierColors = TIER_COLORS[currentTier];
      
      // Create tier-specific confetti
      const launchConfetti = () => {
        const colors = [tierColors.primary, tierColors.accent, tierColors.light];
        
        confetti({
          particleCount: 75,
          spread: 60,
          origin: { y: 0.6 },
          colors: colors,
          shapes: ['circle', 'square'],
          scalar: 1.0,
          gravity: 0.9,
          ticks: 200
        });

        // Second burst after proper delay for better pacing
        setTimeout(() => {
          confetti({
            particleCount: 40,
            spread: 80,
            origin: { y: 0.7 },
            colors: colors,
            shapes: ['star'],
            scalar: 0.7,
            gravity: 1.1,
            ticks: 150
          });
        }, 1200);

        // Third burst for premium tiers - disabled in external browsers to prevent infinite loops
        const isExternalBrowser = !window.location.hostname.includes('replit.app') && 
                                 !window.location.hostname.includes('replit.dev') &&
                                 !window.location.hostname.includes('replit.io');
        
        if (['publisher', 'self_publisher', 'platform_owner'].includes(currentTier) && !isExternalBrowser) {
          setTimeout(() => {
            confetti({
              particleCount: 50,
              spread: 100,
              origin: { y: 0.5 },
              colors: colors,
              shapes: ['circle', 'square', 'star'],
              scalar: 1.2,
              gravity: 0.7,
              ticks: 250
            });
          }, 2400); // Spaced out timing for premium celebration
        }
      };

      launchConfetti();

      // Auto-hide after 4 seconds
      setTimeout(() => {
        setIsVisible(false);
      }, 4000);
    }
  }, [trigger, user]);

  // Add cleanup effect to prevent infinite loops
  useEffect(() => {
    return () => {
      // Clear any pending timeouts when component unmounts
      setIsVisible(false);
    };
  }, []);

  // Don't render anything for founding members - they have their own celebration
  const isFoundingMember = (user?.isFoundingAuthor || user?.isFoundingReader) && user?.lifetimeMembership;
  if (isFoundingMember) return null;

  if (!isVisible || !user) return null;

  const currentTier = getUserTier(user);
  const tierColors = TIER_COLORS[currentTier];
  const tierIcon = TIER_ICONS[currentTier];
  const tierMessage = TIER_MESSAGES[currentTier];

  // Safety check for tier data
  if (!tierColors || !tierIcon || !tierMessage) {
    console.error('Missing tier data for:', currentTier);
    return null;
  }

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 animate-fade-in-up">
      <div className={`bg-white dark:bg-gray-800 rounded-xl p-8 text-center max-w-md mx-4 shadow-2xl border-2 ${tierColors.borderClass}`}>
        <div className="text-6xl mb-4 animate-tier-bounce">
          {tierIcon}
        </div>
        <h2 className={`text-2xl font-bold ${tierColors.textClass} mb-2`}>
          Welcome Back!
        </h2>
        <div className={`${tierColors.bgClass} ${tierColors.textClass} px-4 py-2 rounded-full text-sm font-medium mb-4`}>
          {tierMessage.title}
        </div>
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
          {tierMessage.appreciation}
        </p>
        <p className={`${tierColors.textClass} text-xs font-medium mb-6`}>
          {tierMessage.subtitle}
        </p>
        <button
          onClick={() => setIsVisible(false)}
          className={`bg-gradient-to-r text-white px-6 py-2 rounded-lg transition-all ${
            currentTier === 'free' ? 'from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700' :
            currentTier === 'reader' ? 'from-blue-500 to-blue-600 hover:from-blue-600 hover:to-blue-700' :
            currentTier === 'author' ? 'from-emerald-500 to-emerald-600 hover:from-emerald-600 hover:to-emerald-700' :
            currentTier === 'self_publisher' ? 'from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700' :
            currentTier === 'publisher' ? 'from-violet-500 to-violet-600 hover:from-violet-600 hover:to-violet-700' :
            currentTier === 'platform_owner' ? 'from-red-500 to-red-600 hover:from-red-600 hover:to-red-700' :
            'from-gray-500 to-gray-600 hover:from-gray-600 hover:to-gray-700'
          }`}
        >
          Continue to Platform
        </button>
      </div>
    </div>
  );
}