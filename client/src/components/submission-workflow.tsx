import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { CheckCircle, Clock, XCircle, AlertCircle, Send, Eye } from "lucide-react";

interface Book {
  id: number;
  title: string;
  author: string;
  description: string;
  status: string;
  submittedAt?: string;
  reviewedAt?: string;
  publishedAt?: string;
  reviewComments?: string;
  reviewerUserId?: string;
}

interface SubmissionWorkflowProps {
  book: Book;
  userRole: "author" | "publisher";
}

const statusConfig = {
  draft: { label: "Draft", icon: Clock, color: "bg-gray-500" },
  ready_for_submission: { label: "Ready for Submission", icon: CheckCircle, color: "bg-blue-500" },
  submitted: { label: "Submitted", icon: Send, color: "bg-yellow-500" },
  under_review: { label: "Under Review", icon: Eye, color: "bg-orange-500" },
  revision_requested: { label: "Revision Requested", icon: AlertCircle, color: "bg-purple-500" },
  approved: { label: "Approved", icon: CheckCircle, color: "bg-green-500" },
  published: { label: "Published", icon: CheckCircle, color: "bg-emerald-500" },
  rejected: { label: "Rejected", icon: XCircle, color: "bg-red-500" }
};

export function SubmissionWorkflow({ book, userRole }: SubmissionWorkflowProps) {
  const [reviewComments, setReviewComments] = useState("");
  const queryClient = useQueryClient();

  interface SubmissionHistoryEntry {
    status: string;
    timestamp: string;
    comments?: string;
  }
  const { data: submissionHistory } = useQuery<SubmissionHistoryEntry[]>({
    queryKey: [`/api/books/${book.id}/submission-history`],
    enabled: !!book.id
  });

  const submitBookMutation = useMutation({
    mutationFn: () => apiRequest("POST", `/api/books/${book.id}/submit`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: [`/api/books/${book.id}/submission-history`] });
    }
  });

  const reviewBookMutation = useMutation({
    mutationFn: ({ status, comments }: { status: string; comments?: string }) =>
      apiRequest("POST", `/api/books/${book.id}/review`, { status, comments }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/submissions"] });
      queryClient.invalidateQueries({ queryKey: [`/api/books/${book.id}/submission-history`] });
      setReviewComments("");
    }
  });

  const handleSubmit = () => {
    submitBookMutation.mutate();
  };

  const handleReview = (status: string) => {
    reviewBookMutation.mutate({ 
      status, 
      comments: reviewComments || undefined 
    });
  };

  const currentStatus = statusConfig[book.status as keyof typeof statusConfig];
  const StatusIcon = currentStatus?.icon || Clock;

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <StatusIcon className="h-5 w-5" />
            Submission Status
          </CardTitle>
          <CardDescription>
            Track the publication journey of "{book.title}"
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge className={`${currentStatus?.color} text-white`}>
              {currentStatus?.label || book.status}
            </Badge>
            {book.submittedAt && (
              <span className="text-sm text-muted-foreground">
                Submitted {new Date(book.submittedAt).toLocaleDateString()}
              </span>
            )}
          </div>

          {book.reviewComments && (
            <Alert>
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>
                <strong>Review Comments:</strong> {book.reviewComments}
              </AlertDescription>
            </Alert>
          )}

          {/* Author Actions */}
          {userRole === "author" && (
            <div className="space-y-3">
              {book.status === "draft" && (
                <Button 
                  onClick={handleSubmit}
                  disabled={submitBookMutation.isPending}
                  className="w-full"
                >
                  {submitBookMutation.isPending ? "Submitting..." : "Submit for Review"}
                </Button>
              )}
              
              {book.status === "revision_requested" && (
                <div className="space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Please address the feedback and resubmit when ready.
                  </p>
                  <Button 
                    onClick={handleSubmit}
                    disabled={submitBookMutation.isPending}
                    className="w-full"
                  >
                    {submitBookMutation.isPending ? "Resubmitting..." : "Resubmit for Review"}
                  </Button>
                </div>
              )}

              {["submitted", "under_review"].includes(book.status) && (
                <Alert>
                  <Clock className="h-4 w-4" />
                  <AlertDescription>
                    Your book is currently being reviewed by the publisher.
                  </AlertDescription>
                </Alert>
              )}

              {book.status === "approved" && (
                <Alert>
                  <CheckCircle className="h-4 w-4" />
                  <AlertDescription>
                    Congratulations! Your book has been approved and will be published soon.
                  </AlertDescription>
                </Alert>
              )}
            </div>
          )}

          {/* Publisher Actions */}
          {userRole === "publisher" && (
            <div className="space-y-3">
              {["submitted", "under_review"].includes(book.status) && (
                <div className="space-y-3">
                  <Textarea
                    placeholder="Add review comments (optional)"
                    value={reviewComments}
                    onChange={(e) => setReviewComments(e.target.value)}
                    className="min-h-[100px]"
                  />
                  
                  <div className="flex gap-2 flex-wrap">
                    <Button 
                      onClick={() => handleReview("under_review")}
                      disabled={reviewBookMutation.isPending}
                      variant="outline"
                    >
                      Mark Under Review
                    </Button>
                    <Button 
                      onClick={() => handleReview("approved")}
                      disabled={reviewBookMutation.isPending}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      Approve
                    </Button>
                    <Button 
                      onClick={() => handleReview("revision_requested")}
                      disabled={reviewBookMutation.isPending}
                      variant="outline"
                      className="border-purple-600 text-purple-600 hover:bg-purple-50"
                    >
                      Request Revisions
                    </Button>
                    <Button 
                      onClick={() => handleReview("rejected")}
                      disabled={reviewBookMutation.isPending}
                      variant="destructive"
                    >
                      Reject
                    </Button>
                  </div>
                </div>
              )}

              {book.status === "approved" && (
                <Button 
                  onClick={() => handleReview("published")}
                  disabled={reviewBookMutation.isPending}
                  className="w-full bg-emerald-600 hover:bg-emerald-700"
                >
                  {reviewBookMutation.isPending ? "Publishing..." : "Publish Book"}
                </Button>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Submission History */}
      {submissionHistory && submissionHistory.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>Submission History</CardTitle>
            <CardDescription>
              Timeline of submission and review activities
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {submissionHistory.map((entry: any, index: number) => (
                <div key={index} className="flex items-start gap-3 pb-3 border-b last:border-b-0">
                  <div className={`w-2 h-2 rounded-full mt-2 ${
                    statusConfig[entry.status as keyof typeof statusConfig]?.color || "bg-gray-500"
                  }`} />
                  <div className="flex-1">
                    <div className="flex items-center justify-between">
                      <span className="font-medium">
                        {statusConfig[entry.status as keyof typeof statusConfig]?.label || entry.status}
                      </span>
                      <span className="text-sm text-muted-foreground">
                        {new Date(entry.timestamp).toLocaleDateString()}
                      </span>
                    </div>
                    {entry.comments && (
                      <p className="text-sm text-muted-foreground mt-1">
                        {entry.comments}
                      </p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}