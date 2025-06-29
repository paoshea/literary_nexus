import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { AchievementUnlockCelebration } from '@/components/gamification/AchievementUnlockCelebration';
import { LevelUpCelebration } from '@/components/gamification/LevelUpCelebration';
import { MilestoneCelebration } from '@/components/gamification/MilestoneCelebration';
import { NotificationCenter } from '@/components/gamification/NotificationCenter';
import { Trophy, Star, Target, Zap, BookOpen, Users, Award } from 'lucide-react';

export function GamificationTest() {
  const [activecelebration, setActivecelebration] = useState<string | null>(null);
  const [celebrationData, setCelebrationData] = useState<any>(null);

  // Test achievement data
  const testAchievement = {
    id: 'first_chapter',
    name: 'Chapter Master',
    description: 'Complete your first chapter',
    tier: 'bronze' as const,
    category: 'writing' as const,
    points: 50,
    icon: 'BookOpen' as const,
    rarity: 'common' as const,
    unlockedAt: new Date(),
    shareText: 'I just unlocked the Chapter Master achievement on BookBridge!'
  };

  // Test level up data
  const testLevelUp = {
    previousLevel: 1,
    newLevel: 2,
    levelName: 'Rising Writer',
    pointsRequired: 100,
    totalPoints: 150,
    newFeatures: ['Enhanced Analytics', 'Priority Support', 'Custom Themes'],
    nextLevelPreview: {
      level: 3,
      name: 'Skilled Author',
      pointsNeeded: 100
    },
    celebration: {
      type: 'level_up' as const,
      tier: 'silver' as const,
      duration: 5000
    }
  };

  // Test milestone data
  const testMilestone = {
    id: 'words_1000',
    type: 'writing' as const,
    category: 'word_count',
    title: '1,000 Words Written',
    description: 'You\'ve written your first thousand words!',
    value: 1000,
    unit: 'words',
    previousValue: 750,
    nextMilestone: {
      value: 5000,
      title: '5,000 Word Milestone'
    }
  };

  const triggerCelebration = (type: string) => {
    switch (type) {
      case 'achievement':
        setCelebrationData(testAchievement);
        setActivecelebration('achievement');
        break;
      case 'level_up':
        setCelebrationData(testLevelUp);
        setActivecelebration('level_up');
        break;
      case 'milestone':
        setCelebrationData(testMilestone);
        setActivecelebration('milestone');
        break;
    }
  };

  const closeCelebration = () => {
    setActivecelebration(null);
    setCelebrationData(null);
  };

  const handleShare = () => {
    console.log('Sharing celebration...');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 p-4">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-4">
            Phase 6: Enhanced Celebrations & Notifications
          </h1>
          <p className="text-blue-200 text-lg">
            Test comprehensive gamification celebration system and notification center
          </p>
        </div>

        <Tabs defaultValue="celebrations" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2 bg-white/10 backdrop-blur-sm">
            <TabsTrigger value="celebrations" className="text-white data-[state=active]:bg-blue-500">
              Celebrations
            </TabsTrigger>
            <TabsTrigger value="notifications" className="text-white data-[state=active]:bg-blue-500">
              Notifications
            </TabsTrigger>
          </TabsList>

          <TabsContent value="celebrations" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader className="text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-orange-500/20 flex items-center justify-center mb-4">
                    <Trophy className="w-6 h-6 text-orange-400" />
                  </div>
                  <CardTitle className="text-white">Achievement Unlock</CardTitle>
                  <CardDescription className="text-blue-200">
                    Celebrate earning achievements with tier-specific animations
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Achievement:</span>
                      <span className="text-white">{testAchievement.name}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Tier:</span>
                      <Badge variant="secondary" className="bg-orange-500/20 text-orange-300">
                        {testAchievement.tier}
                      </Badge>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Points:</span>
                      <span className="text-white">{testAchievement.points}</span>
                    </div>
                  </div>
                  <Button 
                    onClick={() => triggerCelebration('achievement')}
                    className="w-full bg-orange-500 hover:bg-orange-600"
                  >
                    <Trophy className="w-4 h-4 mr-2" />
                    Test Achievement
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader className="text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-yellow-500/20 flex items-center justify-center mb-4">
                    <Star className="w-6 h-6 text-yellow-400" />
                  </div>
                  <CardTitle className="text-white">Level Up</CardTitle>
                  <CardDescription className="text-blue-200">
                    Celebrate advancing to new levels with feature unlocks
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">New Level:</span>
                      <span className="text-white">{testLevelUp.newLevel}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Level Name:</span>
                      <span className="text-white">{testLevelUp.levelName}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Features:</span>
                      <span className="text-white">{testLevelUp.newFeatures.length}</span>
                    </div>
                  </div>
                  <Button 
                    onClick={() => triggerCelebration('level_up')}
                    className="w-full bg-yellow-500 hover:bg-yellow-600"
                  >
                    <Star className="w-4 h-4 mr-2" />
                    Test Level Up
                  </Button>
                </CardContent>
              </Card>

              <Card className="bg-white/10 backdrop-blur-sm border-white/20">
                <CardHeader className="text-center">
                  <div className="mx-auto w-12 h-12 rounded-full bg-purple-500/20 flex items-center justify-center mb-4">
                    <Target className="w-6 h-6 text-purple-400" />
                  </div>
                  <CardTitle className="text-white">Milestone</CardTitle>
                  <CardDescription className="text-blue-200">
                    Celebrate reaching important progress milestones
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3 mb-4">
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Milestone:</span>
                      <span className="text-white">{testMilestone.title}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Value:</span>
                      <span className="text-white">{testMilestone.value} {testMilestone.unit}</span>
                    </div>
                    <div className="flex justify-between text-sm">
                      <span className="text-blue-200">Category:</span>
                      <Badge variant="secondary" className="bg-purple-500/20 text-purple-300">
                        {testMilestone.category}
                      </Badge>
                    </div>
                  </div>
                  <Button 
                    onClick={() => triggerCelebration('milestone')}
                    className="w-full bg-purple-500 hover:bg-purple-600"
                  >
                    <Target className="w-4 h-4 mr-2" />
                    Test Milestone
                  </Button>
                </CardContent>
              </Card>
            </div>

            <Card className="bg-white/10 backdrop-blur-sm border-white/20">
              <CardHeader>
                <CardTitle className="text-white flex items-center">
                  <Zap className="w-5 h-5 mr-2 text-blue-400" />
                  Celebration Features
                </CardTitle>
                <CardDescription className="text-blue-200">
                  Comprehensive celebration system capabilities
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="text-center">
                    <div className="w-10 h-10 rounded-full bg-green-500/20 flex items-center justify-center mx-auto mb-2">
                      <BookOpen className="w-5 h-5 text-green-400" />
                    </div>
                    <p className="text-white text-sm font-medium">Tier-Specific</p>
                    <p className="text-blue-200 text-xs">Bronze to Diamond</p>
                  </div>
                  <div className="text-center">
                    <div className="w-10 h-10 rounded-full bg-blue-500/20 flex items-center justify-center mx-auto mb-2">
                      <Zap className="w-5 h-5 text-blue-400" />
                    </div>
                    <p className="text-white text-sm font-medium">Animations</p>
                    <p className="text-blue-200 text-xs">Confetti & Effects</p>
                  </div>
                  <div className="text-center">
                    <div className="w-10 h-10 rounded-full bg-purple-500/20 flex items-center justify-center mx-auto mb-2">
                      <Users className="w-5 h-5 text-purple-400" />
                    </div>
                    <p className="text-white text-sm font-medium">Social</p>
                    <p className="text-blue-200 text-xs">Shareable Cards</p>
                  </div>
                  <div className="text-center">
                    <div className="w-10 h-10 rounded-full bg-red-500/20 flex items-center justify-center mx-auto mb-2">
                      <Award className="w-5 h-5 text-red-400" />
                    </div>
                    <p className="text-white text-sm font-medium">Rewards</p>
                    <p className="text-blue-200 text-xs">Points & Unlocks</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications">
            <NotificationCenter />
          </TabsContent>
        </Tabs>

        {/* Celebration Components */}
        {activeC

elebration === 'achievement' && (
          <AchievementUnlockCelebration
            achievement={celebrationData}
            isVisible={true}
            onClose={closeCelebration}
            onShare={handleShare}
          />
        )}

        {activeC

elebration === 'level_up' && (
          <LevelUpCelebration
            levelInfo={celebrationData}
            isVisible={true}
            onClose={closeCelebration}
            onShare={handleShare}
          />
        )}

        {activeC

elebration === 'milestone' && (
          <MilestoneCelebration
            milestone={celebrationData}
            isVisible={true}
            onClose={closeCelebration}
            onShare={handleShare}
          />
        )}
      </div>
    </div>
  );
}