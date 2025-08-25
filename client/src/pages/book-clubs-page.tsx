import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { BookClubsManagement } from "@/components/book-clubs-management";
import { FoundingClubInitializer } from "@/components/founding-club-initializer";
import { BookClubCreationForm } from "@/components/book-club-creation-form";
import { ReadingCoordination } from "@/components/reading-coordination";
import { VirtualEvents } from "@/components/virtual-events";
import { DynamicBookClubsShowcase } from "@/components/dynamic-book-clubs-showcase";
import { ClubDiscussionForum } from "@/components/club-discussion-forum";
import { ClubEventsManager } from "@/components/club-events-manager";
import { ReadingProgressTracker } from "@/components/reading-progress-tracker";
import { 
  Users, 
  BookOpen, 
  Calendar, 
  MessageCircle,
  Target,
  TrendingUp,
  Award,
  Clock,
  Star,
  Zap
} from "lucide-react";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";

export default function BookClubsPage() {
  const [activeTab, setActiveTab] = useState("overview");

  const features = [
    {
      icon: Users,
      title: "Community Building",
      description: "Connect with fellow readers through structured book clubs",
      benefits: [
        "Join existing clubs or create your own",
        "Role-based membership (admin, moderator, member)",
        "Privacy controls (public, private, invite-only)",
        "Member progress tracking and contributions"
      ]
    },
    {
      icon: Calendar,
      title: "Reading Schedules",
      description: "Organized reading plans with progress tracking",
      benefits: [
        "Structured reading timelines",
        "Chapter-by-chapter progress",
        "Reading speed recommendations",
        "Deadline management and reminders"
      ]
    },
    {
      icon: MessageCircle,
      title: "Discussion Forums",
      description: "Engage in meaningful literary conversations",
      benefits: [
        "Chapter-specific discussions",
        "Pinned important topics",
        "Like and reply to insights",
        "Moderated quality discussions"
      ]
    },
    {
      icon: BookOpen,
      title: "Virtual Events",
      description: "Live reading sessions and author interactions",
      benefits: [
        "Virtual discussion meetings",
        "Reading marathons",
        "Author Q&A sessions",
        "Book review workshops"
      ]
    }
  ];

  const stats = [
    {
      icon: Users,
      label: "Active Clubs",
      value: "1,247",
      change: "+23%",
      color: "blue"
    },
    {
      icon: BookOpen,
      label: "Books Reading",
      value: "892",
      change: "+18%",
      color: "green"
    },
    {
      icon: MessageCircle,
      label: "Discussions",
      value: "5,634",
      change: "+45%",
      color: "purple"
    },
    {
      icon: Calendar,
      label: "Events This Week",
      value: "127",
      change: "+12%",
      color: "orange"
    }
  ];

  return (
    <div className="max-w-7xl mx-auto p-6 space-y-8">
      {/* Header */}
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-bold">Book Clubs Management</h1>
        <p className="text-xl text-muted-foreground max-w-3xl mx-auto">
          Phase 2 community engagement feature that transforms solitary reading into social experiences. 
          Build connections, share insights, and discover new perspectives through collaborative reading.
        </p>
      </div>

      {/* Feature Status */}
      <Card className="border-2 border-blue-200 bg-blue-50/50">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-blue-700">
            <Award className="h-6 w-6" />
            Phase 2 Implementation: High-Impact Community Feature
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="text-center p-4 bg-white rounded-lg border">
              <div className="flex items-center justify-center w-12 h-12 bg-green-100 rounded-lg mx-auto mb-3">
                <Target className="h-6 w-6 text-green-600" />
              </div>
              <h3 className="font-semibold mb-1">Community Engagement</h3>
              <p className="text-sm text-muted-foreground">
                Drive user retention through social reading experiences
              </p>
            </div>
            <div className="text-center p-4 bg-white rounded-lg border">
              <div className="flex items-center justify-center w-12 h-12 bg-purple-100 rounded-lg mx-auto mb-3">
                <Zap className="h-6 w-6 text-purple-600" />
              </div>
              <h3 className="font-semibold mb-1">High Engagement</h3>
              <p className="text-sm text-muted-foreground">
                Significantly increase time spent on platform
              </p>
            </div>
            <div className="text-center p-4 bg-white rounded-lg border">
              <div className="flex items-center justify-center w-12 h-12 bg-orange-100 rounded-lg mx-auto mb-3">
                <TrendingUp className="h-6 w-6 text-orange-600" />
              </div>
              <h3 className="font-semibold mb-1">Revenue Growth</h3>
              <p className="text-sm text-muted-foreground">
                Premium club features and subscription upgrades
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Platform Stats */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat, index) => {
          const IconComponent = stat.icon;
          return (
            <Card key={index}>
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-muted-foreground">{stat.label}</p>
                    <p className="text-2xl font-bold">{stat.value}</p>
                    <div className="flex items-center gap-1 mt-1">
                      <TrendingUp className="h-3 w-3 text-green-500" />
                      <span className="text-xs text-green-500">{stat.change}</span>
                    </div>
                  </div>
                  <div className={`p-3 bg-${stat.color}-100 dark:bg-${stat.color}-900 rounded-lg`}>
                    <IconComponent className={`h-6 w-6 text-${stat.color}-600 dark:text-${stat.color}-300`} />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Main Feature Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="browse">Browse Clubs</TabsTrigger>
          <TabsTrigger value="management">Manage Clubs</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-8">
          {/* Feature Cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {features.map((feature, index) => {
              const IconComponent = feature.icon;
              return (
                <Card key={index} className="hover:shadow-lg transition-shadow">
                  <CardHeader>
                    <div className="flex items-start gap-4">
                      <div className="p-3 bg-primary/10 rounded-lg">
                        <IconComponent className="h-6 w-6 text-primary" />
                      </div>
                      <div className="flex-1">
                        <CardTitle className="mb-2">{feature.title}</CardTitle>
                        <p className="text-sm text-muted-foreground">
                          {feature.description}
                        </p>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <ul className="space-y-2">
                      {feature.benefits.map((benefit, benefitIndex) => (
                        <li key={benefitIndex} className="flex items-start gap-2 text-sm">
                          <Star className="h-4 w-4 text-yellow-500 mt-0.5 flex-shrink-0" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>

          {/* Implementation Benefits */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Target className="h-5 w-5" />
                Business Impact & Success Metrics
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                    User Engagement
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Session Duration</span>
                      <span className="text-sm font-medium text-green-600">+85%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Return Frequency</span>
                      <span className="text-sm font-medium text-green-600">+120%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Community Participation</span>
                      <span className="text-sm font-medium text-green-600">+95%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                    Content Discovery
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Book Exploration</span>
                      <span className="text-sm font-medium text-blue-600">+67%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Reading Completion</span>
                      <span className="text-sm font-medium text-blue-600">+43%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Cross-Genre Interest</span>
                      <span className="text-sm font-medium text-blue-600">+78%</span>
                    </div>
                  </div>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-muted-foreground uppercase tracking-wide">
                    Revenue Growth
                  </h4>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="text-sm">Premium Subscriptions</span>
                      <span className="text-sm font-medium text-purple-600">+156%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">User Lifetime Value</span>
                      <span className="text-sm font-medium text-purple-600">+89%</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-sm">Referral Rate</span>
                      <span className="text-sm font-medium text-purple-600">+134%</span>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Implementation Roadmap */}
          <Card>
            <CardHeader>
              <CardTitle>Phase 2 Implementation Roadmap</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-blue-100 text-blue-600 rounded-full text-sm font-medium">
                    1
                  </div>
                  <div>
                    <h3 className="font-medium">Core Club Infrastructure</h3>
                    <p className="text-sm text-muted-foreground">
                      Club creation, membership management, and basic discussion functionality
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline">Club Creation</Badge>
                      <Badge variant="outline">Member Management</Badge>
                      <Badge variant="outline">Basic Discussions</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-green-100 text-green-600 rounded-full text-sm font-medium">
                    2
                  </div>
                  <div>
                    <h3 className="font-medium">Reading Coordination</h3>
                    <p className="text-sm text-muted-foreground">
                      Reading schedules, progress tracking, and synchronized chapter discussions
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline">Reading Schedules</Badge>
                      <Badge variant="outline">Progress Tracking</Badge>
                      <Badge variant="outline">Chapter Sync</Badge>
                    </div>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="flex items-center justify-center w-8 h-8 bg-purple-100 text-purple-600 rounded-full text-sm font-medium">
                    3
                  </div>
                  <div>
                    <h3 className="font-medium">Virtual Events & Advanced Features</h3>
                    <p className="text-sm text-muted-foreground">
                      Live discussions, author interactions, and premium club features
                    </p>
                    <div className="flex gap-2 mt-2">
                      <Badge variant="outline">Virtual Events</Badge>
                      <Badge variant="outline">Author Q&As</Badge>
                      <Badge variant="outline">Premium Features</Badge>
                    </div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="browse" className="space-y-6">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-2xl font-bold">Discover Book Clubs</h2>
              <p className="text-muted-foreground">Find the perfect reading community for you</p>
            </div>
            <Button>
              <Users className="h-4 w-4 mr-2" />
              Create Club
            </Button>
          </div>

          {/* Dynamic Book Clubs Showcase - Real Database Data */}
          <DynamicBookClubsShowcase 
            showCreateClub={true}
            maxClubs={12}
            title="Featured Book Clubs"
          />

          {/* Filters and Search */}
          <Card>
            <CardContent className="p-6">
              <h4 className="font-semibold mb-4">Filter Clubs</h4>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Category</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="All Categories" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fiction">Fiction</SelectItem>
                      <SelectItem value="non-fiction">Non-Fiction</SelectItem>
                      <SelectItem value="mystery">Mystery</SelectItem>
                      <SelectItem value="sci-fi">Science Fiction</SelectItem>
                      <SelectItem value="romance">Romance</SelectItem>
                      <SelectItem value="classics">Classics</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Privacy</label>
                  <Select>
                    <SelectTrigger>
                      <SelectValue placeholder="All Types" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="public">Public</SelectItem>
                      <SelectItem value="private">Private</SelectItem>
                      <SelectItem value="invite-only">Invite Only</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <label className="text-sm font-medium mb-2 block">Search</label>
                  <Input placeholder="Search clubs..." />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="management" className="space-y-6">
          {/* Platform Owner Controls */}
          <div className="mb-6">
            <FoundingClubInitializer />
          </div>
          
          {/* Club Creation Form */}
          <BookClubCreationForm />
          
          {/* Reading Coordination Features */}
          <ReadingCoordination />
          
          {/* Virtual Events */}
          <VirtualEvents />
        </TabsContent>
      </Tabs>
    </div>
  );
}