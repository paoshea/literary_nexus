import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { Textarea } from "@/components/ui/textarea";
import { 
  AlertCircle, 
  CheckCircle, 
  Clock, 
  Eye, 
  FileText,
  Send,
  BookOpen,
  User,
  Calendar,
  MessageSquare
} from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";

export default function BookSubmission() {
  const { toast } = useToast();
  const [selectedBook, setSelectedBook] = useState<any>(null);
  const [submissionMessage, setSubmissionMessage] = useState("");

  // Fetch user's books that can be submitted
  const { data: books, isLoading: booksLoading } = useQuery<any[]>({
    queryKey: ["/api/author/books"],
  });

  // Fetch submission history
  const { data: submissions, isLoading: submissionsLoading } = useQuery<any[]>({
    queryKey: ["/api/submissions/history"],
  });

  const submitBookMutation = useMutation({
    mutationFn: async (data: { bookId: number; message: string }) => {
      const response = await apiRequest("POST", `/api/books/${data.bookId}/submit`, {
        message: data.message
      });
      return response.json();
    },
    onSuccess: () => {
      toast({
        title: "Book Submitted",
        description: "Your book has been submitted for review successfully.",
      });
      setSelectedBook(null);
      setSubmissionMessage("");
      queryClient.invalidateQueries({ queryKey: ["/api/author/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/submissions/history"] });
    },
    onError: () => {
      toast({
        title: "Submission Failed",
        description: "Failed to submit book for review. Please try again.",
        variant: "destructive",
      });
    },
  });

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Draft": return "bg-gray-100 text-gray-700";
      case "Ready": return "bg-blue-100 text-blue-700";
      case "Submitted": return "bg-yellow-100 text-yellow-700";
      case "Under Review": return "bg-orange-100 text-orange-700";
      case "Approved": return "bg-green-100 text-green-700";
      case "Rejected": return "bg-red-100 text-red-700";
      case "Published": return "bg-purple-100 text-purple-700";
      case "Archived": return "bg-gray-100 text-gray-500";
      default: return "bg-gray-100 text-gray-700";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "Draft": return <FileText className="w-4 h-4" />;
      case "Ready": return <CheckCircle className="w-4 h-4" />;
      case "Submitted": return <Send className="w-4 h-4" />;
      case "Under Review": return <Eye className="w-4 h-4" />;
      case "Approved": return <CheckCircle className="w-4 h-4" />;
      case "Rejected": return <AlertCircle className="w-4 h-4" />;
      case "Published": return <BookOpen className="w-4 h-4" />;
      case "Archived": return <FileText className="w-4 h-4" />;
      default: return <Clock className="w-4 h-4" />;
    }
  };

  const canSubmitBook = (book: any) => {
    return book.status === "Ready" || book.status === "Draft";
  };

  const handleSubmit = () => {
    if (!selectedBook) return;
    
    submitBookMutation.mutate({
      bookId: selectedBook.id,
      message: submissionMessage
    });
  };

  if (booksLoading || submissionsLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="animate-pulse space-y-6">
          <div className="h-8 bg-gray-200 rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-48 bg-gray-200 rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const readyBooks = books?.filter(canSubmitBook) || [];
  const submittedBooks = books?.filter((book: any) => !canSubmitBook(book)) || [];

  return (
    <div className="container mx-auto p-6 space-y-8">
      <div className="space-y-2">
        <h1 className="text-3xl font-bold">Book Submission</h1>
        <p className="text-muted-foreground">
          Submit your completed books for review and potential publication
        </p>
      </div>

      {/* Ready to Submit Section */}
      <section className="space-y-4">
        <div className="flex items-center space-x-2">
          <Send className="w-5 h-5" />
          <h2 className="text-xl font-semibold">Ready to Submit</h2>
        </div>
        
        {readyBooks.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <FileText className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">No books ready for submission</h3>
              <p className="text-muted-foreground">
                Complete your book chapters and set status to "Ready" to submit for review.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {readyBooks.map((book: any) => (
              <Card key={book.id} className="hover:shadow-md transition-shadow">
                <CardHeader className="pb-3">
                  <div className="flex items-center justify-between">
                    <Badge className={getStatusColor(book.status)}>
                      {getStatusIcon(book.status)}
                      <span className="ml-1">{book.status}</span>
                    </Badge>
                  </div>
                  <CardTitle className="text-lg">{book.title}</CardTitle>
                  <CardDescription>{book.description || "No description provided"}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center text-sm text-muted-foreground space-x-4">
                    <div className="flex items-center space-x-1">
                      <User className="w-4 h-4" />
                      <span>{book.author}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <FileText className="w-4 h-4" />
                      <span>{book.chapterCount || 0} chapters</span>
                    </div>
                  </div>
                  
                  <Dialog>
                    <DialogTrigger asChild>
                      <Button 
                        className="w-full" 
                        onClick={() => setSelectedBook(book)}
                      >
                        <Send className="w-4 h-4 mr-2" />
                        Submit for Review
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                      <DialogHeader>
                        <DialogTitle>Submit "{book.title}" for Review</DialogTitle>
                        <DialogDescription>
                          Your book will be reviewed by our editorial team. Please include any additional 
                          information or notes for the reviewers.
                        </DialogDescription>
                      </DialogHeader>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <Label htmlFor="submission-message">Message to Reviewers (Optional)</Label>
                          <Textarea
                            id="submission-message"
                            placeholder="Any additional context, notes, or special considerations for the review team..."
                            value={submissionMessage}
                            onChange={(e) => setSubmissionMessage(e.target.value)}
                            rows={4}
                          />
                        </div>
                        <div className="flex space-x-2">
                          <Button
                            onClick={handleSubmit}
                            disabled={submitBookMutation.isPending}
                            className="flex-1"
                          >
                            {submitBookMutation.isPending ? "Submitting..." : "Submit Book"}
                          </Button>
                          <DialogTrigger asChild>
                            <Button variant="outline" className="flex-1">
                              Cancel
                            </Button>
                          </DialogTrigger>
                        </div>
                      </div>
                    </DialogContent>
                  </Dialog>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Submission Status Section */}
      <section className="space-y-4">
        <div className="flex items-center space-x-2">
          <Eye className="w-5 h-5" />
          <h2 className="text-xl font-semibold">Submission Status</h2>
        </div>
        
        {submittedBooks.length === 0 ? (
          <Card>
            <CardContent className="p-6 text-center">
              <Clock className="w-12 h-12 mx-auto text-gray-400 mb-4" />
              <h3 className="text-lg font-medium mb-2">No submitted books</h3>
              <p className="text-muted-foreground">
                Books you submit for review will appear here with their status updates.
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {submittedBooks.map((book: any) => (
              <Card key={book.id}>
                <CardContent className="p-6">
                  <div className="flex items-start justify-between">
                    <div className="space-y-2 flex-1">
                      <div className="flex items-center space-x-3">
                        <h3 className="text-lg font-medium">{book.title}</h3>
                        <Badge className={getStatusColor(book.status)}>
                          {getStatusIcon(book.status)}
                          <span className="ml-1">{book.status}</span>
                        </Badge>
                      </div>
                      
                      <div className="flex items-center text-sm text-muted-foreground space-x-4">
                        <div className="flex items-center space-x-1">
                          <Calendar className="w-4 h-4" />
                          <span>
                            Submitted {book.submittedAt ? 
                              new Date(book.submittedAt).toLocaleDateString() : 
                              "Unknown"
                            }
                          </span>
                        </div>
                        {book.reviewerUserId && (
                          <div className="flex items-center space-x-1">
                            <User className="w-4 h-4" />
                            <span>Reviewer assigned</span>
                          </div>
                        )}
                      </div>
                      
                      {book.reviewComments && (
                        <div className="mt-3 p-3 bg-gray-50 rounded-lg">
                          <div className="flex items-center space-x-2 mb-2">
                            <MessageSquare className="w-4 h-4 text-gray-600" />
                            <span className="text-sm font-medium text-gray-700">Reviewer Comments</span>
                          </div>
                          <p className="text-sm text-gray-600">{book.reviewComments}</p>
                        </div>
                      )}
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </section>

      {/* Recent Submission History */}
      {submissions && submissions.length > 0 && (
        <section className="space-y-4">
          <div className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <h2 className="text-xl font-semibold">Recent Activity</h2>
          </div>
          
          <Card>
            <CardContent className="p-0">
              <div className="divide-y">
                {submissions.slice(0, 5).map((activity: any, index: number) => (
                  <div key={index} className="p-4 flex items-center space-x-3">
                    <div className={`p-2 rounded-full ${getStatusColor(activity.status)}`}>
                      {getStatusIcon(activity.status)}
                    </div>
                    <div className="flex-1">
                      <p className="text-sm font-medium">{activity.action}</p>
                      <p className="text-xs text-muted-foreground">
                        {new Date(activity.timestamp).toLocaleString()}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </section>
      )}
    </div>
  );
}