import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { SparkleEffect } from "@/components/sparkle-effect";
import { ConfettiBurst, useConfettiOnMilestone } from "@/components/confetti-burst";
import { WritingStreakRewards } from "@/components/writing-streak-rewards";
import { useFoundingMemberCelebration } from "@/components/founding-member-celebration";
import { Sparkles, Gift, Trophy, Zap, Star, Crown } from "lucide-react";

export default function EffectsShowcase() {
  const [sparkleActive, setSparkleActive] = useState(false);
  const [confettiActive, setConfettiActive] = useState(false);
  const [sparkleOrigin, setSparkleOrigin] = useState({ x: 50, y: 50 });
  const { triggerConfetti } = useConfettiOnMilestone();
  const { triggerCelebration, CelebrationComponent } = useFoundingMemberCelebration();

  const handleSparkleDemo = (event: React.MouseEvent) => {
    const rect = (event.target as HTMLElement).getBoundingClientRect();
    const container = (event.target as HTMLElement).closest('.relative')?.getBoundingClientRect();
    
    if (container) {
      setSparkleOrigin({
        x: ((rect.left + rect.width / 2 - container.left) / container.width) * 100,
        y: ((rect.top + rect.height / 2 - container.top) / container.height) * 100
      });
    }
    
    setSparkleActive(true);
    setTimeout(() => setSparkleActive(false), 2000);
  };

  const handleConfettiDemo = () => {
    setConfettiActive(true);
    triggerConfetti();
    setTimeout(() => setConfettiActive(false), 3000);
  };

  const handleMilestoneAchievement = () => {
    // Simulate milestone achievement with both effects
    setSparkleActive(true);
    setConfettiActive(true);
    triggerConfetti();
    
    setTimeout(() => {
      setSparkleActive(false);
      setConfettiActive(false);
    }, 3000);
  };

  const handleFoundingMemberDemo = () => {
    triggerCelebration();
  };

  return (
    <div className="relative min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-purple-900 p-4 md:p-6">
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
            Interactive Effects Showcase
          </h1>
          <p className="text-gray-600 dark:text-gray-300 text-lg">
            Experience the visual feedback system for writing achievements
          </p>
        </div>

        {/* Effect Demos */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Sparkle Effects */}
          <Card className="border-2 border-blue-200 dark:border-blue-800 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                Sparkle Effects
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 dark:text-gray-300">
                Interactive sparkle animations that respond to user actions
              </p>
              
              <div className="grid grid-cols-2 gap-3">
                <Button 
                  onClick={handleSparkleDemo}
                  variant="outline"
                  className="hover:bg-blue-50 dark:hover:bg-blue-900"
                >
                  <Zap className="w-4 h-4 mr-2" />
                  Blue Sparkles
                </Button>
                
                <Button 
                  onClick={(e) => {
                    handleSparkleDemo(e);
                    setSparkleOrigin({ x: 75, y: 25 });
                  }}
                  variant="outline"
                  className="hover:bg-purple-50 dark:hover:bg-purple-900"
                >
                  <Star className="w-4 h-4 mr-2" />
                  Purple Magic
                </Button>
              </div>
              
              <Badge variant="secondary" className="w-full justify-center">
                Click buttons to see sparkle animations
              </Badge>
            </CardContent>
          </Card>

          {/* Confetti Celebrations */}
          <Card className="border-2 border-purple-200 dark:border-purple-800 hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5 text-purple-500" />
                Confetti Celebrations
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <p className="text-gray-600 dark:text-gray-300">
                Celebration animations for milestone achievements
              </p>
              
              <div className="space-y-3">
                <Button 
                  onClick={handleConfettiDemo}
                  className="w-full bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600"
                >
                  <Trophy className="w-4 h-4 mr-2" />
                  Trigger Celebration
                </Button>
                
                <Button 
                  onClick={handleMilestoneAchievement}
                  variant="outline"
                  className="w-full border-purple-300 text-purple-700 hover:bg-purple-50 dark:border-purple-600 dark:text-purple-300 dark:hover:bg-purple-900"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Milestone Achievement
                </Button>
                
                <Button 
                  onClick={handleFoundingMemberDemo}
                  className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                >
                  <Crown className="w-4 h-4 mr-2" />
                  Founding Member Celebration
                </Button>
              </div>
              
              <Badge variant="secondary" className="w-full justify-center">
                Experience writing milestone celebrations
              </Badge>
            </CardContent>
          </Card>
        </div>

        {/* Writing Streak Rewards */}
        <Card className="border-2 border-green-200 dark:border-green-800">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Trophy className="w-5 h-5 text-green-500" />
              Writing Streak & Rewards System
            </CardTitle>
          </CardHeader>
          <CardContent>
            <WritingStreakRewards />
          </CardContent>
        </Card>

        {/* Integration Demo */}
        <Card className="border-2 border-gradient-to-r from-blue-200 to-purple-200 dark:from-blue-800 dark:to-purple-800">
          <CardHeader>
            <CardTitle className="text-center">
              Complete Experience Demo
            </CardTitle>
          </CardHeader>
          <CardContent className="text-center space-y-4">
            <p className="text-gray-600 dark:text-gray-300">
              This showcase demonstrates the visual feedback system integrated throughout the platform.
              Sparkle effects provide immediate feedback for user actions, while confetti celebrations
              mark significant achievements in your writing journey.
            </p>
            
            <div className="flex flex-wrap justify-center gap-2">
              <Badge variant="outline">AI Chat Integration</Badge>
              <Badge variant="outline">Writing Milestones</Badge>
              <Badge variant="outline">Achievement Tracking</Badge>
              <Badge variant="outline">Visual Feedback</Badge>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Visual Effects Components */}
      <SparkleEffect 
        isActive={sparkleActive}
        intensity="high"
        color="#3b82f6"
        duration={2000}
      >
        <div />
      </SparkleEffect>
      
      <ConfettiBurst 
        isActive={confettiActive}
        duration={3000}
        particleCount={60}
        colors={['#3b82f6', '#8b5cf6', '#06b6d4', '#10b981', '#f59e0b', '#ef4444']}
        origin={{ x: 50, y: 20 }}
      />
      
      {/* Founding Member Celebration Component */}
      <CelebrationComponent />
    </div>
  );
}