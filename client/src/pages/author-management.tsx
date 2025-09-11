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
                        Activity
} from "lucide-react";

export default function AuthorManagement() {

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

                      export default function AuthorManagementPage() {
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
                                  <Card>
                                    <CardHeader>
                                      <CardTitle>Performance Analytics</CardTitle>
                                      <CardDescription>
                                        Track author productivity and collaboration metrics
                                      </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                      <div className="text-center py-8">
                                        <BarChart3 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                                          Performance Analytics
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400">
                                          Detailed performance tracking and analytics coming soon
                                        </p>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </TabsContent>

                                <TabsContent value="collaboration" className="space-y-6">
                                  <Card>
                                    <CardHeader>
                                      <CardTitle>Collaboration Overview</CardTitle>
                                      <CardDescription>
                                        Monitor active collaborations and team dynamics
                                      </CardDescription>
                                    </CardHeader>
                                    <CardContent>
                                      <div className="text-center py-8">
                                        <Activity className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                                          Collaboration Tools
                                        </h3>
                                        <p className="text-gray-600 dark:text-gray-400">
                                          Advanced collaboration monitoring and management tools coming soon
                                        </p>
                                      </div>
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
