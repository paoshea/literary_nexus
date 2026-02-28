import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { useLocation } from "wouter";
import { 
  Book, 
  Rocket, 
  Clock, 
  CheckCircle, 
  AlertCircle,
  Crown,
  ArrowRight
} from "lucide-react";

interface SelfPublishingLimits {
  canPublish: boolean;
  remainingBooks: number;
  currentTier: string;
  totalPublished: number;
  monthlyLimit: number;
  message?: string;
}

interface Book {
  id: number;
  title: string;
  author: string;
  status: string;
  publishingType?: string;
  description?: string;
  isbn: string;
}

interface SelfPublishingWorkflowProps {
  book: Book;
}

export function SelfPublishingWorkflow({ book }: SelfPublishingWorkflowProps) {
  const [, navigate] = useLocation();
  const { toast } = useToast();
  const [isDownloading, setIsDownloading] = useState(false);

  const { data: limits, isLoading: limitsLoading } = useQuery<SelfPublishingLimits>({
    queryKey: ['/api/self-publishing/limits'],
    retry: false,
  });

  const publishMutation = useMutation({
    mutationFn: (bookId: number) => 
      apiRequest("POST", "/api/books/self-publish", { bookId }),
    onSuccess: () => {
      toast({
        title: "Book Published Successfully!",
        description: "Your book is now live and available to readers.",
      });
      queryClient.invalidateQueries({ queryKey: ["/api/books"] });
      queryClient.invalidateQueries({ queryKey: ["/api/self-publishing/limits"] });
      navigate("/self-publishing-marketplace");
    },
    onError: (error: any) => {
      toast({
        title: "Publishing Failed",
        description: error.message || "Failed to publish book. Please try again.",
        variant: "destructive",
      });
    },
  });

  const downloadBookFiles = async () => {
    setIsDownloading(true);
    try {
      const res = await apiRequest("GET", `/api/books/${book.id}/chapters`);
      const chapters: Array<{ chapterNumber: number; title: string; content: string }> = await res.json();
      const content = chapters.map(c =>
        `Chapter ${c.chapterNumber}: ${c.title}\n${'='.repeat(60)}\n\n${c.content}\n\n`
      ).join('\n');
      const fullText = `${book.title}\n${'='.repeat(60)}\n\n${content}`;
      const blob = new Blob([fullText], { type: 'text/plain' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${book.title.replace(/[^a-z0-9]/gi, '_')}.txt`;
      a.click();
      URL.revokeObjectURL(url);
      toast({ title: "Download started", description: `"${book.title}" downloaded as text file.` });
    } catch {
      toast({ title: "Download failed", description: "Could not fetch book chapters.", variant: "destructive" });
    } finally {
      setIsDownloading(false);
    }
  };

  if (limitsLoading) {
    return (
      <Card>
        <CardContent className="pt-6">
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-3/4" />
            <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded w-1/2" />
          </div>
        </CardContent>
      </Card>
    );
  }

  const getStatusInfo = () => {
    if (book.status === 'published') {
      return {
        icon: CheckCircle,
        color: "text-green-600 dark:text-green-400",
        bgColor: "bg-green-50 dark:bg-green-950/20",
        title: "Published",
        description: "Your book is live and available to readers"
      };
    }
    
    if (book.status === 'draft' || book.status === 'in_progress') {
      return {
        icon: Clock,
        color: "text-yellow-600 dark:text-yellow-400",
        bgColor: "bg-yellow-50 dark:bg-yellow-950/20",
        title: "Draft",
        description: "Ready to publish when you are"
      };
    }

    return {
      icon: Book,
      color: "text-blue-600 dark:text-blue-400",
      bgColor: "bg-blue-50 dark:bg-blue-950/20",
      title: "In Progress",
      description: "Continue writing your book"
    };
  };

  const statusInfo = getStatusInfo();
  const StatusIcon = statusInfo.icon;

  const isAlreadyPublished = book.status === 'published';
  const isReadyToPublish = book.status === 'draft' || book.status === 'in_progress';

  return (
    <div className="space-y-6">
      {/* Book Status */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <StatusIcon className={`w-5 h-5 ${statusInfo.color}`} />
            Publishing Status
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className={`p-4 rounded-lg ${statusInfo.bgColor}`}>
            <div className="flex items-center justify-between">
              <div>
                <h3 className={`font-semibold ${statusInfo.color}`}>
                  {statusInfo.title}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {statusInfo.description}
                </p>
              </div>
              {isAlreadyPublished && (
                <Badge variant="default" className="bg-green-600">
                  Live
                </Badge>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Publishing Limits */}
      {limits && !isAlreadyPublished && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center justify-between">
              <span>Publishing Limits</span>
              <Badge variant="outline" className="flex items-center gap-1">
                <Crown className="w-3 h-3" />
                {limits.currentTier}
              </Badge>
            </CardTitle>
            <CardDescription>
              Your current subscription tier and usage
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-center justify-between text-sm">
                <span>Books published this month</span>
                <span className="font-medium">
                  {limits.totalPublished} / {limits.monthlyLimit === -1 ? 'Unlimited' : limits.monthlyLimit}
                </span>
              </div>
              
              {limits.monthlyLimit !== -1 && (
                <Progress 
                  value={limits.monthlyLimit > 0 ? (limits.totalPublished / limits.monthlyLimit) * 100 : 0} 
                  className="h-2" 
                />
              )}

              <div className="flex items-center justify-between text-sm">
                <span>Remaining books</span>
                <span className={`font-medium ${limits.canPublish ? 'text-green-600' : 'text-red-600'}`}>
                  {limits.monthlyLimit === -1 ? 'Unlimited' : 
                   limits.remainingBooks === 0 ? 'None' : limits.remainingBooks}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Publishing Action */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Rocket className="w-5 h-5" />
            Self-Publishing Options
          </CardTitle>
          <CardDescription>
            Publish your book directly to reach readers instantly
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {isAlreadyPublished ? (
            <div className="space-y-4">
              <div className="text-center py-4">
                <CheckCircle className="w-12 h-12 text-green-600 mx-auto mb-3" />
                <h3 className="font-semibold text-green-600 mb-2">
                  Book Successfully Published!
                </h3>
                <p className="text-sm text-muted-foreground">
                  Your book "{book.title}" is now available to readers.
                </p>
              </div>
              
              <div className="flex gap-2">
                <Button 
                  onClick={() => navigate(`/book/${book.id}/view`)}
                  className="flex-1"
                >
                  View Published Book
                </Button>
                <Button 
                  variant="outline"
                  onClick={() => navigate("/self-publishing")}
                >
                  Publishing Dashboard
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              {/* Publishing Benefits */}
              <div className="grid gap-3 text-sm">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Instant publication - goes live in minutes</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>85% revenue share for authors</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Multiple format support (PDF, EPUB)</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-green-600" />
                  <span>Built-in reader analytics</span>
                </div>
              </div>

              {/* Publish Button or Upgrade Prompt */}
              {limits?.canPublish ? (
                <div className="space-y-3">
                  <Button
                    onClick={() => publishMutation.mutate(book.id)}
                    disabled={publishMutation.isPending || !isReadyToPublish}
                    className="w-full"
                    size="lg"
                  >
                    <Rocket className="w-4 h-4 mr-2" />
                    {publishMutation.isPending ? "Publishing..." : "Publish Now"}
                  </Button>
                  
                  <p className="text-xs text-muted-foreground text-center">
                    Your book will be available to readers immediately after publishing
                  </p>
                </div>
              ) : (
                <div className="space-y-4">
                  <div className="p-4 border border-red-200 dark:border-red-800 rounded-lg bg-red-50 dark:bg-red-950/20">
                    <div className="flex items-start gap-3">
                      <AlertCircle className="w-5 h-5 text-red-600 mt-0.5" />
                      <div>
                        <h4 className="font-semibold text-red-800 dark:text-red-200">
                          Publishing Limit Reached
                        </h4>
                        <p className="text-sm text-red-700 dark:text-red-300 mt-1">
                          {limits?.message || "You've reached your monthly publishing limit."}
                        </p>
                      </div>
                    </div>
                  </div>
                  
                  <Button
                    onClick={() => navigate("/subscription")}
                    className="w-full"
                    size="lg"
                  >
                    <Crown className="w-4 h-4 mr-2" />
                    Upgrade Plan to Publish
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              )}

              {/* Alternative: Publisher Submission */}
              <div className="pt-4 border-t">
                <div className="text-center space-y-2">
                  <p className="text-sm text-muted-foreground">
                    Alternatively, submit to a publisher for traditional publishing
                  </p>
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => navigate("/submissions")}
                  >
                    Submit to Publisher
                  </Button>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Quick Actions */}
      {isAlreadyPublished && (
        <Card>
          <CardHeader>
            <CardTitle>Manage Your Published Book</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2">
              <Button
                variant="outline"
                onClick={() => navigate("/self-publishing")}
                className="justify-start"
              >
                View Analytics & Earnings
              </Button>
              <Button
                variant="outline"
                onClick={downloadBookFiles}
                className="justify-start"
                disabled={isDownloading}
              >
                {isDownloading ? "Downloading..." : "Download Book Files"}
              </Button>
              <Button
                variant="outline"
                onClick={() => navigate("/marketing")}
                className="justify-start"
              >
                Create Marketing Campaign
              </Button>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}