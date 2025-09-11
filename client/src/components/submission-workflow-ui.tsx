import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { format } from "date-fns";
import { Link } from "wouter";
import { 
  BookOpen, 
  Send,
  CheckCircle,
  XCircle,
  Clock,
  Edit2 as Edit,
  Eye,
  MessageSquare,
  FileText,
  Calendar,
  User
} from "lucide-react";

interface Book {
  id: number;
  title: string;
  description?: string;
  status: string;
  submissionDate?: string;
  reviewStartDate?: string;
  reviewEndDate?: string;
  publishDate?: string;
  reviewerUserId?: string;
  reviewComments?: string;
  createdAt: string;
  updatedAt: string;
  author: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
  reviewer?: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
  chapterCount?: number;
}

interface SubmissionHistory {
  id: number;
  bookId: number;
  status: string;
  comments?: string;
  reviewerUserId?: string;
  createdAt: string;
  reviewer?: {
    id: string;
    firstName?: string;
    lastName?: string;
    email: string;
  };
}

export function SubmissionWorkflowUI() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedBook, setSelectedBook] = useState<Book | null>(null);
  const [submissionComments, setSubmissionComments] = useState("");
  const [showSubmissionDialog, setShowSubmissionDialog] = useState(false);

  // Get author's books
  const { data: authorBooks = [], isLoading: booksLoading } = useQuery<Book[]>({
    queryKey: ["/api/author/books"],
    enabled: user?.isAuthor === true,
  });

  // Get submission history for selected book
  const { data: submissionHistory = [] } = useQuery<SubmissionHistory[]>({
    queryKey: ["/api/books", selectedBook?.id, "submission-history"],
    enabled: !!selectedBook?.id,
  });

  const submitForReviewMutation = useMutation({
    mutationFn: (bookId: number) =>
      apiRequest("POST", `/api/books/${bookId}/submit`, { comments: submissionComments }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      setShowSubmissionDialog(false);
      setSubmissionComments("");
      toast({
        title: "Book Submitted",
        description: "Your book has been submitted for review.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Submission Failed",
        description: error.message || "Failed to submit book for review",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status.toLowerCase()) {
      case "draft":
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
      case "ready":
        return "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300";
      case "submitted":
        return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300";
      case "under_review":
        return "bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300";
      case "approved":
        return "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300";
      case "rejected":
        return "bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300";
      case "published":
        return "bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300";
      case "revision_needed":
        return "bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300";
      default:
        return "bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-300";
    }
  };

  const getStatusProgress = (status: string) => {
    const statusOrder = ["draft", "ready", "submitted", "under_review", "approved", "published"];
    const currentIndex = statusOrder.indexOf(status.toLowerCase());
    return currentIndex >= 0 ? ((currentIndex + 1) / statusOrder.length) * 100 : 0;
  };

  const getStatusIcon = (status: string) => {
    switch (status.toLowerCase()) {
      case "submitted":
        return <Send className="w-4 h-4" />;
      case "under_review":
        return <Eye className="w-4 h-4" />;
      case "approved":
        return <CheckCircle className="w-4 h-4" />;
      case "rejected":
      case "revision_needed":
        return <XCircle className="w-4 h-4" />;
      case "published":
        return <BookOpen className="w-4 h-4" />;
      default:
        return <Clock className="w-4 h-4" />;
    }
  };

  const getUserDisplayName = (user: any) => {
    if (!user) return "Unknown";
    if (user.firstName || user.lastName) {
      return `${user.firstName || ""} ${user.lastName || ""}`.trim();
    }
    return user.email.split("@")[0];
  };

  const canSubmitForReview = (book: Book) => {
    return book.status === "ready" && book.chapterCount && book.chapterCount > 0;
  };

  if (booksLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Submission Workflow</h2>
        <p className="text-gray-600 dark:text-gray-400">Track your book submissions and review status</p>
      </div>

      {authorBooks.length === 0 ? (
        <Card>
          <CardContent className="text-center py-8">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
              No Books Yet
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-4">
              Create your first book to start the submission process.
            </p>
            <Link href="/book-editor">
              <Button>
                <BookOpen className="w-4 h-4 mr-2" />
                Create Book
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6">
          {(authorBooks as Book[]).map((book) => (
            <Card key={book.id} className="hover:shadow-md transition-shadow">
              <CardHeader className="pb-4">
                <div className="flex justify-between items-start">
                  <div className="space-y-2 flex-1">
                    <CardTitle className="text-xl">{book.title}</CardTitle>
                    {book.description && (
                      <p className="text-gray-600 dark:text-gray-400 text-sm">
                        {book.description}
                      </p>
                    )}
                    <div className="flex items-center space-x-4 text-sm text-gray-600 dark:text-gray-400">
                      <div className="flex items-center">
                        <FileText className="w-4 h-4 mr-1" />
                        {book.chapterCount || 0} chapters
                      </div>
                      <div className="flex items-center">
                        <Calendar className="w-4 h-4 mr-1" />
                        Created {format(new Date(book.createdAt), "MMM dd, yyyy")}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center space-x-3">
                    <Badge className={getStatusColor(book.status)}>
                      <div className="flex items-center space-x-1">
                        {getStatusIcon(book.status)}
                        <span className="capitalize">{book.status.replace("_", " ")}</span>
                      </div>
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              
              <CardContent className="space-y-4">
                {/* Progress Bar */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span className="text-gray-600 dark:text-gray-400">Submission Progress</span>
                    <span className="text-gray-600 dark:text-gray-400">
                      {Math.round(getStatusProgress(book.status))}%
                    </span>
                  </div>
                  <Progress value={getStatusProgress(book.status)} className="h-2" />
                </div>

                {/* Status Details */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  {book.submissionDate && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Submitted:</span>
                      <span className="ml-2 font-medium">
                        {format(new Date(book.submissionDate), "MMM dd, yyyy")}
                      </span>
                    </div>
                  )}
                  {book.reviewer && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Reviewer:</span>
                      <span className="ml-2 font-medium">
                        {getUserDisplayName(book.reviewer)}
                      </span>
                    </div>
                  )}
                  {book.reviewStartDate && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Review Started:</span>
                      <span className="ml-2 font-medium">
                        {format(new Date(book.reviewStartDate), "MMM dd, yyyy")}
                      </span>
                    </div>
                  )}
                  {book.publishDate && (
                    <div>
                      <span className="text-gray-600 dark:text-gray-400">Published:</span>
                      <span className="ml-2 font-medium">
                        {format(new Date(book.publishDate), "MMM dd, yyyy")}
                      </span>
                    </div>
                  )}
                </div>

                {/* Review Comments */}
                {book.reviewComments && (
                  <div className="p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <MessageSquare className="w-4 h-4 text-gray-600" />
                      <span className="font-medium text-sm">Review Comments</span>
                    </div>
                    <p className="text-sm text-gray-700 dark:text-gray-300">
                      {book.reviewComments}
                    </p>
                  </div>
                )}

                {/* Actions */}
                <div className="flex justify-between items-center pt-2">
                  <div className="flex gap-2">
                    <Link href={`/book-editor/${book.id}`}>
                      <Button
                        variant="outline"
                        size="sm"
                      >
                        <Edit className="w-4 h-4 mr-2" />
                        Edit Book
                      </Button>
                    </Link>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setSelectedBook(book)}
                    >
                      <Eye className="w-4 h-4 mr-2" />
                      View History
                    </Button>
                  </div>
                  
                  {canSubmitForReview(book) && (
                    <Dialog open={showSubmissionDialog} onOpenChange={setShowSubmissionDialog}>
                      <DialogTrigger asChild>
                        <Button size="sm">
                          <Send className="w-4 h-4 mr-2" />
                          Submit for Review
                        </Button>
                      </DialogTrigger>
                      <DialogContent className="max-w-md">
                        <DialogHeader>
                          <DialogTitle>Submit Book for Review</DialogTitle>
                        </DialogHeader>
                        <div className="space-y-4">
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            You're about to submit "{book.title}" for review. Add any comments for the reviewer.
                          </p>
                          <div className="space-y-2">
                            <Label htmlFor="comments">Comments (Optional)</Label>
                            <Textarea
                              id="comments"
                              placeholder="Any additional information for the reviewer..."
                              value={submissionComments}
                              onChange={(e) => setSubmissionComments(e.target.value)}
                              rows={3}
                            />
                          </div>
                          <div className="flex justify-end space-x-3">
                            <Button 
                              variant="outline" 
                              onClick={() => {
                                setShowSubmissionDialog(false);
                                setSubmissionComments("");
                              }}
                            >
                              Cancel
                            </Button>
                            <Button 
                              onClick={() => submitForReviewMutation.mutate(book.id)}
                              disabled={submitForReviewMutation.isPending}
                            >
                              {submitForReviewMutation.isPending ? "Submitting..." : "Submit"}
                            </Button>
                          </div>
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Submission History Dialog */}
      {selectedBook && (
        <Dialog open={!!selectedBook} onOpenChange={() => setSelectedBook(null)}>
          <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Submission History - {selectedBook.title}</DialogTitle>
            </DialogHeader>
            
            <div className="space-y-4">
              {submissionHistory.length === 0 ? (
                <div className="text-center py-8">
                  <Clock className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    No submission history yet
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  {(submissionHistory as SubmissionHistory[]).map((entry) => (
                    <div key={entry.id} className="border-l-4 border-gray-200 dark:border-gray-700 pl-4 py-3">
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          {getStatusIcon(entry.status)}
                          <span className="font-medium capitalize">
                            {entry.status.replace("_", " ")}
                          </span>
                        </div>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          {format(new Date(entry.createdAt), "MMM dd, yyyy 'at' HH:mm")}
                        </span>
                      </div>
                      
                      {entry.reviewer && (
                        <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400 mb-2">
                          <User className="w-3 h-3" />
                          <span>Reviewed by {getUserDisplayName(entry.reviewer)}</span>
                        </div>
                      )}
                      
                      {entry.comments && (
                        <p className="text-sm text-gray-700 dark:text-gray-300 bg-gray-50 dark:bg-gray-800 p-2 rounded">
                          {entry.comments}
                        </p>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          </DialogContent>
        </Dialog>
      )}
    </div>
  );
}