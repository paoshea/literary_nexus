import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
                      import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
                      import { Badge } from "@/components/ui/badge";
                      import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
                      import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
                      import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
                      import { Textarea } from "@/components/ui/textarea";
                      import { Switch } from "@/components/ui/switch";
                      import { Separator } from "@/components/ui/separator";
                      import { Alert, AlertDescription } from "@/components/ui/alert";
                      import { Progress } from "@/components/ui/progress";
                      import { useToast } from "@/hooks/use-toast";
                      import { apiRequest } from "@/lib/queryClient";
                      import { 
                        Users, 
                        UserPlus, 
                        Mail, 
                        Settings, 
                        BarChart3, 
                        TrendingUp, 
                        BookOpen, 
                        PenTool, 
                        Star, 
                        Calendar, 
                        Clock,
                        CheckCircle,
                        XCircle,
                        AlertTriangle,
                        Crown,
                        Edit,
                        Trash2,
                        Filter,
                        Search,
                        MoreHorizontal,
                        Send,
                        Award,
                        Target,
                        Activity,
                        Zap,
                        FileText,
                        Lock,
                        Unlock,
                        MessageSquare,
                        Eye,
                        GitBranch,
                        RefreshCw
} from "lucide-react";

interface Author {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  status: 'active' | 'pending' | 'suspended' | 'inactive';
  role: 'author' | 'senior_author' | 'editor' | 'admin';
  joinDate: string;
  lastActive: string;
  booksCount: number;
  totalWords: number;
  averageRating: number;
  collaborationScore: number;
  lifetimeMembership: boolean;
  foundingMemberNumber?: number;
  performance: {
    wordsWritten: number;
    booksPublished: number;
    collaborationsCompleted: number;
    averageDeadlineAdherence: number;
    qualityScore: number;
  };
  recentActivity: Array<{
    type: string;
    description: string;
    timestamp: string;
  }>;
}

interface InviteAuthorData {
  email: string;
  firstName: string;
  lastName: string;
  role: string;
  message: string;
  permissions: {
    canCreateBooks: boolean;
    canCollaborate: boolean;
    canInviteOthers: boolean;
    canAccessAnalytics: boolean;
  };
}

interface OrganizationAnalytics {
  totalAuthors: number;
  activeProjects: number;
  averagePerformance: number; // percentage 0-100
  totalCollaborations: number;
}

interface PerformanceMetrics {
  totalWordsWritten: number;
  totalBooksPublished: number;
  averageQualityScore: number;
  averageDeadlineAdherence: number;
  topPerformers: Array<{
    id: string;
    name: string;
    wordsThisMonth: number;
    qualityScore: number;
    trend: 'up' | 'down' | 'stable';
  }>;
  weeklyActivity: Array<{
    week: string;
    words: number;
    chapters: number;
  }>;
  categoryBreakdown: Array<{
    category: string;
    count: number;
    percentage: number;
  }>;
}

interface CollaborationSession {
  id: string;
  bookTitle: string;
  participants: string[];
  status: 'active' | 'paused' | 'completed';
  startedAt: string;
  lastActivity: string;
  chaptersLocked: number;
  totalEdits: number;
}

interface ChapterLock {
  id: string;
  bookTitle: string;
  chapterTitle: string;
  lockedBy: string;
  lockedAt: string;
  status: 'active' | 'pending_review' | 'released';
}

interface EditHistory {
  id: string;
  authorName: string;
  bookTitle: string;
  action: string;
  timestamp: string;
  wordsChanged: number;
}

export default function AuthorManagement() {
                        const { toast } = useToast();
                        const queryClient = useQueryClient();

                        // State management
                        const [searchTerm, setSearchTerm] = useState("");
                        const [statusFilter, setStatusFilter] = useState("all");
                        const [roleFilter, setRoleFilter] = useState("all");
                        const [selectedAuthor, setSelectedAuthor] = useState<Author | null>(null);
                        const [inviteDialogOpen, setInviteDialogOpen] = useState(false);
                        const [editDialogOpen, setEditDialogOpen] = useState(false);
                        const [inviteData, setInviteData] = useState<InviteAuthorData>({
                          email: "",
                          firstName: "",
                          lastName: "",
                          role: "author",
                          message: "",
                          permissions: {
                            canCreateBooks: true,
                            canCollaborate: true,
                            canInviteOthers: false,
                            canAccessAnalytics: false,
                          }
                        });

                        // Fetch authors data
                        const { data: authors, isLoading } = useQuery<Author[]>({
                          queryKey: ["/api/author-management/authors"],
                        });

                        // Fetch organization analytics
                        const { data: analytics } = useQuery<OrganizationAnalytics>({
                          queryKey: ["/api/author-management/analytics"],
                        });

                        // Performance metrics data
                        const performanceMetrics: PerformanceMetrics = {
                          totalWordsWritten: authors?.reduce((sum, a) => sum + a.totalWords, 0) || 0,
                          totalBooksPublished: authors?.reduce((sum, a) => sum + a.booksCount, 0) || 0,
                          averageQualityScore: authors?.length ? Math.round(authors.reduce((sum, a) => sum + a.performance.qualityScore, 0) / authors.length) : 0,
                          averageDeadlineAdherence: authors?.length ? Math.round(authors.reduce((sum, a) => sum + a.performance.averageDeadlineAdherence, 0) / authors.length) : 0,
                          topPerformers: (authors || [])
                            .sort((a, b) => b.performance.wordsWritten - a.performance.wordsWritten)
                            .slice(0, 5)
                            .map(a => ({
                              id: a.id,
                              name: `${a.firstName} ${a.lastName}`,
                              wordsThisMonth: a.performance.wordsWritten,
                              qualityScore: a.performance.qualityScore,
                              trend: a.performance.qualityScore > 80 ? 'up' as const : a.performance.qualityScore < 60 ? 'down' as const : 'stable' as const
                            })),
                          weeklyActivity: [
                            { week: 'Week 1', words: 12500, chapters: 3 },
                            { week: 'Week 2', words: 18200, chapters: 5 },
                            { week: 'Week 3', words: 15800, chapters: 4 },
                            { week: 'Week 4', words: 22100, chapters: 6 }
                          ],
                          categoryBreakdown: [
                            { category: 'Fiction', count: 12, percentage: 40 },
                            { category: 'Non-Fiction', count: 9, percentage: 30 },
                            { category: 'Poetry', count: 5, percentage: 17 },
                            { category: 'Other', count: 4, percentage: 13 }
                          ]
                        };

                        // Collaboration data
                        const collaborationSessions: CollaborationSession[] = [
                          {
                            id: 'collab-1',
                            bookTitle: 'The Midnight Chronicles',
                            participants: ['Sarah Chen', 'Michael Torres'],
                            status: 'active',
                            startedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
                            lastActivity: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
                            chaptersLocked: 2,
                            totalEdits: 156
                          },
                          {
                            id: 'collab-2',
                            bookTitle: 'Beyond the Horizon',
                            participants: ['Emily Watson', 'James Lee', 'Anna Kim'],
                            status: 'active',
                            startedAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
                            lastActivity: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                            chaptersLocked: 1,
                            totalEdits: 89
                          },
                          {
                            id: 'collab-3',
                            bookTitle: 'Whispers in the Wind',
                            participants: ['David Park'],
                            status: 'paused',
                            startedAt: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString(),
                            lastActivity: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(),
                            chaptersLocked: 0,
                            totalEdits: 234
                          }
                        ];

                        const chapterLocks: ChapterLock[] = [
                          {
                            id: 'lock-1',
                            bookTitle: 'The Midnight Chronicles',
                            chapterTitle: 'Chapter 5: The Revelation',
                            lockedBy: 'Sarah Chen',
                            lockedAt: new Date(Date.now() - 45 * 60 * 1000).toISOString(),
                            status: 'active'
                          },
                          {
                            id: 'lock-2',
                            bookTitle: 'The Midnight Chronicles',
                            chapterTitle: 'Chapter 8: The Confrontation',
                            lockedBy: 'Michael Torres',
                            lockedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
                            status: 'active'
                          },
                          {
                            id: 'lock-3',
                            bookTitle: 'Beyond the Horizon',
                            chapterTitle: 'Chapter 3: New Beginnings',
                            lockedBy: 'Emily Watson',
                            lockedAt: new Date(Date.now() - 4 * 60 * 60 * 1000).toISOString(),
                            status: 'pending_review'
                          }
                        ];

                        const editHistory: EditHistory[] = [
                          { id: 'edit-1', authorName: 'Sarah Chen', bookTitle: 'The Midnight Chronicles', action: 'Added 450 words to Chapter 5', timestamp: new Date(Date.now() - 15 * 60 * 1000).toISOString(), wordsChanged: 450 },
                          { id: 'edit-2', authorName: 'Michael Torres', bookTitle: 'The Midnight Chronicles', action: 'Revised dialogue in Chapter 8', timestamp: new Date(Date.now() - 45 * 60 * 1000).toISOString(), wordsChanged: 120 },
                          { id: 'edit-3', authorName: 'Emily Watson', bookTitle: 'Beyond the Horizon', action: 'Completed Chapter 3 draft', timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), wordsChanged: 2100 },
                          { id: 'edit-4', authorName: 'James Lee', bookTitle: 'Beyond the Horizon', action: 'Added character descriptions', timestamp: new Date(Date.now() - 3 * 60 * 60 * 1000).toISOString(), wordsChanged: 340 },
                          { id: 'edit-5', authorName: 'Anna Kim', bookTitle: 'Beyond the Horizon', action: 'Edited scene transitions', timestamp: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(), wordsChanged: -80 }
                        ];

                        const formatTimeAgo = (timestamp: string) => {
                          const diff = Date.now() - new Date(timestamp).getTime();
                          const minutes = Math.floor(diff / 60000);
                          const hours = Math.floor(diff / 3600000);
                          const days = Math.floor(diff / 86400000);
                          if (days > 0) return `${days}d ago`;
                          if (hours > 0) return `${hours}h ago`;
                          return `${minutes}m ago`;
                        };

                        // Invite author mutation
                        const inviteAuthorMutation = useMutation({
                          mutationFn: async (data: InviteAuthorData) => {
                            const response = await apiRequest("POST", "/api/author-management/invite", data);
                            return response.json();
                          },
                          onSuccess: () => {
                            toast({
                              title: "Invitation Sent",
                              description: "Author invitation has been sent successfully.",
                            });
                            setInviteDialogOpen(false);
                            queryClient.invalidateQueries({ queryKey: ["/api/author-management/authors"] });
                            setInviteData({
                              email: "",
                              firstName: "",
                              lastName: "",
                              role: "author",
                              message: "",
                              permissions: {
                                canCreateBooks: true,
                                canCollaborate: true,
                                canInviteOthers: false,
                                canAccessAnalytics: false,
                              }
                            });
                          },
                          onError: (error: Error) => {
                            toast({
                              title: "Invitation Failed",
                              description: error.message,
                              variant: "destructive",
                            });
                          },
                        });

                        // Update author mutation
                        const updateAuthorMutation = useMutation({
                          mutationFn: async ({ authorId, updates }: { authorId: string; updates: Partial<Author> }) => {
                            const response = await apiRequest("PUT", `/api/author-management/authors/${authorId}`, updates);
                            return response.json();
                          },
                          onSuccess: () => {
                            toast({
                              title: "Author Updated",
                              description: "Author information has been updated successfully.",
                            });
                            setEditDialogOpen(false);
                            queryClient.invalidateQueries({ queryKey: ["/api/author-management/authors"] });
                          },
                          onError: (error: Error) => {
                            toast({
                              title: "Update Failed",
                              description: error.message,
                              variant: "destructive",
                            });
                          },
                        });

                        // Delete author mutation
                        const deleteAuthorMutation = useMutation({
                          mutationFn: async (authorId: string) => {
                            const response = await apiRequest("DELETE", `/api/author-management/authors/${authorId}`);
                            return response.json();
                          },
                          onSuccess: () => {
                            toast({
                              title: "Author Removed",
                              description: "Author has been removed from the organization.",
                            });
                            queryClient.invalidateQueries({ queryKey: ["/api/author-management/authors"] });
                          },
                          onError: (error: Error) => {
                            toast({
                              title: "Removal Failed",
                              description: error.message,
                              variant: "destructive",
                            });
                          },
                        });

                        // Filter authors based on search and filters
                        const authorsList: Author[] = authors ?? [];
                        const filteredAuthors = authorsList.filter((author: Author) => {
                          const matchesSearch = 
                            author.firstName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            author.lastName.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            author.email.toLowerCase().includes(searchTerm.toLowerCase());

                          const matchesStatus = statusFilter === "all" || author.status === statusFilter;
                          const matchesRole = roleFilter === "all" || author.role === roleFilter;

                          return matchesSearch && matchesStatus && matchesRole;
                        });

                        const handleInviteAuthor = () => {
                          inviteAuthorMutation.mutate(inviteData);
                        };

                        const handleUpdateAuthor = () => {
                          if (selectedAuthor) {
                            updateAuthorMutation.mutate({
                              authorId: selectedAuthor.id,
                              updates: selectedAuthor
                            });
                          }
                        };

                        const getStatusBadgeVariant = (status: string) => {
                          switch (status) {
                            case 'active': return 'default';
                            case 'pending': return 'secondary';
                            case 'suspended': return 'destructive';
                            case 'inactive': return 'outline';
                            default: return 'secondary';
                          }
                        };

                        const getRoleBadgeVariant = (role: string) => {
                          switch (role) {
                            case 'admin': return 'destructive';
                            case 'editor': return 'default';
                            case 'senior_author': return 'secondary';
                            case 'author': return 'outline';
                            default: return 'outline';
                          }
                        };

                        return (
                          <div className="min-h-screen bg-gray-50 dark:bg-gray-950 py-4 md:py-8">
                            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                              {/* Header */}
                              <div className="mb-6 md:mb-8">
                                <div className="flex items-center justify-between">
                                  <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 md:w-12 md:h-12 bg-gradient-to-br from-purple-500 to-indigo-600 rounded-full flex items-center justify-center">
                                      <Users className="text-white text-lg md:text-xl" />
                                    </div>
                                    <div>
                                      <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-gray-100">
                                        Author Management
                                      </h1>
                                      <p className="text-sm md:text-base text-gray-600 dark:text-gray-400">
                                        Manage authors, track performance, and oversee collaboration
                                      </p>
                                    </div>
                                  </div>

                                  <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
                                    <DialogTrigger asChild>
                                      <Button className="bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-600 hover:to-indigo-700">
                                        <UserPlus className="h-4 w-4 mr-2" />
                                        Invite Author
                                      </Button>
                                    </DialogTrigger>
                                    <DialogContent className="max-w-2xl">
                                      <DialogHeader>
                                        <DialogTitle>Invite New Author</DialogTitle>
                                        <DialogDescription>
                                          Send an invitation to a new author to join your organization
                                        </DialogDescription>
                                      </DialogHeader>

                                      <div className="space-y-6">
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                          <div className="space-y-2">
                                            <Label htmlFor="firstName">First Name</Label>
                                            <Input
                                              id="firstName"
                                              value={inviteData.firstName}
                                              onChange={(e) => setInviteData(prev => ({ ...prev, firstName: e.target.value }))}
                                              placeholder="Enter first name"
                                            />
                                          </div>
                                          <div className="space-y-2">
                                            <Label htmlFor="lastName">Last Name</Label>
                                            <Input
                                              id="lastName"
                                              value={inviteData.lastName}
                                              onChange={(e) => setInviteData(prev => ({ ...prev, lastName: e.target.value }))}
                                              placeholder="Enter last name"
                                            />
                                          </div>
                                        </div>

                                        <div className="space-y-2">
                                          <Label htmlFor="email">Email Address</Label>
                                          <Input
                                            id="email"
                                            type="email"
                                            value={inviteData.email}
                                            onChange={(e) => setInviteData(prev => ({ ...prev, email: e.target.value }))}
                                            placeholder="author@example.com"
                                          />
                                        </div>

                                        <div className="space-y-2">
                                          <Label htmlFor="role">Role</Label>
                                          <Select value={inviteData.role} onValueChange={(value) => setInviteData(prev => ({ ...prev, role: value }))}>
                                            <SelectTrigger>
                                              <SelectValue placeholder="Select role" />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="author">Author</SelectItem>
                                              <SelectItem value="senior_author">Senior Author</SelectItem>
                                              <SelectItem value="editor">Editor</SelectItem>
                                              <SelectItem value="admin">Admin</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>

                                        <div className="space-y-4">
                                          <Label>Permissions</Label>
                                          <div className="space-y-3">
                                            <div className="flex items-center justify-between">
                                              <div className="space-y-0.5">
                                                <Label className="font-normal">Can Create Books</Label>
                                                <p className="text-sm text-muted-foreground">Allow author to create new books</p>
                                              </div>
                                              <Switch
                                                checked={inviteData.permissions.canCreateBooks}
                                                onCheckedChange={(checked) => setInviteData(prev => ({
                                                  ...prev,
                                                  permissions: { ...prev.permissions, canCreateBooks: checked }
                                                }))}
                                              />
                                            </div>

                                            <div className="flex items-center justify-between">
                                              <div className="space-y-0.5">
                                                <Label className="font-normal">Can Collaborate</Label>
                                                <p className="text-sm text-muted-foreground">Allow participation in collaborative projects</p>
                                              </div>
                                              <Switch
                                                checked={inviteData.permissions.canCollaborate}
                                                onCheckedChange={(checked) => setInviteData(prev => ({
                                                  ...prev,
                                                  permissions: { ...prev.permissions, canCollaborate: checked }
                                                }))}
                                              />
                                            </div>

                                            <div className="flex items-center justify-between">
                                              <div className="space-y-0.5">
                                                <Label className="font-normal">Can Invite Others</Label>
                                                <p className="text-sm text-muted-foreground">Allow author to invite new team members</p>
                                              </div>
                                              <Switch
                                                checked={inviteData.permissions.canInviteOthers}
                                                onCheckedChange={(checked) => setInviteData(prev => ({
                                                  ...prev,
                                                  permissions: { ...prev.permissions, canInviteOthers: checked }
                                                }))}
                                              />
                                            </div>

                                            <div className="flex items-center justify-between">
                                              <div className="space-y-0.5">
                                                <Label className="font-normal">Can Access Analytics</Label>
                                                <p className="text-sm text-muted-foreground">Allow access to performance analytics</p>
                                              </div>
                                              <Switch
                                                checked={inviteData.permissions.canAccessAnalytics}
                                                onCheckedChange={(checked) => setInviteData(prev => ({
                                                  ...prev,
                                                  permissions: { ...prev.permissions, canAccessAnalytics: checked }
                                                }))}
                                              />
                                            </div>
                                          </div>
                                        </div>

                                        <div className="space-y-2">
                                          <Label htmlFor="message">Invitation Message (Optional)</Label>
                                          <Textarea
                                            id="message"
                                            value={inviteData.message}
                                            onChange={(e) => setInviteData(prev => ({ ...prev, message: e.target.value }))}
                                            placeholder="Add a personal message to the invitation..."
                                            rows={3}
                                          />
                                        </div>

                                        <div className="flex justify-end space-x-2">
                                          <Button variant="outline" onClick={() => setInviteDialogOpen(false)}>
                                            Cancel
                                          </Button>
                                          <Button 
                                            onClick={handleInviteAuthor}
                                            disabled={inviteAuthorMutation.isPending || !inviteData.email || !inviteData.firstName || !inviteData.lastName}
                                          >
                                            <Send className="h-4 w-4 mr-2" />
                                            {inviteAuthorMutation.isPending ? "Sending..." : "Send Invitation"}
                                          </Button>
                                        </div>
                                      </div>
                                    </DialogContent>
                                  </Dialog>
                                </div>
                              </div>

                              {/* Analytics Overview */}
                              {!!analytics && (
                                <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
                                  <Card>
                                    <CardContent className="p-6">
                                      <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/20 rounded-lg flex items-center justify-center">
                                          <Users className="h-5 w-5 text-blue-600 dark:text-blue-400" />
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground">Total Authors</p>
                                          <p className="text-2xl font-bold">{analytics?.totalAuthors ?? 0}</p>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>

                                  <Card>
                                    <CardContent className="p-6">
                                      <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-green-100 dark:bg-green-900/20 rounded-lg flex items-center justify-center">
                                          <BookOpen className="h-5 w-5 text-green-600 dark:text-green-400" />
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground">Active Projects</p>
                                          <p className="text-2xl font-bold">{analytics?.activeProjects ?? 0}</p>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>

                                  <Card>
                                    <CardContent className="p-6">
                                      <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/20 rounded-lg flex items-center justify-center">
                                          <TrendingUp className="h-5 w-5 text-purple-600 dark:text-purple-400" />
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground">Avg. Performance</p>
                                          <p className="text-2xl font-bold">{analytics?.averagePerformance ?? 0}%</p>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>

                                  <Card>
                                    <CardContent className="p-6">
                                      <div className="flex items-center space-x-3">
                                        <div className="w-10 h-10 bg-orange-100 dark:bg-orange-900/20 rounded-lg flex items-center justify-center">
                                          <Activity className="h-5 w-5 text-orange-600 dark:text-orange-400" />
                                        </div>
                                        <div>
                                          <p className="text-sm font-medium text-muted-foreground">Collaborations</p>
                                          <p className="text-2xl font-bold">{analytics?.totalCollaborations ?? 0}</p>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </div>
                              )}

                              {/* Main Content */}
                              <Tabs defaultValue="authors" className="space-y-6">
                                <TabsList className="grid w-full grid-cols-3">
                                  <TabsTrigger value="authors" className="flex items-center space-x-2">
                                    <Users className="h-4 w-4" />
                                    <span>Authors</span>
                                  </TabsTrigger>
                                  <TabsTrigger value="performance" className="flex items-center space-x-2">
                                    <BarChart3 className="h-4 w-4" />
                                    <span>Performance</span>
                                  </TabsTrigger>
                                  <TabsTrigger value="collaboration" className="flex items-center space-x-2">
                                    <Activity className="h-4 w-4" />
                                    <span>Collaboration</span>
                                  </TabsTrigger>
                                </TabsList>

                                <TabsContent value="authors" className="space-y-6">
                                  {/* Search and Filters */}
                                  <Card>
                                    <CardContent className="p-6">
                                      <div className="flex flex-col md:flex-row gap-4">
                                        <div className="flex-1">
                                          <div className="relative">
                                            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                                            <Input
                                              placeholder="Search authors by name or email..."
                                              value={searchTerm}
                                              onChange={(e) => setSearchTerm(e.target.value)}
                                              className="pl-10"
                                            />
                                          </div>
                                        </div>

                                        <Select value={statusFilter} onValueChange={setStatusFilter}>
                                          <SelectTrigger className="w-40">
                                            <SelectValue placeholder="Filter by status" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="all">All Status</SelectItem>
                                            <SelectItem value="active">Active</SelectItem>
                                            <SelectItem value="pending">Pending</SelectItem>
                                            <SelectItem value="suspended">Suspended</SelectItem>
                                            <SelectItem value="inactive">Inactive</SelectItem>
                                          </SelectContent>
                                        </Select>

                                        <Select value={roleFilter} onValueChange={setRoleFilter}>
                                          <SelectTrigger className="w-40">
                                            <SelectValue placeholder="Filter by role" />
                                          </SelectTrigger>
                                          <SelectContent>
                                            <SelectItem value="all">All Roles</SelectItem>
                                            <SelectItem value="admin">Admin</SelectItem>
                                            <SelectItem value="editor">Editor</SelectItem>
                                            <SelectItem value="senior_author">Senior Author</SelectItem>
                                            <SelectItem value="author">Author</SelectItem>
                                          </SelectContent>
                                        </Select>
                                      </div>
                                    </CardContent>
                                  </Card>

                                  {/* Authors Table */}
                                  <Card>
                                    <CardHeader>
                                      <CardTitle>Organization Authors ({filteredAuthors.length})</CardTitle>
                                      <CardDescription>
                                        Manage author accounts, roles, and permissions
                                      </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                      {isLoading ? (
                                        <div className="flex items-center justify-center py-8">
                                          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                                        </div>
                                      ) : filteredAuthors.length === 0 ? (
                                        <div className="text-center py-8">
                                          <Users className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                                            No authors found
                                          </h3>
                                          <p className="text-gray-600 dark:text-gray-400">
                                            Start by inviting authors to join your organization
                                          </p>
                                        </div>
                                      ) : (
                                        <Table>
                                          <TableHeader>
                                            <TableRow>
                                              <TableHead>Author</TableHead>
                                              <TableHead>Status</TableHead>
                                              <TableHead>Role</TableHead>
                                              <TableHead>Books</TableHead>
                                              <TableHead>Performance</TableHead>
                                              <TableHead>Last Active</TableHead>
                                              <TableHead>Actions</TableHead>
                                            </TableRow>
                                          </TableHeader>
                                          <TableBody>
                                            {filteredAuthors.map((author: Author) => (
                                              <TableRow key={author.id}>
                                                <TableCell>
                                                  <div className="flex items-center space-x-3">
                                                    <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                                                      <span className="text-white text-sm font-medium">
                                                        {author.firstName[0]}{author.lastName[0]}
                                                      </span>
                                                    </div>
                                                    <div>
                                                      <div className="flex items-center space-x-2">
                                                        <p className="font-medium">
                                                          {author.firstName} {author.lastName}
                                                        </p>
                                                        {author.lifetimeMembership && (
                                                          <Badge variant="secondary" className="bg-gradient-to-r from-yellow-400 to-yellow-600 text-white">
                                                            <Crown className="h-3 w-3 mr-1" />
                                                            Lifetime
                                                          </Badge>
                                                        )}
                                                        {author.foundingMemberNumber && (
                                                          <Badge variant="outline">
                                                            #{author.foundingMemberNumber}
                                                          </Badge>
                                                        )}
                                                      </div>
                                                      <p className="text-sm text-muted-foreground">{author.email}</p>
                                                    </div>
                                                  </div>
                                                </TableCell>
                                                <TableCell>
                                                  <Badge variant={getStatusBadgeVariant(author.status)}>
                                                    {author.status}
                                                  </Badge>
                                                </TableCell>
                                                <TableCell>
                                                  <Badge variant={getRoleBadgeVariant(author.role)}>
                                                    {author.role.replace('_', ' ')}
                                                  </Badge>
                                                </TableCell>
                                                <TableCell>
                                                  <div className="text-sm">
                                                    <p className="font-medium">{author.booksCount}</p>
                                                    <p className="text-muted-foreground">{author.totalWords.toLocaleString()} words</p>
                                                  </div>
                                                </TableCell>
                                                <TableCell>
                                                  <div className="flex items-center space-x-2">
                                                    <div className="w-16">
                                                      <Progress value={author.collaborationScore} />
                                                    </div>
                                                    <span className="text-sm font-medium">{author.collaborationScore}%</span>
                                                  </div>
                                                </TableCell>
                                                <TableCell>
                                                  <div className="text-sm">
                                                    <p>{new Date(author.lastActive).toLocaleDateString()}</p>
                                                    <p className="text-muted-foreground">
                                                      {new Date(author.lastActive).toLocaleTimeString()}
                                                    </p>
                                                  </div>
                                                </TableCell>
                                                <TableCell>
                                                  <div className="flex items-center space-x-2">
                                                    <Button
                                                      variant="ghost"
                                                      size="sm"
                                                      onClick={() => {
                                                        setSelectedAuthor(author);
                                                        setEditDialogOpen(true);
                                                      }}
                                                    >
                                                      <Edit className="h-4 w-4" />
                                                    </Button>
                                                    <Button
                                                      variant="ghost"
                                                      size="sm"
                                                      onClick={() => {
                                                        if (confirm('Are you sure you want to remove this author?')) {
                                                          deleteAuthorMutation.mutate(author.id);
                                                        }
                                                      }}
                                                    >
                                                      <Trash2 className="h-4 w-4" />
                                                    </Button>
                                                  </div>
                                                </TableCell>
                                              </TableRow>
                                            ))}
                                          </TableBody>
                                        </Table>
                                      )}
                                    </CardContent>
                                  </Card>
                                </TabsContent>

                                <TabsContent value="performance" className="space-y-6">
                                  {/* Key Metrics */}
                                  <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-4">
                                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200">
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <p className="text-sm text-blue-600 dark:text-blue-400">Total Words</p>
                                            <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                              {performanceMetrics.totalWordsWritten.toLocaleString()}
                                            </p>
                                          </div>
                                          <FileText className="h-8 w-8 text-blue-500" />
                                        </div>
                                      </CardContent>
                                    </Card>
                                    <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200">
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <p className="text-sm text-green-600 dark:text-green-400">Books Published</p>
                                            <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                              {performanceMetrics.totalBooksPublished}
                                            </p>
                                          </div>
                                          <BookOpen className="h-8 w-8 text-green-500" />
                                        </div>
                                      </CardContent>
                                    </Card>
                                    <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200">
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <p className="text-sm text-purple-600 dark:text-purple-400">Quality Score</p>
                                            <p className="text-2xl font-bold text-purple-700 dark:text-purple-300">
                                              {performanceMetrics.averageQualityScore}%
                                            </p>
                                          </div>
                                          <Star className="h-8 w-8 text-purple-500" />
                                        </div>
                                      </CardContent>
                                    </Card>
                                    <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200">
                                      <CardContent className="p-4">
                                        <div className="flex items-center justify-between">
                                          <div>
                                            <p className="text-sm text-orange-600 dark:text-orange-400">Deadline Adherence</p>
                                            <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                                              {performanceMetrics.averageDeadlineAdherence}%
                                            </p>
                                          </div>
                                          <Target className="h-8 w-8 text-orange-500" />
                                        </div>
                                      </CardContent>
                                    </Card>
                                  </div>

                                  <div className="grid lg:grid-cols-2 gap-6">
                                    {/* Top Performers */}
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <Award className="h-5 w-5 text-yellow-500" />
                                          Top Performers
                                        </CardTitle>
                                        <CardDescription>Authors with highest productivity this month</CardDescription>
                                      </CardHeader>
                                      <CardContent>
                                        <div className="space-y-4">
                                          {performanceMetrics.topPerformers.length > 0 ? (
                                            performanceMetrics.topPerformers.map((performer, index) => (
                                              <div key={performer.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                                                <div className="flex items-center gap-3">
                                                  <div className={`w-8 h-8 rounded-full flex items-center justify-center text-white font-bold text-sm ${
                                                    index === 0 ? 'bg-yellow-500' : index === 1 ? 'bg-gray-400' : index === 2 ? 'bg-amber-600' : 'bg-primary/60'
                                                  }`}>
                                                    {index + 1}
                                                  </div>
                                                  <div>
                                                    <p className="font-medium text-sm">{performer.name}</p>
                                                    <p className="text-xs text-muted-foreground">{performer.wordsThisMonth.toLocaleString()} words</p>
                                                  </div>
                                                </div>
                                                <div className="flex items-center gap-2">
                                                  <Badge variant="outline" className={
                                                    performer.trend === 'up' ? 'text-green-600 border-green-600' :
                                                    performer.trend === 'down' ? 'text-red-600 border-red-600' : 'text-gray-600 border-gray-600'
                                                  }>
                                                    {performer.trend === 'up' ? <TrendingUp className="h-3 w-3 mr-1" /> : 
                                                     performer.trend === 'down' ? <TrendingUp className="h-3 w-3 mr-1 rotate-180" /> : null}
                                                    {performer.qualityScore}%
                                                  </Badge>
                                                </div>
                                              </div>
                                            ))
                                          ) : (
                                            <p className="text-center text-muted-foreground py-4">No performance data available</p>
                                          )}
                                        </div>
                                      </CardContent>
                                    </Card>

                                    {/* Category Breakdown */}
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <BarChart3 className="h-5 w-5" />
                                          Content Categories
                                        </CardTitle>
                                        <CardDescription>Distribution of published content by category</CardDescription>
                                      </CardHeader>
                                      <CardContent>
                                        <div className="space-y-4">
                                          {performanceMetrics.categoryBreakdown.map((cat, index) => (
                                            <div key={index} className="space-y-2">
                                              <div className="flex justify-between text-sm">
                                                <span className="font-medium">{cat.category}</span>
                                                <span className="text-muted-foreground">{cat.count} books ({cat.percentage}%)</span>
                                              </div>
                                              <Progress value={cat.percentage} className="h-2" />
                                            </div>
                                          ))}
                                        </div>
                                      </CardContent>
                                    </Card>
                                  </div>

                                  {/* Weekly Activity */}
                                  <Card>
                                    <CardHeader>
                                      <CardTitle className="flex items-center gap-2">
                                        <Activity className="h-5 w-5" />
                                        Weekly Activity
                                      </CardTitle>
                                      <CardDescription>Words written and chapters completed per week</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                      <div className="flex items-end justify-between h-40 gap-4">
                                        {performanceMetrics.weeklyActivity.map((week, index) => (
                                          <div key={index} className="flex-1 flex flex-col items-center gap-2">
                                            <div className="flex gap-1 items-end h-28 w-full justify-center">
                                              <div 
                                                className="w-6 bg-primary/70 rounded-t"
                                                style={{ height: `${(week.words / 25000) * 100}%` }}
                                                title={`${week.words.toLocaleString()} words`}
                                              />
                                              <div 
                                                className="w-6 bg-green-500/70 rounded-t"
                                                style={{ height: `${(week.chapters / 8) * 100}%` }}
                                                title={`${week.chapters} chapters`}
                                              />
                                            </div>
                                            <span className="text-xs text-muted-foreground">{week.week}</span>
                                          </div>
                                        ))}
                                      </div>
                                      <div className="flex justify-center gap-6 mt-4 text-sm">
                                        <div className="flex items-center gap-2">
                                          <div className="w-3 h-3 bg-primary/70 rounded" />
                                          <span className="text-muted-foreground">Words Written</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                          <div className="w-3 h-3 bg-green-500/70 rounded" />
                                          <span className="text-muted-foreground">Chapters Completed</span>
                                        </div>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </TabsContent>

                                <TabsContent value="collaboration" className="space-y-6">
                                  {/* Active Sessions Overview */}
                                  <div className="grid md:grid-cols-3 gap-4">
                                    <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200">
                                      <CardContent className="p-4 text-center">
                                        <Activity className="h-8 w-8 text-green-500 mx-auto mb-2" />
                                        <p className="text-2xl font-bold text-green-700 dark:text-green-300">
                                          {collaborationSessions.filter(s => s.status === 'active').length}
                                        </p>
                                        <p className="text-sm text-green-600 dark:text-green-400">Active Sessions</p>
                                      </CardContent>
                                    </Card>
                                    <Card className="bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-900/20 dark:to-orange-800/20 border-orange-200">
                                      <CardContent className="p-4 text-center">
                                        <Lock className="h-8 w-8 text-orange-500 mx-auto mb-2" />
                                        <p className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                                          {chapterLocks.filter(l => l.status === 'active').length}
                                        </p>
                                        <p className="text-sm text-orange-600 dark:text-orange-400">Chapters Locked</p>
                                      </CardContent>
                                    </Card>
                                    <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200">
                                      <CardContent className="p-4 text-center">
                                        <Edit className="h-8 w-8 text-blue-500 mx-auto mb-2" />
                                        <p className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                                          {collaborationSessions.reduce((sum, s) => sum + s.totalEdits, 0)}
                                        </p>
                                        <p className="text-sm text-blue-600 dark:text-blue-400">Total Edits Today</p>
                                      </CardContent>
                                    </Card>
                                  </div>

                                  <div className="grid lg:grid-cols-2 gap-6">
                                    {/* Active Collaboration Sessions */}
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <GitBranch className="h-5 w-5" />
                                          Collaboration Sessions
                                        </CardTitle>
                                        <CardDescription>Currently active collaborative projects</CardDescription>
                                      </CardHeader>
                                      <CardContent>
                                        <div className="space-y-4">
                                          {collaborationSessions.map((session) => (
                                            <div key={session.id} className="p-4 rounded-lg border bg-card">
                                              <div className="flex items-start justify-between mb-3">
                                                <div>
                                                  <h4 className="font-medium">{session.bookTitle}</h4>
                                                  <div className="flex items-center gap-2 mt-1">
                                                    <Users className="h-3 w-3 text-muted-foreground" />
                                                    <span className="text-xs text-muted-foreground">
                                                      {session.participants.join(', ')}
                                                    </span>
                                                  </div>
                                                </div>
                                                <Badge className={
                                                  session.status === 'active' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100' :
                                                  session.status === 'paused' ? 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100' :
                                                  'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100'
                                                }>
                                                  {session.status === 'active' && <Zap className="h-3 w-3 mr-1" />}
                                                  {session.status.charAt(0).toUpperCase() + session.status.slice(1)}
                                                </Badge>
                                              </div>
                                              <div className="grid grid-cols-3 gap-4 text-sm">
                                                <div>
                                                  <p className="text-muted-foreground">Last Activity</p>
                                                  <p className="font-medium">{formatTimeAgo(session.lastActivity)}</p>
                                                </div>
                                                <div>
                                                  <p className="text-muted-foreground">Locked Chapters</p>
                                                  <p className="font-medium">{session.chaptersLocked}</p>
                                                </div>
                                                <div>
                                                  <p className="text-muted-foreground">Total Edits</p>
                                                  <p className="font-medium">{session.totalEdits}</p>
                                                </div>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </CardContent>
                                    </Card>

                                    {/* Chapter Locks */}
                                    <Card>
                                      <CardHeader>
                                        <CardTitle className="flex items-center gap-2">
                                          <Lock className="h-5 w-5" />
                                          Chapter Locks
                                        </CardTitle>
                                        <CardDescription>Currently locked chapters being edited</CardDescription>
                                      </CardHeader>
                                      <CardContent>
                                        <div className="space-y-3">
                                          {chapterLocks.map((lock) => (
                                            <div key={lock.id} className="flex items-center justify-between p-3 rounded-lg bg-muted/50">
                                              <div className="flex items-center gap-3">
                                                {lock.status === 'active' ? (
                                                  <Lock className="h-5 w-5 text-orange-500" />
                                                ) : lock.status === 'pending_review' ? (
                                                  <Eye className="h-5 w-5 text-blue-500" />
                                                ) : (
                                                  <Unlock className="h-5 w-5 text-green-500" />
                                                )}
                                                <div>
                                                  <p className="font-medium text-sm">{lock.chapterTitle}</p>
                                                  <p className="text-xs text-muted-foreground">{lock.bookTitle}</p>
                                                </div>
                                              </div>
                                              <div className="text-right">
                                                <p className="text-sm font-medium">{lock.lockedBy}</p>
                                                <p className="text-xs text-muted-foreground">{formatTimeAgo(lock.lockedAt)}</p>
                                              </div>
                                            </div>
                                          ))}
                                        </div>
                                      </CardContent>
                                    </Card>
                                  </div>

                                  {/* Recent Edit History */}
                                  <Card>
                                    <CardHeader>
                                      <CardTitle className="flex items-center gap-2">
                                        <RefreshCw className="h-5 w-5" />
                                        Recent Editing Activity
                                      </CardTitle>
                                      <CardDescription>Latest collaborative edits across all projects</CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                      <Table>
                                        <TableHeader>
                                          <TableRow>
                                            <TableHead>Author</TableHead>
                                            <TableHead>Book</TableHead>
                                            <TableHead>Action</TableHead>
                                            <TableHead>Words</TableHead>
                                            <TableHead>Time</TableHead>
                                          </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                          {editHistory.map((edit) => (
                                            <TableRow key={edit.id}>
                                              <TableCell className="font-medium">{edit.authorName}</TableCell>
                                              <TableCell>{edit.bookTitle}</TableCell>
                                              <TableCell className="max-w-xs truncate">{edit.action}</TableCell>
                                              <TableCell>
                                                <span className={edit.wordsChanged >= 0 ? 'text-green-600' : 'text-red-600'}>
                                                  {edit.wordsChanged >= 0 ? '+' : ''}{edit.wordsChanged}
                                                </span>
                                              </TableCell>
                                              <TableCell className="text-muted-foreground">{formatTimeAgo(edit.timestamp)}</TableCell>
                                            </TableRow>
                                          ))}
                                        </TableBody>
                                      </Table>
                                    </CardContent>
                                  </Card>
                                </TabsContent>
                              </Tabs>

                              {/* Edit Author Dialog */}
                              <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                                <DialogContent className="max-w-2xl">
                                  <DialogHeader>
                                    <DialogTitle>Edit Author</DialogTitle>
                                    <DialogDescription>
                                      Update author information, role, and permissions
                                    </DialogDescription>
                                  </DialogHeader>

                                  {selectedAuthor && (
                                    <div className="space-y-6">
                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                          <Label htmlFor="editFirstName">First Name</Label>
                                          <Input
                                            id="editFirstName"
                                            value={selectedAuthor.firstName}
                                            onChange={(e) => setSelectedAuthor(prev => prev ? { ...prev, firstName: e.target.value } : null)}
                                          />
                                        </div>
                                        <div className="space-y-2">
                                          <Label htmlFor="editLastName">Last Name</Label>
                                          <Input
                                            id="editLastName"
                                            value={selectedAuthor.lastName}
                                            onChange={(e) => setSelectedAuthor(prev => prev ? { ...prev, lastName: e.target.value } : null)}
                                          />
                                        </div>
                                      </div>

                                      <div className="space-y-2">
                                        <Label htmlFor="editEmail">Email Address</Label>
                                        <Input
                                          id="editEmail"
                                          type="email"
                                          value={selectedAuthor.email}
                                          onChange={(e) => setSelectedAuthor(prev => prev ? { ...prev, email: e.target.value } : null)}
                                        />
                                      </div>

                                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        <div className="space-y-2">
                                          <Label htmlFor="editRole">Role</Label>
                                          <Select 
                                            value={selectedAuthor.role} 
                                            onValueChange={(value) => setSelectedAuthor(prev => prev ? { ...prev, role: value as any } : null)}
                                          >
                                            <SelectTrigger>
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="author">Author</SelectItem>
                                              <SelectItem value="senior_author">Senior Author</SelectItem>
                                              <SelectItem value="editor">Editor</SelectItem>
                                              <SelectItem value="admin">Admin</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>

                                        <div className="space-y-2">
                                          <Label htmlFor="editStatus">Status</Label>
                                          <Select 
                                            value={selectedAuthor.status} 
                                            onValueChange={(value) => setSelectedAuthor(prev => prev ? { ...prev, status: value as any } : null)}
                                          >
                                            <SelectTrigger>
                                              <SelectValue />
                                            </SelectTrigger>
                                            <SelectContent>
                                              <SelectItem value="active">Active</SelectItem>
                                              <SelectItem value="pending">Pending</SelectItem>
                                              <SelectItem value="suspended">Suspended</SelectItem>
                                              <SelectItem value="inactive">Inactive</SelectItem>
                                            </SelectContent>
                                          </Select>
                                        </div>
                                      </div>

                                      <div className="flex justify-end space-x-2">
                                        <Button variant="outline" onClick={() => setEditDialogOpen(false)}>
                                          Cancel
                                        </Button>
                                        <Button 
                                          onClick={handleUpdateAuthor}
                                          disabled={updateAuthorMutation.isPending}
                                        >
                                          {updateAuthorMutation.isPending ? "Updating..." : "Update Author"}
                                        </Button>
                                      </div>
                                    </div>
                                  )}
                                </DialogContent>
                              </Dialog>
                            </div>
                          </div>
                        );
}
