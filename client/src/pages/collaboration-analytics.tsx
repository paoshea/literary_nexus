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
import { formatDistanceToNow } from "date-fns";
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
  const { user, isAuthenticated } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch collaboration statistics
  const { data: communityStats } = useQuery({
    queryKey: ["/api/founding-members/stats"],
    enabled: Boolean(user?.isFoundingAuthor || user?.isFoundingReader),
  }) as { data: any };

  const { data: collaborationSessionsData } = useQuery({
    queryKey: ["/api/collaboration/sessions"],
    enabled: isAuthenticated,
  });

  const { data: booksData } = useQuery({
    queryKey: ["/api/author/books"],
    enabled: isAuthenticated,
  });

  const sessions = (collaborationSessionsData as any)?.sessions || collaborationSessionsData || [];
  const books = (booksData as any) || [];

  const totalChapters = books.reduce((sum: number, b: any) => sum + (b.chapterCount || 0), 0);
  const publishedBooks = books.filter((b: any) => b.status === 'published').length;
  const completionRate = books.length > 0
    ? Math.round((publishedBooks / books.length) * 100)
    : sessions.length > 0
    ? Math.round((sessions.filter((s: any) => s.status === 'completed').length / sessions.length) * 100)
    : 0;

  const collaborationStats: CollaborationStats = {
    activeProjects: sessions.filter((s: any) => s.status === 'active').length || books.length || 0,
    totalCollaborators: sessions.reduce((sum: number, s: any) => sum + (s.participantCount || 1), 0) || 1,
    completedChapters: totalChapters,
    pendingInvitations: sessions.filter((s: any) => s.pendingInvites > 0).length || 0
  };

  const projectStats: ProjectStats[] = books.length > 0 ? books.slice(0, 5).map((book: any) => ({
    name: book.title || "Untitled Project",
    status: book.status || "active" as const,
    contributors: book.collaboratorCount || 1,
    progress: book.completionPercent || Math.floor((book.chapterCount || 0) * 10),
    lastActivity: book.updatedAt ? formatDistanceToNow(new Date(book.updatedAt), { addSuffix: true }) : "recently"
  })) : [
    { name: "Start your first project", status: "draft" as const, contributors: 1, progress: 0, lastActivity: "Get started!" }
  ];

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-20 sm:pt-8">
      {/* Page Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">
          Collaboration Analytics
        </h1>
        <p className="text-gray-600 dark:text-gray-400 text-lg">
          Collaborate with other authors on shared projects and manage multi-author workflows
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <GitBranch className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Active Projects</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{collaborationStats.activeProjects}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-green-100 dark:bg-green-900 rounded-lg">
                <Users className="h-6 w-6 text-green-600 dark:text-green-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Collaborators</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{collaborationStats.totalCollaborators}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-purple-100 dark:bg-purple-900 rounded-lg">
                <CheckCircle className="h-6 w-6 text-purple-600 dark:text-purple-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Completed Chapters</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{collaborationStats.completedChapters}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-6">
            <div className="flex items-center">
              <div className="p-2 bg-yellow-100 dark:bg-yellow-900 rounded-lg">
                <Clock className="h-6 w-6 text-yellow-600 dark:text-yellow-400" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Invites</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{collaborationStats.pendingInvitations}</p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Community Stats from Family Book */}
      {communityStats && (
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Quote className="h-5 w-5" />
              Family Book Community Stats
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              <div className="text-center">
                <p className="text-2xl font-bold text-blue-600">{(communityStats as any)?.totalQuotes || 0}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Total Quotes</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-green-600">{(communityStats as any)?.activeContributors || 0}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Contributors</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-purple-600">{(communityStats as any)?.thisWeekContributions || 0}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">This Week</p>
              </div>
              <div className="text-center">
                <p className="text-2xl font-bold text-orange-600">{(communityStats as any)?.totalJokes || 0}</p>
                <p className="text-sm text-gray-600 dark:text-gray-400">Fun Content</p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Main Content Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="projects">Projects</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
          <TabsTrigger value="management">Management</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Active Projects */}
            <Card>
              <CardHeader>
                <CardTitle>Active Projects</CardTitle>
                <CardDescription>Current collaborative writing projects</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {projectStats.filter(p => p.status === "active").map((project, index) => (
                    <div key={index} className="flex items-center justify-between p-3 rounded-lg border">
                      <div className="flex-1">
                        <p className="font-medium">{project.name}</p>
                        <p className="text-sm text-gray-600 dark:text-gray-400">{project.contributors} contributors</p>
                        <Progress value={project.progress} className="mt-2" />
                      </div>
                      <Badge variant={project.status === "active" ? "default" : "secondary"}>
                        {project.progress}%
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            {/* Recent Activity */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Activity</CardTitle>
                <CardDescription>Latest collaboration updates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {projectStats.map((project, index) => (
                    <div key={index} className="flex items-center gap-3">
                      <div className="w-2 h-2 bg-blue-600 rounded-full"></div>
                      <div className="flex-1">
                        <p className="text-sm font-medium">{project.name}</p>
                        <p className="text-xs text-gray-600 dark:text-gray-400">Last updated {project.lastActivity}</p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {project.contributors} users
                      </Badge>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="projects" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Project Management
                <Button size="sm">
                  <UserPlus className="h-4 w-4 mr-2" />
                  New Project
                </Button>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {projectStats.map((project, index) => (
                  <div key={index} className="border rounded-lg p-4">
                    <div className="flex items-center justify-between mb-3">
                      <h3 className="font-semibold">{project.name}</h3>
                      <div className="flex items-center gap-2">
                        <Badge variant={project.status === "active" ? "default" : project.status === "completed" ? "secondary" : "outline"}>
                          {project.status}
                        </Badge>
                        <Button variant="outline" size="sm">Edit</Button>
                      </div>
                    </div>
                    
                    <div className="grid grid-cols-3 gap-4 text-sm">
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Contributors</p>
                        <p className="font-medium">{project.contributors}</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Progress</p>
                        <p className="font-medium">{project.progress}%</p>
                      </div>
                      <div>
                        <p className="text-gray-600 dark:text-gray-400">Last Activity</p>
                        <p className="font-medium">{project.lastActivity}</p>
                      </div>
                    </div>
                    
                    <Progress value={project.progress} className="mt-3" />
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Collaboration Metrics</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Active Collaborations</span>
                    <span className="font-semibold">{collaborationStats.activeProjects}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Total Contributors</span>
                    <span className="font-semibold">{collaborationStats.totalCollaborators}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Completion Rate</span>
                    <span className="font-semibold">{completionRate}%</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-sm">Chapters Written</span>
                    <span className="font-semibold">{totalChapters}</span>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Performance Insights</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  <div className="flex items-center gap-3">
                    <TrendingUp className="h-5 w-5 text-green-600" />
                    <div>
                      <p className="text-sm font-medium">Published Books</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{publishedBooks} of {books.length} book{books.length !== 1 ? "s" : ""} published</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <Users className="h-5 w-5 text-blue-600" />
                    <div>
                      <p className="text-sm font-medium">Total Collaborators</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{collaborationStats.totalCollaborators} collaborator{collaborationStats.totalCollaborators !== 1 ? "s" : ""} across all projects</p>
                    </div>
                  </div>
                  <div className="flex items-center gap-3">
                    <FileText className="h-5 w-5 text-purple-600" />
                    <div>
                      <p className="text-sm font-medium">Chapters Written</p>
                      <p className="text-xs text-gray-600 dark:text-gray-400">{totalChapters} chapter{totalChapters !== 1 ? "s" : ""} across all books</p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="management" className="space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Collaboration Settings</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Default Project Visibility</label>
                  <select className="w-full p-2 border rounded-md">
                    <option>Public</option>
                    <option>Private</option>
                    <option>Founding Members Only</option>
                  </select>
                </div>
                <div className="space-y-2">
                  <label className="text-sm font-medium">Invitation Approval</label>
                  <select className="w-full p-2 border rounded-md">
                    <option>Automatic</option>
                    <option>Manual Review</option>
                  </select>
                </div>
                <Button className="w-full">Save Settings</Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Quick Actions</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3">
                <Button variant="outline" className="w-full justify-start">
                  <UserPlus className="h-4 w-4 mr-2" />
                  Invite Collaborator
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <GitBranch className="h-4 w-4 mr-2" />
                  Create New Project
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Send Project Update
                </Button>
                <Button variant="outline" className="w-full justify-start">
                  <Activity className="h-4 w-4 mr-2" />
                  View Activity Log
                </Button>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}