import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Progress } from "@/components/ui/progress";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { useAuth } from "@/hooks/useAuth";
import { 
  Users, 
  UserPlus, 
  Crown, 
  Trophy, 
  Target, 
  Share2, 
  MessageSquare, 
  Clock, 
  Award,
  Heart,
  Handshake,
  Globe,
  ChevronRight,
  Star,
  Calendar,
  BookOpen,
  TrendingUp,
  Loader2
} from "lucide-react";

interface Friend {
  id: string;
  username: string;
  displayName: string;
  avatar?: string;
  level: number;
  achievements: number;
  mutualFriends: number;
  isOnline: boolean;
  lastActivity: string;
}

interface Challenge {
  id: string;
  title: string;
  description: string;
  type: "collaborative" | "competitive" | "charity";
  category: "writing" | "reading" | "community";
  progress: number;
  participants: number;
  timeRemaining: string;
  reward: string;
  userRank?: number;
  isParticipating: boolean;
}

interface Achievement {
  id: string;
  name: string;
  description: string;
  tier: "bronze" | "silver" | "gold" | "platinum";
  icon: string;
  points: number;
  unlockedAt: Date;
}

export default function SocialGamification() {
  const [activeTab, setActiveTab] = useState("friends");
  const [searchQuery, setSearchQuery] = useState("");
  const { user, isAuthenticated } = useAuth();

  const { data: readingCompanionsData, isLoading: companionsLoading } = useQuery({
    queryKey: ["/api/gamification/reading-companions"],
    enabled: isAuthenticated,
  });

  const { data: challengesData, isLoading: challengesLoading } = useQuery({
    queryKey: ["/api/achievements/challenges"],
    enabled: isAuthenticated,
  });

  const { data: recentAchievementsData, isLoading: achievementsLoading } = useQuery({
    queryKey: ["/api/achievements/recent"],
    enabled: isAuthenticated,
  });

  const { data: leaderboardData } = useQuery({
    queryKey: ["/api/achievements/leaderboard"],
  });

  const friends: Friend[] = ((readingCompanionsData as any)?.companions || []).map((c: any) => ({
    id: c.id?.toString() || "1",
    username: c.username || c.email?.split("@")[0] || "user",
    displayName: `${c.firstName || ""} ${c.lastName || ""}`.trim() || "BookBridge User",
    avatar: c.avatarUrl || "",
    level: c.level || 1,
    achievements: c.achievementCount || 0,
    mutualFriends: c.mutualFriends || 0,
    isOnline: c.isOnline || false,
    lastActivity: c.lastActive || "recently"
  }));

  const challenges: Challenge[] = ((challengesData as any)?.challenges || challengesData || []).map((ch: any) => ({
    id: ch.id?.toString() || "1",
    title: ch.title || ch.name || "Challenge",
    description: ch.description || "",
    type: ch.type || "collaborative" as const,
    category: ch.category || "reading" as const,
    progress: ch.progress || 0,
    participants: ch.participants || ch.participantCount || 0,
    timeRemaining: ch.timeRemaining || ch.endsAt || "ongoing",
    reward: ch.reward || `${ch.points || 100} points`,
    isParticipating: ch.isParticipating || false,
    userRank: ch.userRank
  }));

  const recentAchievements: Achievement[] = ((recentAchievementsData as any)?.achievements || recentAchievementsData || []).map((a: any) => ({
    id: a.id?.toString() || "1",
    name: a.name || a.title || "Achievement",
    description: a.description || "",
    tier: a.tier || "bronze" as const,
    icon: a.icon || "🏆",
    points: a.points || 0,
    unlockedAt: a.unlockedAt ? new Date(a.unlockedAt) : new Date()
  }));

  const getChallengeTypeColor = (type: Challenge["type"]) => {
    switch (type) {
      case "collaborative": return "bg-blue-500";
      case "competitive": return "bg-orange-500"; 
      case "charity": return "bg-green-500";
      default: return "bg-gray-500";
    }
  };

  const getTierColor = (tier: Achievement["tier"]) => {
    switch (tier) {
      case "bronze": return "text-orange-600";
      case "silver": return "text-gray-500";
      case "gold": return "text-yellow-500";
      case "platinum": return "text-purple-500";
      default: return "text-gray-400";
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 relative">
      {/* Glassmorphic Background */}
      <div className="fixed inset-0 bg-gradient-to-br from-blue-600/20 to-purple-600/20 backdrop-blur-sm pointer-events-none" />
      
      <div className="container mx-auto px-4 py-8 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center mb-4">
            <div className="glass-card w-16 h-16 bg-gradient-to-br from-blue-600/90 to-purple-600/90 rounded-full flex items-center justify-center backdrop-blur-md shadow-lg border border-white/20">
              <Users className="h-8 w-8 text-white" />
            </div>
          </div>
          <h1 className="text-4xl font-bold mb-4 text-white">
            Social <span className="bg-gradient-to-r from-blue-400 to-purple-400 bg-clip-text text-transparent">Gamification</span>
          </h1>
          <p className="text-lg text-white/80 max-w-2xl mx-auto">
            Connect with fellow readers and writers, join challenges, earn achievements together
          </p>
        </div>

        <Tabs value={activeTab} onValueChange={setActiveTab} className="max-w-6xl mx-auto">
          <TabsList className="glass-card grid w-full grid-cols-4 h-auto p-1 bg-white/10 backdrop-blur-sm border border-white/20">
            <TabsTrigger value="friends" className="text-sm px-4 py-3 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-white/20 transition-all duration-200">
              <Users className="h-4 w-4 mr-2" />
              Friends
            </TabsTrigger>
            <TabsTrigger value="mentorship" className="text-sm px-4 py-3 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-white/20 transition-all duration-200">
              <Crown className="h-4 w-4 mr-2" />
              Mentorship
            </TabsTrigger>
            <TabsTrigger value="challenges" className="text-sm px-4 py-3 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-white/20 transition-all duration-200">
              <Target className="h-4 w-4 mr-2" />
              Challenges
            </TabsTrigger>
            <TabsTrigger value="sharing" className="text-sm px-4 py-3 text-white data-[state=active]:bg-blue-600 data-[state=active]:text-white hover:bg-white/20 transition-all duration-200">
              <Share2 className="h-4 w-4 mr-2" />
              Sharing
            </TabsTrigger>
          </TabsList>

          {/* Friends Tab */}
          <TabsContent value="friends" className="mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Friends List */}
              <div className="lg:col-span-2">
                <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="text-xl text-white">My Friends</CardTitle>
                      <Badge variant="secondary" className="bg-blue-500/20 text-blue-200">
                        {friends.length} friends
                      </Badge>
                    </div>
                    <div className="flex gap-2">
                      <Input
                        placeholder="Search friends..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="bg-white/10 border-white/20 text-white placeholder:text-white/60"
                      />
                      <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                        <UserPlus className="h-4 w-4" />
                      </Button>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {friends.map((friend) => (
                      <div key={friend.id} className="glass-card p-4 bg-white/5 border border-white/10 rounded-lg">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="relative">
                              <Avatar className="h-12 w-12">
                                <AvatarImage src={friend.avatar} />
                                <AvatarFallback className="bg-blue-600 text-white">
                                  {friend.displayName.split(' ').map(n => n[0]).join('')}
                                </AvatarFallback>
                              </Avatar>
                              {friend.isOnline && (
                                <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-green-500 border-2 border-white rounded-full" />
                              )}
                            </div>
                            <div>
                              <h3 className="font-semibold text-white">{friend.displayName}</h3>
                              <p className="text-sm text-white/60">@{friend.username}</p>
                              <div className="flex items-center gap-4 text-xs text-white/60 mt-1">
                                <span>Level {friend.level}</span>
                                <span>{friend.achievements} achievements</span>
                                <span>{friend.mutualFriends} mutual</span>
                              </div>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs text-white/60 mb-2">{friend.lastActivity}</p>
                            <Button size="sm" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                              View Profile
                            </Button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>

              {/* Friend Activity Feed */}
              <div>
                <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg text-white">Friend Activity</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="glass-card p-3 bg-white/5 border border-white/10 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="bg-blue-600 text-white text-xs">SC</AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-white">Sarah Chen</span>
                      </div>
                      <p className="text-xs text-white/80">Completed "The Midnight Library" and earned Reading Streak achievement</p>
                      <p className="text-xs text-white/60 mt-1">2 hours ago</p>
                    </div>
                    
                    <div className="glass-card p-3 bg-white/5 border border-white/10 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="bg-blue-600 text-white text-xs">JR</AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-white">James Rodriguez</span>
                      </div>
                      <p className="text-xs text-white/80">Reached Level 12 and unlocked Writer's Badge</p>
                      <p className="text-xs text-white/60 mt-1">5 hours ago</p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Mentorship Tab */}
          <TabsContent value="mentorship" className="mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl text-white">Find a Mentor</CardTitle>
                  <p className="text-white/80">Connect with experienced writers and readers</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="glass-card p-4 bg-white/5 border border-white/10 rounded-lg">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <Avatar className="h-10 w-10">
                          <AvatarFallback className="bg-purple-600 text-white">EM</AvatarFallback>
                        </Avatar>
                        <div>
                          <h3 className="font-semibold text-white">Emily Foster</h3>
                          <p className="text-sm text-white/60">Published Author</p>
                        </div>
                      </div>
                      <Badge className="bg-gold-500/20 text-yellow-200">
                        <Star className="h-3 w-3 mr-1" />
                        4.9
                      </Badge>
                    </div>
                    <p className="text-sm text-white/80 mb-3">
                      Specializes in fantasy writing, character development, and publishing guidance. 
                      15+ years experience, mentored 50+ authors.
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex gap-2">
                        <Badge variant="outline" className="border-white/20 text-white/80 text-xs">Fantasy</Badge>
                        <Badge variant="outline" className="border-white/20 text-white/80 text-xs">Publishing</Badge>
                      </div>
                      <Button size="sm" className="bg-purple-600 hover:bg-purple-700 text-white">
                        <Handshake className="h-3 w-3 mr-1" />
                        Connect
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl text-white">Become a Mentor</CardTitle>
                  <p className="text-white/80">Share your knowledge and help others grow</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="glass-card p-4 bg-white/5 border border-white/10 rounded-lg text-center">
                      <Crown className="h-12 w-12 text-yellow-400 mx-auto mb-3" />
                      <h3 className="font-semibold text-white mb-2">Special Mentor Benefits</h3>
                      <ul className="text-sm text-white/80 space-y-1">
                        <li>• Exclusive mentor badge</li>
                        <li>• Priority support access</li>
                        <li>• Enhanced profile visibility</li>
                        <li>• Bonus achievement points</li>
                      </ul>
                      <Button className="w-full mt-4 bg-yellow-600 hover:bg-yellow-700 text-white">
                        Apply to Mentor
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Challenges Tab */}
          <TabsContent value="challenges" className="mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              <div className="lg:col-span-2 space-y-6">
                {challenges.map((challenge) => (
                  <Card key={challenge.id} className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                    <CardHeader>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className={`w-3 h-3 rounded-full ${getChallengeTypeColor(challenge.type)}`} />
                          <div>
                            <CardTitle className="text-xl text-white">{challenge.title}</CardTitle>
                            <div className="flex gap-2 mt-1">
                              <Badge variant="outline" className="border-white/20 text-white/80 text-xs">
                                {challenge.type}
                              </Badge>
                              <Badge variant="outline" className="border-white/20 text-white/80 text-xs">
                                {challenge.category}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        <div className="text-right">
                          <div className="flex items-center gap-1 text-white/60 mb-1">
                            <Clock className="h-4 w-4" />
                            <span className="text-sm">{challenge.timeRemaining}</span>
                          </div>
                          <div className="flex items-center gap-1 text-white/60">
                            <Users className="h-4 w-4" />
                            <span className="text-sm">{challenge.participants}</span>
                          </div>
                        </div>
                      </div>
                    </CardHeader>
                    <CardContent>
                      <p className="text-white/80 mb-4">{challenge.description}</p>
                      
                      <div className="space-y-3">
                        <div>
                          <div className="flex justify-between text-sm text-white/80 mb-1">
                            <span>Progress</span>
                            <span>{challenge.progress}%</span>
                          </div>
                          <Progress value={challenge.progress} className="h-2" />
                        </div>

                        <div className="flex items-center justify-between">
                          <div>
                            <p className="text-sm text-white/60">Reward</p>
                            <p className="text-sm text-white font-medium">{challenge.reward}</p>
                          </div>
                          
                          {challenge.isParticipating ? (
                            <div className="text-right">
                              <Badge className="bg-green-500/20 text-green-200 mb-2">
                                Participating
                              </Badge>
                              {challenge.userRank && (
                                <p className="text-sm text-white/80">Rank #{challenge.userRank}</p>
                              )}
                            </div>
                          ) : (
                            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                              Join Challenge
                            </Button>
                          )}
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>

              {/* Challenge Stats */}
              <div>
                <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                  <CardHeader>
                    <CardTitle className="text-lg text-white">Your Stats</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-white mb-1">5</div>
                      <div className="text-sm text-white/60">Challenges Completed</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-blue-400 mb-1">2,450</div>
                      <div className="text-sm text-white/60">Challenge Points</div>
                    </div>
                    
                    <div className="text-center">
                      <div className="text-2xl font-bold text-green-400 mb-1">#12</div>
                      <div className="text-sm text-white/60">Global Rank</div>
                    </div>
                  </CardContent>
                </Card>

                <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg mt-6">
                  <CardHeader>
                    <CardTitle className="text-lg text-white">Recent Achievements</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {recentAchievements.map((achievement) => (
                      <div key={achievement.id} className="glass-card p-3 bg-white/5 border border-white/10 rounded-lg">
                        <div className="flex items-center gap-3">
                          <div className="text-2xl">{achievement.icon}</div>
                          <div className="flex-1">
                            <h3 className={`font-semibold ${getTierColor(achievement.tier)}`}>
                              {achievement.name}
                            </h3>
                            <p className="text-xs text-white/60">{achievement.description}</p>
                            <div className="flex items-center gap-2 mt-1">
                              <Badge variant="outline" className="border-white/20 text-white/80 text-xs">
                                +{achievement.points} pts
                              </Badge>
                              <span className="text-xs text-white/60">
                                {achievement.unlockedAt.toLocaleDateString()}
                              </span>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>
              </div>
            </div>
          </TabsContent>

          {/* Sharing Tab */}
          <TabsContent value="sharing" className="mt-8">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl text-white">Share Your Achievements</CardTitle>
                  <p className="text-white/80">Let the world know about your reading and writing journey</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="glass-card p-4 bg-white/5 border border-white/10 rounded-lg">
                    <h3 className="font-semibold text-white mb-2">Recent Achievement</h3>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="text-2xl">🏆</div>
                      <div>
                        <p className="font-medium text-white">Reading Streak Master</p>
                        <p className="text-sm text-white/60">Completed 30-day reading streak</p>
                      </div>
                    </div>
                    <div className="flex gap-2">
                      <Button size="sm" className="bg-blue-600 hover:bg-blue-700 text-white">
                        <Share2 className="h-3 w-3 mr-1" />
                        Share to Twitter
                      </Button>
                      <Button size="sm" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                        <Globe className="h-3 w-3 mr-1" />
                        Share to Community
                      </Button>
                    </div>
                  </div>

                  <div className="glass-card p-4 bg-white/5 border border-white/10 rounded-lg">
                    <h3 className="font-semibold text-white mb-2">Milestone Progress</h3>
                    <div className="flex items-center gap-3 mb-3">
                      <div className="text-2xl">📚</div>
                      <div>
                        <p className="font-medium text-white">50 Books Read This Year</p>
                        <p className="text-sm text-white/60">Achievement progress: 42/50</p>
                      </div>
                    </div>
                    <Progress value={84} className="h-2 mb-3" />
                    <Button size="sm" variant="outline" className="border-white/20 text-white hover:bg-white/10">
                      <TrendingUp className="h-3 w-3 mr-1" />
                      Share Progress
                    </Button>
                  </div>
                </CardContent>
              </Card>

              <Card className="glass-card border-2 border-white/20 bg-white/10 backdrop-blur-md shadow-lg">
                <CardHeader>
                  <CardTitle className="text-xl text-white">Community Stories</CardTitle>
                  <p className="text-white/80">Inspire others with your journey</p>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="glass-card p-4 bg-white/5 border border-white/10 rounded-lg">
                    <div className="flex items-center gap-3 mb-3">
                      <Avatar className="h-8 w-8">
                        <AvatarFallback className="bg-purple-600 text-white text-sm">ME</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="font-medium text-white">Your Success Story</p>
                        <p className="text-sm text-white/60">Share your writing/reading journey</p>
                      </div>
                    </div>
                    <Button className="w-full bg-purple-600 hover:bg-purple-700 text-white">
                      <MessageSquare className="h-4 w-4 mr-2" />
                      Create Story Post
                    </Button>
                  </div>

                  <div className="space-y-3">
                    <h4 className="font-medium text-white">Recent Community Stories</h4>
                    
                    <div className="glass-card p-3 bg-white/5 border border-white/10 rounded-lg">
                      <div className="flex items-center gap-2 mb-2">
                        <Avatar className="h-6 w-6">
                          <AvatarFallback className="bg-green-600 text-white text-xs">AL</AvatarFallback>
                        </Avatar>
                        <span className="text-sm text-white">Alex Lee</span>
                        <Badge variant="outline" className="border-white/20 text-white/80 text-xs ml-auto">
                          Success Story
                        </Badge>
                      </div>
                      <p className="text-xs text-white/80">"From zero to published author in 18 months with BookBridge community support!"</p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-white/60">
                        <span className="flex items-center gap-1">
                          <Heart className="h-3 w-3" />
                          24
                        </span>
                        <span className="flex items-center gap-1">
                          <MessageSquare className="h-3 w-3" />
                          8
                        </span>
                        <span className="flex items-center gap-1">
                          <Share2 className="h-3 w-3" />
                          5
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}