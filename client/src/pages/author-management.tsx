import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import {
  Users,
  UserPlus,
  BookOpen,
  TrendingUp,
  Mail,
  Settings,
  Search,
  Filter,
  MoreVertical,
  Eye,
  Edit,
  Trash2,
  DollarSign,
  BarChart3,
  Clock,
  CheckCircle,
  AlertCircle
} from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useAuth } from "@/hooks/useAuth";

export default function AuthorManagement() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [searchTerm, setSearchTerm] = useState("");
  const [filterRole, setFilterRole] = useState("all");
  const [inviteDialogOpen, setInviteDialogOpen] = useState(false);

  // Fetch organization authors
  const { data: authors = [], isLoading: authorsLoading } = useQuery({
    queryKey: ["/api/organization/authors"],
  });

  // Fetch organization stats
  const { data: orgStats } = useQuery({
    queryKey: ["/api/organization/stats"],
  });

  // Fetch author performance data
  const { data: authorMetrics = [] } = useQuery({
    queryKey: ["/api/organization/author-metrics"],
  });

  // Invite author mutation
  const inviteAuthorMutation = useMutation({
    mutationFn: async (data: { email: string; role: string; message?: string }) => {
      return apiRequest("POST", "/api/organization/invite-author", data);
    },
    onSuccess: () => {
      toast({
        title: "Author Invited",
        description: "Invitation sent successfully",
      });
      setInviteDialogOpen(false);
      queryClient.invalidateQueries({ queryKey: ["/api/organization/authors"] });
    },
    onError: (error) => {
      toast({
        title: "Invitation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Update author role mutation
  const updateAuthorMutation = useMutation({
    mutationFn: async (data: { userId: string; role: string; permissions?: any }) => {
      return apiRequest("PATCH", "/api/organization/author-role", data);
    },
    onSuccess: () => {
      toast({
        title: "Author Updated",
        description: "Author role updated successfully",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/organization/authors"] });
    },
    onError: (error) => {
      toast({
        title: "Update Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Remove author mutation
  const removeAuthorMutation = useMutation({
    mutationFn: async (userId: string) => {
      return apiRequest("DELETE", `/api/organization/authors/${userId}`);
    },
    onSuccess: () => {
      toast({
        title: "Author Removed",
        description: "Author removed from organization",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/organization/authors"] });
    },
    onError: (error) => {
      toast({
        title: "Removal Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Filter authors based on search and role
  const filteredAuthors = authors.filter((author: any) => {
    const matchesSearch = 
      author.firstName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      author.lastName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      author.email?.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesRole = filterRole === "all" || author.role === filterRole;
    
    return matchesSearch && matchesRole;
  });

  const getAuthorMetrics = (authorId: string) => {
    return authorMetrics.find((metrics: any) => metrics.authorId === authorId) || {};
  };

  const getRoleColor = (role: string) => {
    switch (role) {
      case "owner":
        return "bg-purple-100 text-purple-800";
      case "admin":
        return "bg-blue-100 text-blue-800";
      case "author":
        return "bg-green-100 text-green-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "text-green-600";
      case "pending":
        return "text-yellow-600";
      case "inactive":
        return "text-gray-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="container mx-auto px-6 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold">Author Management</h1>
          <p className="text-muted-foreground">Manage your organization's authors and their performance</p>
        </div>
        <Dialog open={inviteDialogOpen} onOpenChange={setInviteDialogOpen}>
          <DialogTrigger asChild>
            <Button>
              <UserPlus className="h-4 w-4 mr-2" />
              Invite Author
            </Button>
          </DialogTrigger>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Invite New Author</DialogTitle>
            </DialogHeader>
            <form
              onSubmit={(e) => {
                e.preventDefault();
                const formData = new FormData(e.currentTarget);
                inviteAuthorMutation.mutate({
                  email: formData.get("email") as string,
                  role: formData.get("role") as string,
                  message: formData.get("message") as string,
                });
              }}
              className="space-y-4"
            >
              <div>
                <Label htmlFor="email">Email Address</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="author@example.com"
                  required
                />
              </div>
              <div>
                <Label htmlFor="role">Role</Label>
                <Select name="role" defaultValue="author">
                  <SelectTrigger>
                    <SelectValue placeholder="Select role" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="author">Author</SelectItem>
                    <SelectItem value="admin">Admin</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label htmlFor="message">Welcome Message (Optional)</Label>
                <Textarea
                  id="message"
                  name="message"
                  placeholder="Welcome to our publishing organization..."
                  rows={3}
                />
              </div>
              <Button
                type="submit"
                disabled={inviteAuthorMutation.isPending}
                className="w-full"
              >
                {inviteAuthorMutation.isPending ? "Sending..." : "Send Invitation"}
              </Button>
            </form>
          </DialogContent>
        </Dialog>
      </div>

      {/* Stats Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Authors</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orgStats?.totalAuthors || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{orgStats?.newAuthorsThisMonth || 0} this month
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Authors</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orgStats?.activeAuthors || 0}</div>
            <p className="text-xs text-muted-foreground">
              {orgStats?.activeAuthorsPercent || 0}% of total
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books in Progress</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{orgStats?.booksInProgress || 0}</div>
            <p className="text-xs text-muted-foreground">
              Across all authors
            </p>
          </CardContent>
        </Card>
        
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue This Month</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">${orgStats?.monthlyRevenue || 0}</div>
            <p className="text-xs text-muted-foreground">
              +{orgStats?.revenueGrowth || 0}% from last month
            </p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="authors" className="space-y-6">
        <TabsList>
          <TabsTrigger value="authors">Authors</TabsTrigger>
          <TabsTrigger value="performance">Performance</TabsTrigger>
          <TabsTrigger value="analytics">Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="authors" className="space-y-6">
          {/* Search and Filter */}
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search authors by name or email..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <Select value={filterRole} onValueChange={setFilterRole}>
              <SelectTrigger className="w-[180px]">
                <Filter className="h-4 w-4 mr-2" />
                <SelectValue placeholder="Filter by role" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Roles</SelectItem>
                <SelectItem value="owner">Owner</SelectItem>
                <SelectItem value="admin">Admin</SelectItem>
                <SelectItem value="author">Author</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* Authors List */}
          <div className="grid gap-4">
            {authorsLoading ? (
              <div className="text-center py-8">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
                <p className="mt-2 text-muted-foreground">Loading authors...</p>
              </div>
            ) : filteredAuthors.length === 0 ? (
              <Card>
                <CardContent className="text-center py-8">
                  <Users className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">No Authors Found</h3>
                  <p className="text-muted-foreground mb-4">
                    {searchTerm || filterRole !== "all" 
                      ? "No authors match your search criteria." 
                      : "Start building your author network by inviting writers to join your organization."}
                  </p>
                  {!searchTerm && filterRole === "all" && (
                    <Button onClick={() => setInviteDialogOpen(true)}>
                      <UserPlus className="h-4 w-4 mr-2" />
                      Invite Your First Author
                    </Button>
                  )}
                </CardContent>
              </Card>
            ) : (
              filteredAuthors.map((author: any) => {
                const metrics = getAuthorMetrics(author.id);
                return (
                  <Card key={author.id}>
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                          <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                            {author.firstName?.[0] || author.email[0].toUpperCase()}
                          </div>
                          <div>
                            <h3 className="font-semibold text-lg">
                              {author.firstName && author.lastName 
                                ? `${author.firstName} ${author.lastName}`
                                : author.email}
                            </h3>
                            <p className="text-muted-foreground">{author.email}</p>
                            <div className="flex items-center space-x-2 mt-1">
                              <Badge className={getRoleColor(author.role)}>
                                {author.role}
                              </Badge>
                              <Badge
                                variant="outline"
                                className={getStatusColor(author.status || "active")}
                              >
                                {author.status || "active"}
                              </Badge>
                            </div>
                          </div>
                        </div>
                        
                        <div className="flex items-center space-x-6">
                          <div className="text-center">
                            <div className="text-2xl font-bold">{metrics.booksCount || 0}</div>
                            <div className="text-xs text-muted-foreground">Books</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold">{metrics.chaptersCount || 0}</div>
                            <div className="text-xs text-muted-foreground">Chapters</div>
                          </div>
                          <div className="text-center">
                            <div className="text-2xl font-bold">${metrics.revenue || 0}</div>
                            <div className="text-xs text-muted-foreground">Revenue</div>
                          </div>
                          
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button variant="ghost" size="sm">
                                <MoreVertical className="h-4 w-4" />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem>
                                <Eye className="h-4 w-4 mr-2" />
                                View Profile
                              </DropdownMenuItem>
                              <DropdownMenuItem>
                                <Mail className="h-4 w-4 mr-2" />
                                Send Message
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                onClick={() => {
                                  // TODO: Open role edit dialog
                                }}
                              >
                                <Edit className="h-4 w-4 mr-2" />
                                Edit Role
                              </DropdownMenuItem>
                              {author.role !== "owner" && (
                                <DropdownMenuItem
                                  className="text-red-600"
                                  onClick={() => {
                                    if (confirm("Are you sure you want to remove this author?")) {
                                      removeAuthorMutation.mutate(author.id);
                                    }
                                  }}
                                >
                                  <Trash2 className="h-4 w-4 mr-2" />
                                  Remove Author
                                </DropdownMenuItem>
                              )}
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                      </div>
                      
                      {/* Author Activity Summary */}
                      <div className="mt-4 pt-4 border-t">
                        <div className="flex items-center justify-between text-sm text-muted-foreground">
                          <div className="flex items-center space-x-4">
                            <span className="flex items-center">
                              <Clock className="h-4 w-4 mr-1" />
                              Joined {new Date(author.joinedAt).toLocaleDateString()}
                            </span>
                            <span className="flex items-center">
                              <BarChart3 className="h-4 w-4 mr-1" />
                              Last active {metrics.lastActive || "Recently"}
                            </span>
                          </div>
                          <div className="flex items-center space-x-2">
                            {metrics.hasActiveBooks && (
                              <Badge variant="outline" className="text-green-600 border-green-600">
                                <TrendingUp className="h-3 w-3 mr-1" />
                                Active
                              </Badge>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })
            )}
          </div>
        </TabsContent>

        <TabsContent value="performance" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Author Performance Overview</CardTitle>
              <p className="text-muted-foreground">
                Track your authors' productivity and engagement metrics
              </p>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <BarChart3 className="h-12 w-12 mx-auto mb-4" />
                <p>Performance analytics will be displayed here</p>
                <p className="text-sm">Track author productivity, book success rates, and engagement metrics</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle>Organization Analytics</CardTitle>
              <p className="text-muted-foreground">
                Detailed insights into your organization's performance
              </p>
            </CardHeader>
            <CardContent>
              <div className="text-center py-8 text-muted-foreground">
                <TrendingUp className="h-12 w-12 mx-auto mb-4" />
                <p>Advanced analytics dashboard coming soon</p>
                <p className="text-sm">Revenue trends, author retention, and publication success rates</p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}