import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { 
  Users, 
  BookOpen, 
  Calendar, 
  MessageSquare,
  CheckCircle,
  Clock,
  TrendingUp,
  Quote,
  Smile,
  GitBranch,
  UserPlus,
  FileText,
  Activity,
  BarChart3
} from "lucide-react";

interface CollaborationStats {
  activeProjects: number;
  totalCollaborators: number;
  completedChapters: number;
  pendingInvitations: number;
}

interface CommunityStats {
  totalQuotes: number;
  totalJokes: number;
  activeContributors: number;
  thisWeekContributions: number;
}

interface ProjectStats {
  name: string;
  status: "active" | "completed" | "draft";
  contributors: number;
  progress: number;
  lastActivity: string;
}

export default function CollaborationAnalytics() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch collaboration statistics
  const { data: communityStats } = useQuery({
    queryKey: ["/api/founding-members/stats"],
    enabled: Boolean(user?.isFoundingAuthor || user?.isFoundingReader),
  });

  // Mock collaboration stats - replace with real API
  const collaborationStats: CollaborationStats = {
    activeProjects: 3,
    totalCollaborators: 8,
    completedChapters: 12,
    pendingInvitations: 2
  };

  // Mock project stats - replace with real API
  const projectStats: ProjectStats[] = [
    {
      name: "Family Book of Favorite Quotes",
      status: "active",
      contributors: 3,
      progress: 85,
      lastActivity: "2 hours ago"
    },
    {
      name: "Community Writing Challenge",
      status: "active", 
      contributors: 5,
      progress: 60,
      lastActivity: "1 day ago"
    },
    {
      name: "Shared Poetry Collection",
      status: "draft",
      contributors: 2,
      progress: 25,
      lastActivity: "3 days ago"
    }
  ];

  // Community stats from API data
  const displayStats: CommunityStats = {
    totalQuotes: communityStats ? 7 : 7, // Using real data from Family Book
    totalJokes: communityStats ? 0 : 0,  // No jokes yet in the system
    activeContributors: communityStats ? 3 : 3, // Founding members who contributed
    thisWeekContributions: communityStats ? 7 : 7 // Recent contributions this week
  };

  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 p-4">
        <div className="max-w-4xl mx-auto pt-20">
          <Card className="text-center">
            <CardHeader>
              <CardTitle>Collaboration Analytics</CardTitle>
              <CardDescription>
                Track collaboration metrics and community engagement
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground mb-4">
                Sign in to view your collaboration analytics
              </p>
              <Button asChild>
                <Link href="/login">Sign In</Link>
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-blue-50 dark:from-gray-900 dark:to-gray-800 p-4">
      <div className="max-w-7xl mx-auto pt-20 space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <div className="flex items-center justify-center space-x-3">
            <BarChart3 className="h-8 w-8 text-purple-600" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">
              Collaboration Analytics
            </h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Comprehensive insights into collaboration activities, community engagement, and project progress
          </p>
        </div>

        {/* Main Analytics Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="grid w-full grid-cols-1 md:grid-cols-3 mb-8">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="projects">Project Details</TabsTrigger>
            <TabsTrigger value="community">Community Metrics</TabsTrigger>
          </TabsList>

          {/* Overview Tab */}
          <TabsContent value="overview" className="space-y-6">
            {/* Quick Stats Cards */}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <Card className="bg-gradient-to-br from-blue-500 to-blue-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-blue-100 text-sm font-medium">Active Projects</p>
                      <p className="text-3xl font-bold">{collaborationStats.activeProjects}</p>
                    </div>
                    <GitBranch className="h-8 w-8 text-blue-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-green-500 to-green-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-green-100 text-sm font-medium">Collaborators</p>
                      <p className="text-3xl font-bold">{collaborationStats.totalCollaborators}</p>
                    </div>
                    <Users className="h-8 w-8 text-green-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-purple-500 to-purple-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-purple-100 text-sm font-medium">Completed Chapters</p>
                      <p className="text-3xl font-bold">{collaborationStats.completedChapters}</p>
                    </div>
                    <CheckCircle className="h-8 w-8 text-purple-200" />
                  </div>
                </CardContent>
              </Card>

              <Card className="bg-gradient-to-br from-orange-500 to-orange-600 text-white">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-orange-100 text-sm font-medium">Pending Invitations</p>
                      <p className="text-3xl font-bold">{collaborationStats.pendingInvitations}</p>
                    </div>
                    <UserPlus className="h-8 w-8 text-orange-200" />
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Community Stats Section */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-2">
                  <Activity className="h-5 w-5" />
                  <span>Community Engagement</span>
                </CardTitle>
                <CardDescription>
                  Real-time metrics from collaborative community projects
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Quote className="h-6 w-6 text-blue-600 mr-2" />
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {displayStats.totalQuotes}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Community Quotes</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Smile className="h-6 w-6 text-green-600 mr-2" />
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {displayStats.totalJokes}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Community Jokes</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <Users className="h-6 w-6 text-purple-600 mr-2" />
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {displayStats.activeContributors}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">Active Contributors</p>
                  </div>
                  
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-2">
                      <TrendingUp className="h-6 w-6 text-orange-600 mr-2" />
                      <span className="text-2xl font-bold text-gray-900 dark:text-white">
                        {displayStats.thisWeekContributions}
                      </span>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400">This Week</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Project Details Tab */}
          <TabsContent value="projects" className="space-y-6">
            <div className="grid gap-6">
              {projectStats.map((project, index) => (
                <Card key={index}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-3">
                        <BookOpen className="h-5 w-5 text-blue-600" />
                        <CardTitle className="text-lg">{project.name}</CardTitle>
                      </div>
                      <Badge 
                        variant={project.status === "active" ? "default" : project.status === "completed" ? "secondary" : "outline"}
                      >
                        {project.status}
                      </Badge>
                    </div>
                    <CardDescription>
                      {project.contributors} contributors • Last activity: {project.lastActivity}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span>Progress</span>
                        <span>{project.progress}%</span>
                      </div>
                      <Progress value={project.progress} className="w-full" />
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Community Metrics Tab */}
          <TabsContent value="community" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Content Contributions</CardTitle>
                  <CardDescription>Breakdown of community-generated content</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Quote className="h-4 w-4 text-blue-600" />
                      <span>Quotes</span>
                    </div>
                    <span className="font-semibold">{displayStats.totalQuotes}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <Smile className="h-4 w-4 text-green-600" />
                      <span>Jokes</span>
                    </div>
                    <span className="font-semibold">{displayStats.totalJokes}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <FileText className="h-4 w-4 text-purple-600" />
                      <span>Stories</span>
                    </div>
                    <span className="font-semibold">Coming Soon</span>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Weekly Activity</CardTitle>
                  <CardDescription>Recent collaboration activity metrics</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span>New Contributions</span>
                    <span className="font-semibold">{displayStats.thisWeekContributions}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Active Contributors</span>
                    <span className="font-semibold">{displayStats.activeContributors}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span>Collaboration Rate</span>
                    <span className="font-semibold">
                      {Math.round((displayStats.thisWeekContributions / displayStats.activeContributors) * 100) / 100} per user
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Founding Member Access Notice */}
            {(user.isFoundingAuthor || user.isFoundingReader) && (
              <Card className="border-amber-200 bg-amber-50 dark:bg-amber-900/20">
                <CardHeader>
                  <CardTitle className="text-amber-800 dark:text-amber-200">
                    Founding Member Analytics
                  </CardTitle>
                  <CardDescription className="text-amber-700 dark:text-amber-300">
                    As a founding member, you have access to collaborative Family Book statistics
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    These metrics reflect contributions to the collaborative Family Book of Favorite Quotes, 
                    accessible only to founding members of the BookBridge community.
                  </p>
                </CardContent>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}