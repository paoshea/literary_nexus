import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Smartphone, Wifi, WifiOff, Zap, Trophy, Target, Star } from 'lucide-react';
import { MobileQuickActions } from '@/components/mobile/MobileQuickActions';
import { MobileProgressWidget } from '@/components/mobile/MobileProgressWidget';
import { useMobileGamification } from '@/hooks/useMobileGamification';
import { useToast } from '@/hooks/use-toast';
import { cn } from '@/lib/utils';
import { MobileCelebrationModal, CelebrationData } from '@/components/mobile/MobileCelebrationModal';

export default function MobileGamificationDemo() {
  const [celebrationData, setCelebrationData] = useState<CelebrationData | null>(null);
  const [showCelebration, setShowCelebration] = useState(false);
  const [progressData, setProgressData] = useState({
    currentStreak: 5,
    longestStreak: 12,
    level: 3,
    levelProgress: 65,
    totalPoints: 1250,
    achievements: 8,
    todayQuotes: 2,
    weeklyGoal: 7
  });
  
  const { 
    triggerHaptic, 
    isOffline, 
    hasPendingActions, 
    toggleHaptic, 
    hapticEnabled,
    touchTargetSize 
  } = useMobileGamification();
  const { toast } = useToast();

  const simulateOffline = () => {
    // Simulate offline mode for demo
    window.dispatchEvent(new Event('offline'));
    toast({
      title: "Demo: Offline mode activated",
      description: "Actions will be queued for sync",
      duration: 3000,
    });
  };

  const simulateOnline = () => {
    // Simulate online mode for demo
    window.dispatchEvent(new Event('online'));
    toast({
      title: "Demo: Back online",
      description: "Syncing pending actions...",
      duration: 3000,
    });
  };

  const triggerTestCelebration = (type: 'achievement' | 'level_up' | 'milestone' | 'streak') => {
    const celebrations = {
      achievement: {
        type: 'achievement' as const,  // Changed from generic string
        title: 'First Steps Unlocked!',
        description: 'You\'ve successfully added your first quote using the mobile interface.',
        points: 50,
        tier: 'bronze' as const,  // Changed from generic string
        iconName: 'trophy'
      },
      level_up: {
        type: 'level_up' as const,
        title: 'Level Up!',
        description: 'Congratulations! You\'ve reached Level 4 and unlocked new features.',
        level: 4,
        points: 100,
        tier: 'silver' as const
      },
      milestone: {
        type: 'milestone' as const,
        title: 'Quote Master!',
        description: 'Amazing! You\'ve reached 25 total quotes.',
        points: 75,
        tier: 'gold' as const
      },
      streak: {
        type: 'streak' as const,
        title: 'Week Warrior!',
        description: 'Incredible consistency! You\'ve maintained a 7-day quote streak.',
        streak: 7,
        points: 150,
        tier: 'platinum' as const
      }
    };

  setCelebrationData(celebrations[type]); // Now TypeScript knows this is safe!
    setShowCelebration(true);
  };

  const testHapticFeedback = (type: string) => {
    triggerHaptic(type as any);
    toast({
      title: `Haptic feedback: ${type}`,
      description: hapticEnabled ? "Vibration triggered (if supported)" : "Haptic feedback disabled",
      duration: 2000,
    });
  };

  const testMobileAction = async () => {
    // Simulate mobile quick action
    try {
      triggerHaptic('medium');
      setProgressData(prev => ({
        ...prev,
        todayQuotes: prev.todayQuotes + 1,
        totalPoints: prev.totalPoints + 10,
        currentStreak: prev.currentStreak + (Math.random() > 0.7 ? 1 : 0)
      }));
      
      toast({
        title: "Quote added successfully!",
        description: "+10 points earned",
        duration: 3000,
      });

      // Trigger achievement if milestone reached
      if ((progressData.todayQuotes + 1) === progressData.weeklyGoal) {
        setTimeout(() => triggerTestCelebration('milestone'), 1000);
      }
    } catch (error) {
      console.error('Error testing mobile action:', error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-3">
              <Smartphone className="h-6 w-6 text-blue-600" />
              Phase 7: Mobile Gamification Experience
            </CardTitle>
            <p className="text-gray-600 dark:text-gray-400">
              Complete mobile-first gamification system with haptic feedback, offline sync, 
              and touch-optimized interactions.
            </p>
          </CardHeader>
        </Card>

        <Tabs defaultValue="features" className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="features">Features</TabsTrigger>
            <TabsTrigger value="components">Components</TabsTrigger>
            <TabsTrigger value="interactions">Touch</TabsTrigger>
            <TabsTrigger value="testing">Testing</TabsTrigger>
          </TabsList>

          <TabsContent value="features" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Mobile Features */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Zap className="h-5 w-5 text-yellow-500" />
                    Mobile-First Features
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Quick Actions</span>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Haptic Feedback</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={toggleHaptic}
                      >
                        {hapticEnabled ? 'Enabled' : 'Disabled'}
                      </Button>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Offline Sync</span>
                      <div className="flex items-center gap-2">
                        {isOffline ? (
                          <WifiOff className="h-4 w-4 text-orange-500" />
                        ) : (
                          <Wifi className="h-4 w-4 text-green-500" />
                        )}
                        <span className="text-sm">
                          {isOffline ? 'Offline' : 'Online'}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Touch Target Size</span>
                      <Badge variant="outline">{touchTargetSize}px</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Progress Widget */}
              <div className="space-y-4">
                <h3 className="font-semibold">Mobile Progress Widget</h3>
                <MobileProgressWidget data={progressData} />
                <MobileProgressWidget data={progressData} compact />
              </div>
            </div>
          </TabsContent>

          <TabsContent value="components" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Component Status */}
              <Card>
                <CardHeader>
                  <CardTitle>Mobile Components Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>MobileQuickActions</span>
                      <Badge className="bg-green-100 text-green-800">Implemented</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>MobileCelebrationModal</span>
                      <Badge className="bg-green-100 text-green-800">Implemented</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>MobileProgressWidget</span>
                      <Badge className="bg-green-100 text-green-800">Implemented</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>useMobileGamification</span>
                      <Badge className="bg-green-100 text-green-800">Implemented</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* API Endpoints */}
              <Card>
                <CardHeader>
                  <CardTitle>API Endpoints</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>/api/gamification/action</span>
                      <Badge className="bg-blue-100 text-blue-800">POST</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>/api/gamification/sync</span>
                      <Badge className="bg-blue-100 text-blue-800">POST</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>/api/gamification/mobile-progress</span>
                      <Badge className="bg-green-100 text-green-800">GET</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="interactions" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Haptic Testing */}
              <Card>
                <CardHeader>
                  <CardTitle>Haptic Feedback Testing</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      variant="outline"
                      onClick={() => testHapticFeedback('light')}
                      style={{ minHeight: touchTargetSize }}
                    >
                      Light
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => testHapticFeedback('medium')}
                      style={{ minHeight: touchTargetSize }}
                    >
                      Medium
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => testHapticFeedback('heavy')}
                      style={{ minHeight: touchTargetSize }}
                    >
                      Heavy
                    </Button>
                    <Button
                      variant="outline"
                      onClick={() => testHapticFeedback('success')}
                      style={{ minHeight: touchTargetSize }}
                    >
                      Success
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Celebration Testing */}
              <Card>
                <CardHeader>
                  <CardTitle>Celebration Testing</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-3">
                    <Button
                      onClick={() => triggerTestCelebration('achievement')}
                      style={{ minHeight: touchTargetSize }}
                      className="flex items-center gap-2"
                    >
                      <Trophy className="h-4 w-4" />
                      Achievement
                    </Button>
                    <Button
                      onClick={() => triggerTestCelebration('level_up')}
                      style={{ minHeight: touchTargetSize }}
                      className="flex items-center gap-2"
                    >
                      <Star className="h-4 w-4" />
                      Level Up
                    </Button>
                    <Button
                      onClick={() => triggerTestCelebration('milestone')}
                      style={{ minHeight: touchTargetSize }}
                      className="flex items-center gap-2"
                    >
                      <Target className="h-4 w-4" />
                      Milestone
                    </Button>
                    <Button
                      onClick={() => triggerTestCelebration('streak')}
                      style={{ minHeight: touchTargetSize }}
                      className="flex items-center gap-2"
                    >
                      🔥 Streak
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="testing" className="space-y-6">
            <div className="grid md:grid-cols-2 gap-6">
              {/* Network Testing */}
              <Card>
                <CardHeader>
                  <CardTitle>Network & Sync Testing</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <Button
                      onClick={simulateOffline}
                      variant="outline"
                      className="w-full"
                      style={{ minHeight: touchTargetSize }}
                    >
                      <WifiOff className="h-4 w-4 mr-2" />
                      Simulate Offline
                    </Button>
                    <Button
                      onClick={simulateOnline}
                      variant="outline"
                      className="w-full"
                      style={{ minHeight: touchTargetSize }}
                    >
                      <Wifi className="h-4 w-4 mr-2" />
                      Simulate Online
                    </Button>
                    <Button
                      onClick={testMobileAction}
                      className="w-full bg-blue-600 hover:bg-blue-700"
                      style={{ minHeight: touchTargetSize }}
                    >
                      <Zap className="h-4 w-4 mr-2" />
                      Test Mobile Action
                    </Button>
                  </div>
                  {hasPendingActions && (
                    <div className="p-3 bg-orange-50 dark:bg-orange-950 rounded-lg">
                      <p className="text-sm text-orange-800 dark:text-orange-200">
                        Pending actions ready for sync
                      </p>
                    </div>
                  )}
                </CardContent>
              </Card>

              {/* Progress Summary */}
              <Card>
                <CardHeader>
                  <CardTitle>Implementation Status</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span>Mobile Hook (useMobileGamification)</span>
                      <Badge className="bg-green-100 text-green-800">✓ Complete</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Quick Actions Component</span>
                      <Badge className="bg-green-100 text-green-800">✓ Complete</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Celebration Modal</span>
                      <Badge className="bg-green-100 text-green-800">✓ Complete</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Progress Widget</span>
                      <Badge className="bg-green-100 text-green-800">✓ Complete</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>API Endpoints</span>
                      <Badge className="bg-green-100 text-green-800">✓ Complete</Badge>
                    </div>
                    <div className="flex items-center justify-between">
                      <span>Offline Sync</span>
                      <Badge className="bg-green-100 text-green-800">✓ Complete</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>

        {/* Mobile Quick Actions (Always Visible) */}
        <MobileQuickActions />

        {/* Mobile Celebration Modal */}
        <MobileCelebrationModal
          isVisible={showCelebration}
          celebration={celebrationData}
          onClose={() => setShowCelebration(false)}
          onShare={() => {
            toast({
              title: "Shared!",
              description: "Achievement shared to social media",
              duration: 3000,
            });
            setShowCelebration(false);
          }}
        />
      </div>
    </div>
  );
}