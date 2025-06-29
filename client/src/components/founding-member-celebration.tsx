import { useEffect, useState } from "react";
import { ConfettiBurst } from "@/components/confetti-burst";
import { SparkleEffect } from "@/components/sparkle-effect";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Crown, Star, Sparkles } from "lucide-react";

interface FoundingMemberCelebrationProps {
  onCelebrationComplete?: () => void;
}

export function FoundingMemberCelebration({ onCelebrationComplete }: FoundingMemberCelebrationProps) {
  const { user, isAuthenticated } = useAuth();
  const [showCelebration, setShowCelebration] = useState(false);
  const [showWelcome, setShowWelcome] = useState(false);
  const [hasTriggered, setHasTriggered] = useState(false);

  useEffect(() => {
    // Check if user is a founding member and just authenticated
    if (isAuthenticated && user && !hasTriggered) {
      // Only show celebration on dashboard/home pages, not on all pages
      const currentPath = window.location.pathname;
      const isDashboardPage = currentPath === '/' || currentPath === '/home' || currentPath === '/writer-dashboard';
      
      if (!isDashboardPage) {
        console.log('Skipping founding member celebration - not on dashboard page');
        return;
      }
      
      // Prevent celebration in external browsers to avoid infinite loops
      const isExternalBrowser = !window.location.hostname.includes('replit.app') && 
                               !window.location.hostname.includes('replit.dev') &&
                               !window.location.hostname.includes('replit.io');
      
      if (isExternalBrowser) {
        console.log('Skipping founding member celebration in external browser to prevent infinite loops');
        return;
      }

      const isFoundingMember = user.lifetimeMembership || user.isFoundingAuthor || user.isFoundingReader || user.subscriptionTier === 'founding_member';
      
      console.log('🎉 Founding Member Check:', {
        isAuthenticated,
        userId: user.id,
        isFoundingMember,
        lifetimeMembership: user.lifetimeMembership,
        isFoundingAuthor: user.isFoundingAuthor,
        isFoundingReader: user.isFoundingReader,
        subscriptionTier: user.subscriptionTier,
        hasTriggered,
        isExternalBrowser
      });
      
      if (isFoundingMember) {
        // Check if celebration has been shown before for this user
        const celebrationKey = `founding-member-celebration-${user.id}`;
        const hasSeenCelebration = localStorage.getItem(celebrationKey);
        
        console.log('🎉 Celebration Check:', {
          celebrationKey,
          hasSeenCelebration,
          localStorage: typeof localStorage
        });
        
        // FOR TESTING: Temporarily always trigger for Platform Owner
        if (!hasSeenCelebration || user.platformRole === 'platform_owner') {
          console.log('🎉 Triggering celebration for first time visit or Platform Owner test');
          
          // Clear localStorage for testing
          if (user.platformRole === 'platform_owner') {
            localStorage.removeItem(celebrationKey);
            console.log('🎉 Cleared localStorage for Platform Owner testing');
          }
          
          // Proper delay to ensure page is fully loaded and authenticated
          setTimeout(() => {
            setShowCelebration(true);
            setShowWelcome(true);
            setHasTriggered(true);
            
            // Mark celebration as seen (but not for Platform Owner during testing)
            if (user.platformRole !== 'platform_owner') {
              localStorage.setItem(celebrationKey, 'true');
            }
            console.log('🎉 Celebration triggered - showing celebration components');
            
            // Hide celebration after 6 seconds for better timing
            setTimeout(() => {
              setShowCelebration(false);
              setTimeout(() => {
                setShowWelcome(false);
                onCelebrationComplete?.();
              }, 1500); // Longer fade-out transition
            }, 6000);
          }, 2000); // Increased delay for proper page load
        } else {
          console.log('🎉 Celebration already seen, skipping');
        }
      }
    }
  }, [isAuthenticated, user, hasTriggered, onCelebrationComplete]);

  // Add cleanup effect to prevent infinite loops
  useEffect(() => {
    return () => {
      // Clear any pending effects when component unmounts
      setShowCelebration(false);
      setShowWelcome(false);
    };
  }, []);

  if (!showCelebration && !showWelcome) return null;

  return (
    <>
      {/* Welcome Message */}
      {showWelcome && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center pointer-events-none">
          <div className="animate-fade-in-up">
            <Card className="border-2 border-gold bg-gradient-to-br from-amber-50 via-yellow-50 to-orange-50 dark:from-amber-900/20 dark:via-yellow-900/20 dark:to-orange-900/20 shadow-2xl">
              <CardContent className="p-6 text-center space-y-4">
                <div className="flex items-center justify-center gap-2 text-amber-600 dark:text-amber-400">
                  <Crown className="w-8 h-8" />
                  <Sparkles className="w-6 h-6" />
                  <Star className="w-6 h-6" />
                </div>
                
                <div>
                  <h2 className="text-2xl font-bold bg-gradient-to-r from-amber-600 via-yellow-600 to-orange-600 bg-clip-text text-transparent">
                    Welcome Back, Founding Member!
                  </h2>
                  <p className="text-amber-700 dark:text-amber-300 mt-2">
                    Thank you for being part of our foundation
                  </p>
                </div>
                
                <div className="flex justify-center">
                  <Badge 
                    variant="outline" 
                    className="border-amber-300 text-amber-700 bg-amber-100 dark:border-amber-600 dark:text-amber-300 dark:bg-amber-900/30"
                  >
                    <Crown className="w-3 h-3 mr-1" />
                    Founding Member #{user?.id?.slice(-4)}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      )}

      {/* Confetti and Sparkle Effects */}
      <ConfettiBurst 
        isActive={showCelebration}
        duration={5000}
        particleCount={80}
        colors={[
          '#FFD700', // Gold
          '#FFA500', // Orange
          '#FF6B35', // Red-Orange
          '#F7931E', // Amber
          '#FFED4E', // Yellow
          '#FFC107', // Gold variant
          '#FF8C00', // Dark Orange
          '#FFB347'  // Peach
        ]}
        origin={{ x: 50, y: 10 }}
      />
      
      <SparkleEffect 
        isActive={showCelebration}
        intensity="high"
        color="#FFD700"
        duration={5000}
      >
        <div />
      </SparkleEffect>

      {/* Additional sparkle bursts from different positions */}
      <SparkleEffect 
        isActive={showCelebration}
        intensity="medium"
        color="#FFA500"
        duration={3000}
      >
        <div />
      </SparkleEffect>
      
      <SparkleEffect 
        isActive={showCelebration}
        intensity="medium"
        color="#FF6B35"
        duration={3000}
      >
        <div />
      </SparkleEffect>
    </>
  );
}

// Hook for other components to trigger founding member celebration
export function useFoundingMemberCelebration() {
  const [celebrationActive, setCelebrationActive] = useState(false);
  
  const triggerCelebration = () => {
    setCelebrationActive(true);
    setTimeout(() => setCelebrationActive(false), 5000);
  };
  
  return {
    celebrationActive,
    triggerCelebration,
    CelebrationComponent: () => (
      <FoundingMemberCelebration 
        onCelebrationComplete={() => setCelebrationActive(false)}
      />
    )
  };
}