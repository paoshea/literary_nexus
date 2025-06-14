import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { useToast } from '@/hooks/use-toast';
import { apiRequest } from '@/lib/queryClient';
import { 
  FileText, 
  Clock, 
  CheckCircle, 
  XCircle, 
  AlertCircle, 
  MoreHorizontal, 
  Search, 
  Filter, 
  Eye, 
  MessageSquare, 
  Send,
  Calendar,
  User,
  BookOpen,
  Download,
  Edit,
  Trash2
} from 'lucide-react';

interface Submission {
  id: string;
  bookId: string;
  bookTitle: string;
  authorName: string;
  authorEmail: string;
  submittedAt: string;
  status: 'pending' | 'under_review' | 'revision_requested' | 'approved' | 'rejected';
  stage: number;
  totalStages: number;
  priority: 'low' | 'medium' | 'high';
  genre: string;
  wordCount: number;
  description: string;
  reviewerNotes?: string;
  dueDate?: string;
  estimatedReviewTime: number;
}

interface ReviewAction {
  submissionId: string;
  action: 'approve' | 'request_revision' | 'reject';
  notes: string;
  nextStage?: number;
}

export default function SubmissionWorkflowDashboard() {
  const { toast } = useToast();
  const queryClient = useQueryClient();
  
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [priorityFilter, setPriorityFilter] = useState('all');
  const [sortBy, setSortBy] = useState('submitted_date');
  const [selectedSubmission, setSelectedSubmission] = useState<Submission | null>(null);
  const [isReviewDialogOpen, setIsReviewDialogOpen] = useState(false);
  
  const [reviewForm, setReviewForm] = useState<ReviewAction>({
    submissionId: '',
    action: 'approve',
    notes: '',
    nextStage: undefined
  });

  // Fetch submissions
  const { data: submissions = [], isLoading, error } = useQuery<Submission[]>({
    queryKey: ['/api/submissions', statusFilter, priorityFilter],
  });

  // Review submission mutation
  const reviewSubmissionMutation = useMutation({
    mutationFn: (reviewData: ReviewAction) =>
      apiRequest('POST', `/api/submissions/${reviewData.submissionId}/review`, reviewData),
    onSuccess: () => {
      toast({
        title: "Review Submitted",
        description: "Submission review has been processed successfully.",
      });
      setIsReviewDialogOpen(false);
      setReviewForm({ submissionId: '', action: 'approve', notes: '', nextStage: undefined });
      queryClient.invalidateQueries({ queryKey: ['/api/submissions'] });
    },
    onError: (error: any) => {
      toast({
        title: "Review Failed",
        description: error.message || "Failed to submit review.",
        variant: "destructive",
      });
    },
  });

  // Filter and sort submissions
  const filteredSubmissions = submissions
    .filter(submission => {
      const matchesSearch = submission.bookTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
                           submission.authorName.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesStatus = statusFilter === 'all' || submission.status === statusFilter;
      const matchesPriority = priorityFilter === 'all' || submission.priority === priorityFilter;
      return matchesSearch && matchesStatus && matchesPriority;
    })
    .sort((a, b) => {
      switch (sortBy) {
        case 'submitted_date':
          return new Date(b.submittedAt).getTime() - new Date(a.submittedAt).getTime();
        case 'due_date':
          if (!a.dueDate || !b.dueDate) return 0;
          return new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime();
        case 'priority':
          const priorityOrder = { high: 3, medium: 2, low: 1 };
          return priorityOrder[b.priority] - priorityOrder[a.priority];
        case 'author_name':
          return a.authorName.localeCompare(b.authorName);
        default:
          return 0;
      }
    });

  // Group submissions by status
  const submissionsByStatus = {
    pending: filteredSubmissions.filter(s => s.status === 'pending'),
    under_review: filteredSubmissions.filter(s => s.status === 'under_review'),
    revision_requested: filteredSubmissions.filter(s => s.status === 'revision_requested'),
    approved: filteredSubmissions.filter(s => s.status === 'approved'),
    rejected: filteredSubmissions.filter(s => s.status === 'rejected')
  };

  const getStatusBadgeVariant = (status: string) => {
    switch (status) {
      case 'pending': return 'outline';
      case 'under_review': return 'default';
      case 'revision_requested': return 'destructive';
      case 'approved': return 'default';
      case 'rejected': return 'secondary';
      default: return 'secondary';
    }
  };

  const getPriorityBadgeVariant = (priority: string) => {
    switch (priority) {
      case 'high': return 'destructive';
      case 'medium': return 'default';
      case 'low': return 'secondary';
      default: return 'secondary';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'pending': return <Clock className="h-4 w-4" />;
      case 'under_review': return <Eye className="h-4 w-4" />;
      case 'revision_requested': return <AlertCircle className="h-4 w-4" />;
      case 'approved': return <CheckCircle className="h-4 w-4" />;
      case 'rejected': return <XCircle className="h-4 w-4" />;
      default: return <FileText className="h-4 w-4" />;
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  const formatTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  const openReviewDialog = (submission: Submission) => {
    setSelectedSubmission(submission);
    setReviewForm({
      submissionId: submission.id,
      action: 'approve',
      notes: '',
      nextStage: submission.stage + 1
    });
    setIsReviewDialogOpen(true);
  };

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-center text-muted-foreground">Failed to load submissions. Please try again.</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Submission Workflow</h2>
          <p className="text-muted-foreground">
            Review and manage book submissions from your authors
          </p>
        </div>
        
        <div className="flex gap-2">
          <Button variant="outline" size="sm">
            <Download className="h-4 w-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-5">
        {Object.entries(submissionsByStatus).map(([status, items]) => (
          <Card key={status}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium capitalize">
                {status.replace('_', ' ')}
              </CardTitle>
              {getStatusIcon(status)}
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{items.length}</div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Search and Filters */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <div className="relative">
                <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by book title or author..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-9"
                />
              </div>
            </div>
            
            <div className="flex gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-[140px]">
                  <Filter className="h-4 w-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="under_review">Under Review</SelectItem>
                  <SelectItem value="revision_requested">Needs Revision</SelectItem>
                  <SelectItem value="approved">Approved</SelectItem>
                  <SelectItem value="rejected">Rejected</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={priorityFilter} onValueChange={setPriorityFilter}>
                <SelectTrigger className="w-[120px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Priority</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                  <SelectItem value="medium">Medium</SelectItem>
                  <SelectItem value="low">Low</SelectItem>
                </SelectContent>
              </Select>
              
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-[140px]">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="submitted_date">Submitted Date</SelectItem>
                  <SelectItem value="due_date">Due Date</SelectItem>
                  <SelectItem value="priority">Priority</SelectItem>
                  <SelectItem value="author_name">Author Name</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      <Tabs defaultValue="list" className="space-y-4">
        <TabsList>
          <TabsTrigger value="list">List View</TabsTrigger>
          <TabsTrigger value="kanban">Kanban Board</TabsTrigger>
        </TabsList>

        <TabsContent value="list" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                Submissions ({filteredSubmissions.length})
              </CardTitle>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex items-center justify-center py-8">
                  <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
                </div>
              ) : filteredSubmissions.length === 0 ? (
                <div className="text-center py-8">
                  <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">No submissions found matching your criteria</p>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Book</TableHead>
                        <TableHead>Author</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Priority</TableHead>
                        <TableHead>Stage</TableHead>
                        <TableHead>Submitted</TableHead>
                        <TableHead>Est. Review</TableHead>
                        <TableHead className="w-[50px]"></TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredSubmissions.map((submission) => (
                        <TableRow key={submission.id}>
                          <TableCell>
                            <div className="min-w-0">
                              <p className="font-medium truncate">{submission.bookTitle}</p>
                              <p className="text-sm text-muted-foreground">{submission.genre}</p>
                              <p className="text-xs text-muted-foreground">
                                {submission.wordCount.toLocaleString()} words
                              </p>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-2">
                              <User className="h-4 w-4 text-muted-foreground" />
                              <div className="min-w-0">
                                <p className="font-medium truncate">{submission.authorName}</p>
                                <p className="text-sm text-muted-foreground truncate">{submission.authorEmail}</p>
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getStatusBadgeVariant(submission.status)} className="gap-1">
                              {getStatusIcon(submission.status)}
                              {submission.status.replace('_', ' ')}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <Badge variant={getPriorityBadgeVariant(submission.priority)}>
                              {submission.priority}
                            </Badge>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <div className="text-sm font-medium">
                                {submission.stage}/{submission.totalStages}
                              </div>
                              <div className="w-16 bg-gray-200 rounded-full h-2">
                                <div 
                                  className="bg-blue-600 h-2 rounded-full" 
                                  style={{ width: `${(submission.stage / submission.totalStages) * 100}%` }}
                                />
                              </div>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Calendar className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{formatDate(submission.submittedAt)}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="flex items-center gap-1">
                              <Clock className="h-4 w-4 text-muted-foreground" />
                              <span className="text-sm">{formatTime(submission.estimatedReviewTime)}</span>
                            </div>
                          </TableCell>
                          <TableCell>
                            <DropdownMenu>
                              <DropdownMenuTrigger asChild>
                                <Button variant="ghost" size="sm">
                                  <MoreHorizontal className="h-4 w-4" />
                                </Button>
                              </DropdownMenuTrigger>
                              <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => openReviewDialog(submission)}>
                                  <Eye className="h-4 w-4 mr-2" />
                                  Review
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <MessageSquare className="h-4 w-4 mr-2" />
                                  Add Comment
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <BookOpen className="h-4 w-4 mr-2" />
                                  View Book
                                </DropdownMenuItem>
                                <DropdownMenuItem>
                                  <Edit className="h-4 w-4 mr-2" />
                                  Edit Details
                                </DropdownMenuItem>
                              </DropdownMenuContent>
                            </DropdownMenu>
                          </TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="kanban" className="space-y-4">
          <div className="grid gap-4 md:grid-cols-5">
            {Object.entries(submissionsByStatus).map(([status, items]) => (
              <Card key={status}>
                <CardHeader className="pb-2">
                  <CardTitle className="text-sm font-medium capitalize flex items-center gap-2">
                    {getStatusIcon(status)}
                    {status.replace('_', ' ')} ({items.length})
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  {items.map((submission) => (
                    <Card key={submission.id} className="p-3 cursor-pointer hover:shadow-md transition-shadow">
                      <div className="space-y-2">
                        <div className="font-medium text-sm truncate">{submission.bookTitle}</div>
                        <div className="text-xs text-muted-foreground">{submission.authorName}</div>
                        <div className="flex items-center justify-between">
                          <Badge variant={getPriorityBadgeVariant(submission.priority)} className="text-xs">
                            {submission.priority}
                          </Badge>
                          <span className="text-xs text-muted-foreground">
                            {submission.stage}/{submission.totalStages}
                          </span>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(submission.submittedAt)}
                        </div>
                      </div>
                    </Card>
                  ))}
                </CardContent>
              </Card>
            ))}
          </div>
        </TabsContent>
      </Tabs>

      {/* Review Dialog */}
      <Dialog open={isReviewDialogOpen} onOpenChange={setIsReviewDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Review Submission</DialogTitle>
            <DialogDescription>
              {selectedSubmission && `Review "${selectedSubmission.bookTitle}" by ${selectedSubmission.authorName}`}
            </DialogDescription>
          </DialogHeader>
          
          {selectedSubmission && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Book Details</Label>
                <div className="p-3 bg-muted rounded-lg space-y-1">
                  <p className="font-medium">{selectedSubmission.bookTitle}</p>
                  <p className="text-sm text-muted-foreground">{selectedSubmission.genre}</p>
                  <p className="text-sm text-muted-foreground">
                    {selectedSubmission.wordCount.toLocaleString()} words
                  </p>
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label>Description</Label>
                <div className="p-3 bg-muted rounded-lg">
                  <p className="text-sm">{selectedSubmission.description}</p>
                </div>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="action">Review Action</Label>
                <Select value={reviewForm.action} onValueChange={(value: 'approve' | 'request_revision' | 'reject') => 
                  setReviewForm(prev => ({ ...prev, action: value }))
                }>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="approve">Approve</SelectItem>
                    <SelectItem value="request_revision">Request Revision</SelectItem>
                    <SelectItem value="reject">Reject</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              
              <div className="grid gap-2">
                <Label htmlFor="notes">Review Notes</Label>
                <Textarea
                  id="notes"
                  placeholder="Add your review comments and feedback..."
                  value={reviewForm.notes}
                  onChange={(e) => setReviewForm(prev => ({ ...prev, notes: e.target.value }))}
                  rows={4}
                />
              </div>
            </div>
          )}
          
          <div className="flex justify-end gap-2">
            <Button variant="outline" onClick={() => setIsReviewDialogOpen(false)}>
              Cancel
            </Button>
            <Button 
              onClick={() => reviewSubmissionMutation.mutate(reviewForm)}
              disabled={!reviewForm.notes || reviewSubmissionMutation.isPending}
            >
              {reviewSubmissionMutation.isPending ? 'Submitting...' : 'Submit Review'}
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}