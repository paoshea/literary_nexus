import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { 
  Users, 
  UserPlus, 
  Search, 
  Filter, 
  MoreHorizontal, 
  Mail, 
  UserCheck, 
  TrendingUp, 
  BookOpen,
  Star,
  Download
} from 'lucide-react';

interface Author {
  id: string;
  firstName: string;
  lastName: string;
  email: string;
  avatar?: string;
  joinedAt: string;
  status: 'active' | 'inactive' | 'pending';
  booksPublished: number;
  totalRevenue: number;
  monthlyRevenue: number;
  readerCount: number;
  averageRating: number;
  lastActiveAt: string;
  subscriptionTier: string;
  lifetimeMember: boolean;
}

interface AuthorInvitation {
  email: string;
  role: 'author' | 'editor';
  message: string;
}

export default function AuthorManagementDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [sortBy, setSortBy] = useState('revenue');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [inviteForm, setInviteForm] = useState<AuthorInvitation>({
    email: '',
    role: 'author',
    message: ''
  });

  // Fetch organization authors
  const { data: authorsData, isLoading: authorsLoading } = useQuery({
    queryKey: ['/api/organization/authors'],
    enabled: true
  });

  const authors = (authorsData as any)?.authors || [];

  // Add safety check for author data structure
  const safeAuthors = authors.map((author: any) => ({
    ...author,
    firstName: author.firstName || author.name?.split(' ')[0] || '',
    lastName: author.lastName || author.name?.split(' ').slice(1).join(' ') || '',
    status: author.status || 'active',
    booksPublished: author.booksPublished || 0,
    totalRevenue: author.totalRevenue || 0,
    monthlyRevenue: author.monthlyRevenue || 0,
    readerCount: author.readerCount || 0,
    averageRating: author.averageRating || 0,
    joinedAt: author.joinedAt || author.createdAt || new Date().toISOString(),
    lifetimeMember: author.lifetimeMember || false
  }));

  // Invite author mutation
  const inviteAuthorMutation = useMutation({
    mutationFn: (data: AuthorInvitation) => 
      apiRequest('POST', '/api/organization/invite-author', data),
    onSuccess: () => {
      toast({
        title: "Invitation Sent",
        description: "Author invitation has been sent successfully.",
      });
      setInviteForm({ email: '', role: 'author', message: '' });
      queryClient.invalidateQueries({ queryKey: ['/api/organization/authors'] });
    },
    onError: (error: any) => {
      toast({
        title: "Failed to Send Invitation",
        description: error.message || "Failed to send invitation.",
        variant: "destructive",
      });
    },
  });

  // Filter and sort authors
  const filteredAuthors = safeAuthors
    .filter((author: Author) => {
      const fullName = `${author.firstName || ''} ${author.lastName || ''}`.trim();
      const matchesSearch = fullName.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           author.email.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || author.status === statusFilter;
      return matchesSearch && matchesStatus;
    })
    .sort((a: Author, b: Author) => {
      let aValue, bValue;
      switch (sortBy) {
        case 'revenue':
          aValue = a.totalRevenue;
          bValue = b.totalRevenue;
          break;
        case 'books':
          aValue = a.booksPublished;
          bValue = b.booksPublished;
          break;
        case 'rating':
          aValue = a.averageRating;
          bValue = b.averageRating;
          break;
        case 'readers':
          aValue = a.readerCount;
          bValue = b.readerCount;
          break;
        case 'joined':
          aValue = new Date(a.joinedAt).getTime();
          bValue = new Date(b.joinedAt).getTime();
          break;
        default:
          aValue = `${a.firstName || ''} ${a.lastName || ''}`.trim();
          bValue = `${b.firstName || ''} ${b.lastName || ''}`.trim();
      }
      
      if (typeof aValue === 'string') {
        return sortOrder === 'asc' ? aValue.localeCompare(bValue as string) : (bValue as string).localeCompare(aValue);
      }
      return sortOrder === 'asc' ? (aValue as number) - (bValue as number) : (bValue as number) - (aValue as number);
    });

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'active': return 'default';
      case 'inactive': return 'secondary';
      case 'pending': return 'outline';
      default: return 'secondary';
    }
  };

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'USD',
    }).format(amount);
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  if (authorsLoading) {
    return (
      <div className="space-y-6">
        <div className="flex justify-center items-center h-64">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Author Management</h2>
          <p className="text-muted-foreground">
            Manage your organization's authors, track performance, and send invitations.
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Data
          </Button>
          
          <Dialog>
            <DialogTrigger asChild>
              <Button size="sm">
                <UserPlus className="h-4 w-4 mr-2" />
                Invite Author
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Invite New Author</DialogTitle>
                <DialogDescription>
                  Send an invitation to collaborate on your organization.
                </DialogDescription>
              </DialogHeader>
              <div className="space-y-4">
                <div>
                  <Label htmlFor="email">Email Address</Label>
                  <Input
                    id="email"
                    type="email"
                    placeholder="author@example.com"
                    value={inviteForm.email}
                    onChange={(e) => setInviteForm({ ...inviteForm, email: e.target.value })}
                  />
                </div>
                <div>
                  <Label htmlFor="role">Role</Label>
                  <Select value={inviteForm.role} onValueChange={(value: 'author' | 'editor') => setInviteForm({ ...inviteForm, role: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="author">Author</SelectItem>
                      <SelectItem value="editor">Editor</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="message">Personal Message (Optional)</Label>
                  <Textarea
                    id="message"
                    placeholder="Add a personal message to your invitation..."
                    value={inviteForm.message}
                    onChange={(e) => setInviteForm({ ...inviteForm, message: e.target.value })}
                  />
                </div>
                <Button 
                  onClick={() => inviteAuthorMutation.mutate(inviteForm)}
                  className="w-full"
                  disabled={!inviteForm.email || inviteAuthorMutation.isPending}
                >
                  {inviteAuthorMutation.isPending ? 'Sending...' : 'Send Invitation'}
                </Button>
              </div>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search authors by name or email..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[120px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="active">Active</SelectItem>
                  <SelectItem value="inactive">Inactive</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="revenue">Revenue</SelectItem>
                  <SelectItem value="books">Books Published</SelectItem>
                  <SelectItem value="rating">Average Rating</SelectItem>
                  <SelectItem value="readers">Reader Count</SelectItem>
                  <SelectItem value="joined">Join Date</SelectItem>
                </SelectContent>
              </Select>
              
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc')}
              >
                {sortOrder === 'asc' ? '↑' : '↓'}
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Authors Table */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Authors ({filteredAuthors.length})
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="rounded-md border">
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Author</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Books</TableHead>
                  <TableHead>Readers</TableHead>
                  <TableHead>Rating</TableHead>
                  <TableHead>Revenue</TableHead>
                  <TableHead>Joined</TableHead>
                  <TableHead className="w-[50px]"></TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredAuthors.length === 0 ? (
                  <TableRow>
                    <TableCell colSpan={8} className="text-center py-8 text-muted-foreground">
                      No authors found matching your criteria.
                    </TableCell>
                  </TableRow>
                ) : (
                  filteredAuthors.map((author: Author) => (
                    <TableRow key={author.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarImage src={author.avatar} alt={`${author.firstName} ${author.lastName}`} />
                            <AvatarFallback>
                              {(author.firstName?.[0] || '') + (author.lastName?.[0] || '')}
                            </AvatarFallback>
                          </Avatar>
                          <div className="min-w-0">
                            <p className="font-medium truncate">{`${author.firstName || ''} ${author.lastName || ''}`.trim()}</p>
                            <p className="text-sm text-muted-foreground truncate">{author.email}</p>
                            {author.lifetimeMember && (
                              <Badge variant="secondary" className="text-xs mt-1">
                                Lifetime Member
                              </Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant={getStatusBadgeVariant(author.status)}>
                          {author.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <BookOpen className="h-4 w-4 text-muted-foreground" />
                          {author.booksPublished}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Users className="h-4 w-4 text-muted-foreground" />
                          {author.readerCount.toLocaleString()}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Star className="h-4 w-4 text-muted-foreground" />
                          {author.averageRating > 0 ? author.averageRating.toFixed(1) : '—'}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">{formatCurrency(author.totalRevenue)}</p>
                          <p className="text-sm text-muted-foreground">
                            {formatCurrency(author.monthlyRevenue)}/mo
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <p className="text-sm">{formatDate(author.joinedAt)}</p>
                      </TableCell>
                      <TableCell>
                        <Button variant="ghost" size="sm">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))
                )}
              </TableBody>
            </Table>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}