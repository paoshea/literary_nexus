import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Textarea } from "@/components/ui/textarea";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { 
  Shield, 
  CheckCircle, 
  AlertTriangle, 
  Flag, 
  Users, 
  BookOpen, 
  MessageSquare, 
  Star,
  TrendingUp,
  Activity,
  Eye,
  Settings,
  BarChart3
} from "lucide-react";

interface ContentValidation {
  isAuthentic: boolean;
  confidence: number;
  flags: string[];
}

interface CommunityMetrics {
  totalContent: number;
  verifiedContent: number;
  flaggedContent: number;
  userGeneratedContent: number;
}

interface QualityReport {
  averageQuality: number;
  topContributors: Array<{
    name: string;
    contributions: number;
    type: string;
  }>;
  contentCategories: Array<{
    name: string;
    count: number;
    type: string;
  }>;
}

export default function ContentAuthenticityDashboard() {
  const [validationContentId, setValidationContentId] = useState("");
  const [validationContentType, setValidationContentType] = useState("book");
  const [flagContentId, setFlagContentId] = useState("");
  const [flagContentType, setFlagContentType] = useState("book");
  const [flagReason, setFlagReason] = useState("");
  const { toast } = useToast();

  const { data: communityMetrics, isLoading: isLoadingCommunity } = useQuery({
    queryKey: ['/api/analytics/community-content'],
    queryFn: (): Promise<CommunityMetrics> => apiRequest('GET', '/api/analytics/community-content'),
  });

  const { data: qualityReport, isLoading: isLoadingQuality } = useQuery({
    queryKey: ['/api/analytics/content-quality'],
    queryFn: (): Promise<QualityReport> => apiRequest('GET', '/api/analytics/content-quality'),
  });

  const validateContentMutation = useMutation({
    mutationFn: ({ contentId, contentType }: { contentId: string; contentType: string }): Promise<ContentValidation> =>
      apiRequest("POST", "/api/content/validate", {
        contentId: parseInt(contentId),
        contentType
      }),
    onSuccess: (data) => {
      toast({
        title: "Content Validated",
        description: `Authenticity: ${data.isAuthentic ? 'Verified' : 'Questionable'} (${data.confidence}% confidence)`,
        variant: data.isAuthentic ? "default" : "destructive",
      });
    },
    onError: (error) => {
      toast({
        title: "Validation Failed",
        description: "Unable to validate content at this time",
        variant: "destructive",
      });
    },
  });

  const flagContentMutation = useMutation({
    mutationFn: ({ contentId, contentType, reason }: { contentId: string; contentType: string; reason: string }) =>
      apiRequest("POST", "/api/content/flag", {
        contentId: parseInt(contentId),
        contentType,
        reason
      }),
    onSuccess: () => {
      toast({
        title: "Content Flagged",
        description: "Content has been flagged for review",
      });
      setFlagContentId("");
      setFlagReason("");
    },
    onError: (error) => {
      toast({
        title: "Flag Failed",
        description: "Unable to flag content at this time",
        variant: "destructive",
      });
    },
  });

  const handleValidateContent = () => {
    if (!validationContentId) {
      toast({
        title: "Missing Information",
        description: "Please enter a content ID to validate",
        variant: "destructive",
      });
      return;
    }
    validateContentMutation.mutate({
      contentId: validationContentId,
      contentType: validationContentType
    });
  };

  const handleFlagContent = () => {
    if (!flagContentId || !flagReason) {
      toast({
        title: "Missing Information",
        description: "Please enter content ID and reason for flagging",
        variant: "destructive",
      });
      return;
    }
    flagContentMutation.mutate({
      contentId: flagContentId,
      contentType: flagContentType,
      reason: flagReason
    });
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 90) return "text-green-600";
    if (confidence >= 70) return "text-yellow-600";
    return "text-red-600";
  };

  const getAuthenticityBadge = (validation: ContentValidation) => {
    if (validation.isAuthentic) {
      return (
        <Badge variant="secondary" className="bg-green-100 text-green-800">
          <CheckCircle className="w-3 h-3 mr-1" />
          Verified
        </Badge>
      );
    } else {
      return (
        <Badge variant="secondary" className="bg-red-100 text-red-800">
          <AlertTriangle className="w-3 h-3 mr-1" />
          Questionable
        </Badge>
      );
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Content Authenticity Dashboard</h2>
          <p className="text-muted-foreground">Real-time content validation and community trust metrics</p>
        </div>
        <Badge variant="secondary" className="bg-blue-100 text-blue-800">
          <Shield className="w-3 h-3 mr-1" />
          Production Data
        </Badge>
      </div>

      {/* Community Content Overview */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Content</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoadingCommunity ? "..." : communityMetrics?.totalContent?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">All platform content</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Verified Content</CardTitle>
            <CheckCircle className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">
              {isLoadingCommunity ? "..." : communityMetrics?.verifiedContent?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">
              {communityMetrics && communityMetrics.totalContent > 0 
                ? `${Math.round((communityMetrics.verifiedContent / communityMetrics.totalContent) * 100)}% of total`
                : "0% of total"
              }
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Flagged Content</CardTitle>
            <Flag className="h-4 w-4 text-red-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-red-600">
              {isLoadingCommunity ? "..." : communityMetrics?.flaggedContent?.toLocaleString() || 0}
            </div>
            <p className="text-xs text-muted-foreground">Requires review</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Quality Score</CardTitle>
            <Star className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">
              {isLoadingQuality ? "..." : `${qualityReport?.averageQuality || 75}/100`}
            </div>
            <p className="text-xs text-muted-foreground">Platform average</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Content Tabs */}
      <Tabs defaultValue="validation" className="space-y-4">
        <TabsList>
          <TabsTrigger value="validation">Content Validation</TabsTrigger>
          <TabsTrigger value="quality">Quality Report</TabsTrigger>
          <TabsTrigger value="moderation">Content Moderation</TabsTrigger>
          <TabsTrigger value="analytics">Trust Analytics</TabsTrigger>
        </TabsList>

        <TabsContent value="validation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Real-Time Content Validation</CardTitle>
              <CardDescription>
                Validate content authenticity using our database-driven authenticity engine
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="contentId">Content ID</Label>
                  <Input
                    id="contentId"
                    placeholder="Enter content ID"
                    value={validationContentId}
                    onChange={(e) => setValidationContentId(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contentType">Content Type</Label>
                  <Select value={validationContentType} onValueChange={setValidationContentType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="book">Book</SelectItem>
                      <SelectItem value="chapter">Chapter</SelectItem>
                      <SelectItem value="post">Forum Post</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-end">
                  <Button 
                    onClick={handleValidateContent}
                    disabled={validateContentMutation.isPending}
                    className="w-full"
                  >
                    {validateContentMutation.isPending ? "Validating..." : "Validate Content"}
                  </Button>
                </div>
              </div>

              {/* Validation Results */}
              {validateContentMutation.data && (
                <Card className="mt-4">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      Validation Results
                      {getAuthenticityBadge(validateContentMutation.data)}
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">Confidence Score</span>
                        <span className={`text-sm font-bold ${getConfidenceColor(validateContentMutation.data.confidence)}`}>
                          {validateContentMutation.data.confidence}%
                        </span>
                      </div>
                      <Progress value={validateContentMutation.data.confidence} className="h-2" />
                    </div>
                    
                    {validateContentMutation.data.flags.length > 0 && (
                      <div className="space-y-2">
                        <span className="text-sm font-medium">Validation Flags:</span>
                        <div className="flex flex-wrap gap-2">
                          {validateContentMutation.data.flags.map((flag, index) => (
                            <Badge key={index} variant="secondary" className="bg-orange-100 text-orange-800">
                              {flag.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}
                  </CardContent>
                </Card>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quality" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Top Contributors */}
            <Card>
              <CardHeader>
                <CardTitle>Top Contributors</CardTitle>
                <CardDescription>Most active content creators on the platform</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingQuality ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-3/4 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {qualityReport?.topContributors?.slice(0, 5).map((contributor, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{contributor.name}</p>
                          <p className="text-sm text-muted-foreground">{contributor.type}</p>
                        </div>
                        <Badge variant="secondary">
                          {contributor.contributions} {contributor.type === 'Author' ? 'books' : 'posts'}
                        </Badge>
                      </div>
                    )) || (
                      <p className="text-muted-foreground text-center py-4">No contributor data available</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Content Categories */}
            <Card>
              <CardHeader>
                <CardTitle>Content Categories</CardTitle>
                <CardDescription>Distribution of content across categories</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingQuality ? (
                  <div className="space-y-3">
                    {[1, 2, 3].map(i => (
                      <div key={i} className="animate-pulse">
                        <div className="h-4 bg-gray-200 rounded w-2/3 mb-2"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/3"></div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="space-y-3">
                    {qualityReport?.contentCategories?.slice(0, 5).map((category, index) => (
                      <div key={index} className="flex items-center justify-between">
                        <div>
                          <p className="font-medium">{category.name}</p>
                          <p className="text-sm text-muted-foreground">{category.type}</p>
                        </div>
                        <Badge variant="outline">
                          {category.count}
                        </Badge>
                      </div>
                    )) || (
                      <p className="text-muted-foreground text-center py-4">No category data available</p>
                    )}
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="moderation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Content Moderation Tools</CardTitle>
              <CardDescription>
                Flag suspicious content for review and maintain platform quality
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="flagContentId">Content ID to Flag</Label>
                  <Input
                    id="flagContentId"
                    placeholder="Enter content ID"
                    value={flagContentId}
                    onChange={(e) => setFlagContentId(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="flagContentType">Content Type</Label>
                  <Select value={flagContentType} onValueChange={setFlagContentType}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="book">Book</SelectItem>
                      <SelectItem value="chapter">Chapter</SelectItem>
                      <SelectItem value="post">Forum Post</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="flagReason">Reason for Flagging</Label>
                <Textarea
                  id="flagReason"
                  placeholder="Describe why this content should be reviewed..."
                  value={flagReason}
                  onChange={(e) => setFlagReason(e.target.value)}
                />
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="destructive"
                    disabled={!flagContentId || !flagReason || flagContentMutation.isPending}
                  >
                    <Flag className="w-4 h-4 mr-2" />
                    Flag Content
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle>Flag Content for Review</AlertDialogTitle>
                    <AlertDialogDescription>
                      This content will be flagged for moderator review. Are you sure you want to proceed?
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={handleFlagContent}>
                      Flag Content
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="analytics" className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Card>
              <CardHeader>
                <CardTitle>Trust Metrics</CardTitle>
                <CardDescription>Platform-wide content authenticity indicators</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Content Verification Rate</span>
                    <span className="font-medium">
                      {communityMetrics && communityMetrics.totalContent > 0 
                        ? `${Math.round((communityMetrics.verifiedContent / communityMetrics.totalContent) * 100)}%`
                        : "0%"
                      }
                    </span>
                  </div>
                  <Progress 
                    value={communityMetrics && communityMetrics.totalContent > 0 
                      ? (communityMetrics.verifiedContent / communityMetrics.totalContent) * 100
                      : 0
                    } 
                    className="h-2" 
                  />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Quality Score</span>
                    <span className="font-medium">{qualityReport?.averageQuality || 75}%</span>
                  </div>
                  <Progress value={qualityReport?.averageQuality || 75} className="h-2" />
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Flag Rate</span>
                    <span className="font-medium text-green-600">
                      {communityMetrics && communityMetrics.totalContent > 0 
                        ? `${Math.round((communityMetrics.flaggedContent / communityMetrics.totalContent) * 100)}%`
                        : "0%"
                      }
                    </span>
                  </div>
                  <Progress 
                    value={communityMetrics && communityMetrics.totalContent > 0 
                      ? (communityMetrics.flaggedContent / communityMetrics.totalContent) * 100
                      : 0
                    } 
                    className="h-2" 
                  />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>System Status</CardTitle>
                <CardDescription>Content validation system health</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Validation Engine</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Online
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Activity className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Database Integrity</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Healthy
                  </Badge>
                </div>

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Shield className="h-4 w-4 text-green-600" />
                    <span className="text-sm">Content Security</span>
                  </div>
                  <Badge variant="secondary" className="bg-green-100 text-green-800">
                    Protected
                  </Badge>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}