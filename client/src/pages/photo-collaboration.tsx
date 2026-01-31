import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { GitBranch, Users, Share, MessageCircle, Plus, Crown, Edit3, Camera, Clock, Settings, Bell, Video, Calendar, Loader2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";
import { formatDistanceToNow } from "date-fns";

interface PhotoStory {
  id: number;
  title: string;
  description?: string;
  userId: string;
  coverImageUrl?: string;
  status: string;
  createdAt: string;
  updatedAt: string;
  photoCount?: number;
  collaboratorCount?: number;
  ownerName?: string;
}

interface Collaborator {
  id: number;
  userId: string;
  role: string;
  userName?: string;
  contributions?: number;
}

export default function PhotoCollaboration() {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedProject, setSelectedProject] = useState<any>(null);
  const [newProjectTitle, setNewProjectTitle] = useState("");
  const [newProjectDescription, setNewProjectDescription] = useState("");
  const [inviteEmail, setInviteEmail] = useState("");
  const [isCreatingProject, setIsCreatingProject] = useState(false);
  const { toast } = useToast();
  const { user, isAuthenticated } = useAuth();

  const { data: photoStoriesData, isLoading: storiesLoading } = useQuery<PhotoStory[]>({
    queryKey: ["/api/photo-stories"],
    enabled: isAuthenticated,
  });

  const { data: collaboratorsData, isLoading: collaboratorsLoading } = useQuery<Collaborator[]>({
    queryKey: ["/api/photo-stories/collaborators"],
    enabled: isAuthenticated && !!selectedProject,
  });

  const collaborativeProjects = (photoStoriesData || []).map(story => ({
    id: story.id,
    title: story.title,
    description: story.description || "A collaborative photo project",
    contributors: story.collaboratorCount || 1,
    totalPhotos: story.photoCount || 0,
    status: story.status || "active",
    owner: story.ownerName || "You",
    lastActivity: story.updatedAt ? formatDistanceToNow(new Date(story.updatedAt), { addSuffix: true }) : "recently",
    coverImage: story.coverImageUrl || ""
  }));

  const collaborators = (collaboratorsData || []).map(collab => ({
    id: collab.id,
    name: collab.userName || "Collaborator",
    avatar: "",
    contributions: collab.contributions || 0,
    role: collab.role || "contributor"
  }));

  return (
    <div className="container mx-auto px-4 py-8">
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
          Collaborative Photo Stories
        </h1>
        <p className="text-gray-600 dark:text-gray-400">
          Co-create immersive photo narratives with other authors and contributors
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Header Actions */}
          <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
            <Input
              placeholder="Search collaborative projects..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="max-w-md"
            />
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Start New Collaboration
            </Button>
          </div>

          {/* Active Collaborations */}
          <div>
            <h2 className="text-xl font-semibold mb-4">Your Collaborative Projects</h2>
            <div className="space-y-4">
              {collaborativeProjects.map((project) => (
                <Card key={project.id} className="hover:shadow-lg transition-shadow">
                  <div className="flex">
                    <div className="w-48 h-32 relative overflow-hidden rounded-l-lg">
                      <img 
                        src={project.coverImage} 
                        alt={project.title}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute top-2 left-2">
                        <Badge variant={project.status === "active" ? "default" : "secondary"}>
                          {project.status}
                        </Badge>
                      </div>
                    </div>
                    <div className="flex-1 p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h3 className="text-lg font-semibold">{project.title}</h3>
                        <Button variant="ghost" size="sm">
                          <Share className="w-4 h-4" />
                        </Button>
                      </div>
                      <p className="text-gray-600 dark:text-gray-400 mb-3">{project.description}</p>
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <span className="flex items-center">
                          <Users className="w-4 h-4 mr-1" />
                          {project.contributors} contributors
                        </span>
                        <span className="flex items-center">
                          <Camera className="w-4 h-4 mr-1" />
                          {project.totalPhotos} photos
                        </span>
                        <span>Updated {project.lastActivity}</span>
                      </div>
                      <div className="flex items-center justify-between mt-3">
                        <span className="text-sm text-gray-500">
                          Owned by {project.owner}
                        </span>
                        <div className="flex gap-2">
                          <Button variant="outline" size="sm">
                            <Edit3 className="w-4 h-4 mr-1" />
                            Edit
                          </Button>
                          <Button variant="outline" size="sm">
                            <MessageCircle className="w-4 h-4 mr-1" />
                            Discuss
                          </Button>
                        </div>
                      </div>
                    </div>
                  </div>
                </Card>
              ))}
            </div>
          </div>

          {/* Collaboration Features */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <GitBranch className="w-5 h-5 mr-2" />
                Collaboration Features
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <h4 className="font-medium">Real-time Editing</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Multiple contributors can add and edit content simultaneously
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Permission Management</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Control who can view, edit, or manage your photo stories
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Version History</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Track changes and revert to previous versions if needed
                  </p>
                </div>
                <div className="space-y-2">
                  <h4 className="font-medium">Comment System</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Leave feedback and suggestions on specific photos or sections
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Current Collaborators */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                Current Collaborators
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {collaborators.map((collaborator) => (
                  <div key={collaborator.id} className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <Avatar className="w-8 h-8">
                        <AvatarImage src={collaborator.avatar} alt={collaborator.name} />
                        <AvatarFallback>{collaborator.name.split(' ').map(n => n[0]).join('')}</AvatarFallback>
                      </Avatar>
                      <div>
                        <p className="text-sm font-medium">{collaborator.name}</p>
                        <p className="text-xs text-gray-500 flex items-center">
                          {collaborator.role === "editor" && <Crown className="w-3 h-3 mr-1" />}
                          {collaborator.role}
                        </p>
                      </div>
                    </div>
                    <Badge variant="outline" className="text-xs">
                      {collaborator.contributions} photos
                    </Badge>
                  </div>
                ))}
              </div>
              <Button variant="outline" className="w-full mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Invite Collaborators
              </Button>
            </CardContent>
          </Card>

          {/* Collaboration Stats */}
          <Card>
            <CardHeader>
              <CardTitle>Activity Overview</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex justify-between items-center">
                <span className="text-sm">Active Projects</span>
                <Badge>2</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Total Contributions</span>
                <Badge variant="outline">47</Badge>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Pending Invites</span>
                <Badge variant="secondary">3</Badge>
              </div>
            </CardContent>
          </Card>

          {/* Quick Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <Button variant="outline" className="w-full">
                <GitBranch className="w-4 h-4 mr-2" />
                View My Invitations
              </Button>
              <Button variant="outline" className="w-full">
                <MessageCircle className="w-4 h-4 mr-2" />
                Recent Comments
              </Button>
              <Button variant="outline" className="w-full">
                <Share className="w-4 h-4 mr-2" />
                Share Progress
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}