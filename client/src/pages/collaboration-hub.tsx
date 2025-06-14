import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { 
  GitBranch, 
  UserPlus, 
  BookOpen, 
  Calendar, 
  MessageSquare, 
  Users, 
  Clock,
  CheckCircle,
  AlertCircle,
  Plus,
  ArrowRight,
  FileText,
  PenTool,
  Video,
  Smile
} from "lucide-react";

export default function CollaborationHub() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  // Fetch recent community activity for founding members
  const { data: communityStats } = useQuery({
    queryKey: ["/api/founding-members/stats"],
    enabled: Boolean(user?.isFoundingAuthor || user?.isFoundingReader),
  });

  // Mock data for demonstration - replace with real API calls
  const collaborationStats = {
    activeProjects: 3,
    pendingInvitations: 2,
    completedChapters: 12,
    totalCollaborators: 8
  };

  // Merge collaboration activities with community activities
  const recentActivity = [
    // Project collaboration activities
    {
      id: 1,
      type: "invitation_sent",
      message: "You invited Sarah Johnson to write Chapter 3 of 'Digital Horizons'",
      time: "2 hours ago",
      status: "pending",
      category: "collaboration"
    },
    {
      id: 2,
      type: "chapter_completed",
      message: "Chapter 5 completed by Michael Chen in 'Future Chronicles'",
      time: "1 day ago",
      status: "completed",
      category: "collaboration"
    },
    // Community activities from Family Book
    ...((communityStats as any)?.recentActivity?.map((activity: any, index: number) => ({
      id: 10 + index,
      type: "quote_added",
      message: `New quote added to Family Book: "${activity.preview}" by ${activity.author}`,
      time: activity.timeAgo,
      status: "active",
      category: "collaboration"
    })) || []),
    {
      id: 3,
      type: "collaboration_started",
      message: "Real-time editing session started for 'The New Economy'",
      time: "2 days ago",
      status: "active",
      category: "collaboration"
    }
  ];

  const activeCollaborations = [
    {
      id: 1,
      title: "Digital Horizons",
      totalChapters: 12,
      completedChapters: 8,
      collaborators: 4,
      status: "active",
      deadline: "2024-02-15"
    },
    {
      id: 2,
      title: "Future Chronicles",
      totalChapters: 15,
      completedChapters: 10,
      collaborators: 3,
      status: "active",
      deadline: "2024-03-01"
    },
    {
      id: 3,
      title: "The New Economy",
      totalChapters: 8,
      completedChapters: 3,
      collaborators: 2,
      status: "starting",
      deadline: "2024-04-10"
    }
  ];

  const getStatusColor = (status: string) => {
    switch (status) {
      case "completed": return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "active": return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "pending": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "starting": return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-950">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
            Collaboration Hub
          </h1>
          <p className="text-gray-600 dark:text-gray-400">
            Manage your collaborative writing projects and connect with fellow authors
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
                  <UserPlus className="h-6 w-6 text-green-600 dark:text-green-400" />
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
                  <FileText className="h-6 w-6 text-purple-600 dark:text-purple-400" />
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
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400">Pending Invitations</p>
                  <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">{collaborationStats.pendingInvitations}</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="overview">Overview</TabsTrigger>
            <TabsTrigger value="projects">My Projects</TabsTrigger>
            <TabsTrigger value="invitations">Invitations</TabsTrigger>
            <TabsTrigger value="sessions">Live Sessions</TabsTrigger>
          </TabsList>

          <TabsContent value="overview" className="space-y-6">
            {/* Recent Activity - Moved to top */}
            <Card>
              <CardHeader>
                <CardTitle>Recent Community Activity</CardTitle>
                <CardDescription>Latest collaboration and community updates</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {recentActivity.map((activity) => (
                    <div key={activity.id} className="flex items-start space-x-3">
                      <div className="mt-1">
                        {activity.status === "completed" && <CheckCircle className="h-4 w-4 text-green-500" />}
                        {activity.status === "pending" && <Clock className="h-4 w-4 text-yellow-500" />}
                        {activity.status === "active" && <AlertCircle className="h-4 w-4 text-blue-500" />}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <p className="text-sm text-gray-900 dark:text-gray-100">{activity.message}</p>
                          {activity.category && (
                            <Badge variant="outline" className={
                              activity.category === "community" 
                                ? "text-purple-600 border-purple-300 text-xs" 
                                : "text-blue-600 border-blue-300 text-xs"
                            }>
                              {activity.category}
                            </Badge>
                          )}
                        </div>
                        <p className="text-xs text-gray-500 dark:text-gray-400">{activity.time}</p>
                      </div>
                    </div>
                  ))}
                </div>
                
                {/* Show message if no community data available */}
                {(!(communityStats as any)?.recentActivity || (communityStats as any)?.recentActivity?.length === 0) && (
                  user?.isFoundingAuthor || user?.isFoundingReader
                ) && (
                  <div className="mt-4 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                    <p className="text-sm text-blue-800 dark:text-blue-200">
                      Community activity from the Family Book will appear here. Start by adding quotes to see collaborative updates!
                    </p>
                  </div>
                )}
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Quick Actions */}
              <Card>
                <CardHeader>
                  <CardTitle>Quick Actions</CardTitle>
                  <CardDescription>Start collaborating with other authors</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Link href="/book-collaboration">
                    <Button className="w-full justify-start" variant="outline">
                      <Plus className="h-4 w-4 mr-2" />
                      Create Multi-Author Book
                    </Button>
                  </Link>
                  <Link href="/chapter-collaboration">
                    <Button className="w-full justify-start" variant="outline">
                      <UserPlus className="h-4 w-4 mr-2" />
                      Invite Chapter Contributors
                    </Button>
                  </Link>
                  <Link href="/collaboration-sessions">
                    <Button className="w-full justify-start" variant="outline">
                      <Video className="h-4 w-4 mr-2" />
                      Start Live Session
                    </Button>
                  </Link>
                  <Link href="/real-time-collaboration">
                    <Button className="w-full justify-start" variant="outline">
                      <PenTool className="h-4 w-4 mr-2" />
                      Real-Time Writing
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Placeholder for balance - could add collaboration highlights */}
              <Card>
                <CardHeader>
                  <CardTitle>Collaboration Highlights</CardTitle>
                  <CardDescription>Featured collaborative projects</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center space-x-3">
                        <BookOpen className="h-5 w-5 text-blue-600" />
                        <div>
                          <p className="font-medium text-sm">Family Book of Favorite Quotes</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">7 quotes from 3 contributors</p>
                        </div>
                      </div>
                      <Badge variant="secondary">Active</Badge>
                    </div>
                    <div className="flex items-center justify-between p-3 border rounded-lg opacity-60">
                      <div className="flex items-center space-x-3">
                        <Smile className="h-5 w-5 text-green-600" />
                        <div>
                          <p className="font-medium text-sm">Community Joke Book</p>
                          <p className="text-xs text-gray-500 dark:text-gray-400">Coming soon</p>
                        </div>
                      </div>
                      <Badge variant="outline">Ready</Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          <TabsContent value="projects" className="space-y-6">
            <div className="flex justify-between items-center">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Active Collaborations</h2>
              <Link href="/book-collaboration">
                <Button>
                  <Plus className="h-4 w-4 mr-2" />
                  New Project
                </Button>
              </Link>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {activeCollaborations.map((project) => (
                <Card key={project.id}>
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div>
                        <CardTitle className="text-lg">{project.title}</CardTitle>
                        <CardDescription>
                          {project.completedChapters}/{project.totalChapters} chapters completed
                        </CardDescription>
                      </div>
                      <Badge className={getStatusColor(project.status)}>
                        {project.status}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm">
                          <span>Progress</span>
                          <span>{Math.round((project.completedChapters / project.totalChapters) * 100)}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 mt-1">
                          <div 
                            className="bg-blue-600 h-2 rounded-full" 
                            style={{ width: `${(project.completedChapters / project.totalChapters) * 100}%` }}
                          ></div>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between text-sm">
                        <div className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          <span>{project.collaborators} collaborators</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="h-4 w-4 mr-1" />
                          <span>{project.deadline}</span>
                        </div>
                      </div>

                      <Button className="w-full" variant="outline">
                        <ArrowRight className="h-4 w-4 mr-2" />
                        Manage Project
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          <TabsContent value="invitations" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Chapter Invitations</CardTitle>
                <CardDescription>Manage your collaboration invitations</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <UserPlus className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No pending invitations</p>
                  <Link href="/book-collaboration">
                    <Button>
                      Send Your First Invitation
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="sessions" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Live Collaboration Sessions</CardTitle>
                <CardDescription>Real-time writing and editing sessions</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-8">
                  <Video className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-500 dark:text-gray-400 mb-4">No active sessions</p>
                  <Link href="/collaboration-sessions">
                    <Button>
                      Start New Session
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}