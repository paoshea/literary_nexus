import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import { useWebSocket, useWebSocketChannel } from "@/hooks/useWebSocket";
import { 
  BookOpen,
  TrendingUp,
  Target,
  Calendar,
  Users,
  Award,
  Clock,
  ChevronRight,
  Check,
  AlertCircle,
  Wifi,
  WifiOff,
  Zap
} from "lucide-react";

interface ReadingSchedule {
  type: string;
  pagesPerWeek: number;
  currentWeek: number;
  startDate?: string;
  endDate?: string;
  chapters?: { week: number; chapter: string; pages: string }[];
}

interface MemberProgress {
  userId: string;
  userName: string;
  progress: number;
  lastActiveAt: string;
  role: string;
}

interface ReadingProgressTrackerProps {
  clubId: number;
  currentBook?: {
    id: number;
    title: string;
    author: string;
    totalPages: number;
  };
  readingSchedule?: ReadingSchedule;
  userProgress: number;
  isUserMember: boolean;
}

export function ReadingProgressTracker({ 
  clubId, 
  currentBook, 
  readingSchedule, 
  userProgress: initialProgress = 0,
  isUserMember 
}: ReadingProgressTrackerProps) {
  const [newProgress, setNewProgress] = useState(initialProgress.toString());
  const [showAllMembers, setShowAllMembers] = useState(false);
  const [liveMemberProgress, setLiveMemberProgress] = useState<MemberProgress[]>([]);
  const [recentProgressUpdates, setRecentProgressUpdates] = useState<{userId: string, userName: string, progress: number}[]>([]);

  const { toast } = useToast();
  const queryClient = useQueryClient();
  const { isConnected } = useWebSocket();

  // Subscribe to real-time progress updates for this book club
  useWebSocketChannel(
    `book_club_${clubId}_progress`,
    'book_club_activity',
    (data: any) => {
      if (data.type === 'progress_update') {
        // Update the live member progress
        setLiveMemberProgress(prev => 
          prev.map(member => 
            member.userId === data.userId 
              ? { ...member, progress: data.progress, lastActiveAt: new Date().toISOString() }
              : member
          )
        );

        // Show a toast notification for other members' progress updates
        if (data.userId !== 'current-user') { // This should be the actual current user ID
          toast({
            title: "Reading Progress Update",
            description: `${data.userName} is now ${data.progress}% through the book`,
            duration: 3000
          });
        }

        // Add to recent updates for display
        setRecentProgressUpdates(prev => {
          const newUpdate = { userId: data.userId, userName: data.userName, progress: data.progress };
          const filtered = prev.filter(u => u.userId !== data.userId);
          return [newUpdate, ...filtered].slice(0, 5); // Keep only the 5 most recent
        });

        // Invalidate queries to refresh server data
        queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId, 'progress'] });
      }
    },
    isUserMember && isConnected
  );

  // Fetch member progress
  const { data: memberProgress = [], isLoading } = useQuery({
    queryKey: ['/api/book-clubs', clubId, 'progress'],
    queryFn: async () => {
      const response = await fetch(`/api/book-clubs/${clubId}/progress`, {
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to fetch progress');
      return response.json();
    },
    enabled: isUserMember
  });

  // Sync live progress with fetched data
  useEffect(() => {
    if (memberProgress.length > 0) {
      setLiveMemberProgress(memberProgress);
    }
  }, [memberProgress]);

  // Update progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async (progress: number) => {
      const response = await fetch(`/api/book-clubs/${clubId}/progress`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ progress }),
        credentials: 'include'
      });
      if (!response.ok) throw new Error('Failed to update progress');
      return response.json();
    },
    onSuccess: () => {
      toast({ title: "Progress Updated", description: "Your reading progress has been saved!" });
      queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId, 'progress'] });
      queryClient.invalidateQueries({ queryKey: ['/api/book-clubs', clubId] });
    },
    onError: () => {
      toast({ title: "Error", description: "Failed to update progress", variant: "destructive" });
    }
  });

  const handleUpdateProgress = () => {
    const progress = Math.max(0, Math.min(100, parseInt(newProgress) || 0));
    updateProgressMutation.mutate(progress);
  };

  const calculateExpectedProgress = () => {
    if (!readingSchedule || !readingSchedule.startDate) return 0;
    
    const startDate = new Date(readingSchedule.startDate);
    const now = new Date();
    const weeksElapsed = Math.floor((now.getTime() - startDate.getTime()) / (7 * 24 * 60 * 60 * 1000));
    
    if (weeksElapsed <= 0) return 0;
    
    const expectedWeek = Math.min(weeksElapsed, readingSchedule.currentWeek || 1);
    return Math.min(100, (expectedWeek / (readingSchedule.currentWeek || 1)) * 100);
  };

  const getProgressStatus = (userProgress: number, expectedProgress: number) => {
    const diff = userProgress - expectedProgress;
    if (diff >= 5) return { status: 'ahead', color: 'text-green-600', icon: TrendingUp };
    if (diff >= -5) return { status: 'on-track', color: 'text-blue-600', icon: Target };
    return { status: 'behind', color: 'text-orange-600', icon: AlertCircle };
  };

  const avgProgress = memberProgress.length > 0 
    ? memberProgress.reduce((sum: number, member: MemberProgress) => sum + member.progress, 0) / memberProgress.length 
    : 0;

  const expectedProgress = calculateExpectedProgress();
  const progressStatus = getProgressStatus(initialProgress, expectedProgress);
  const StatusIcon = progressStatus.icon;

  const displayedMembers = showAllMembers ? memberProgress : memberProgress.slice(0, 5);

  if (!isUserMember) {
    return (
      <Card>
        <CardContent className="p-8 text-center">
          <BookOpen className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">Join to Track Progress</h3>
          <p className="text-muted-foreground">
            Join this book club to track your reading progress and see how others are doing.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Current Book & Schedule */}
      {currentBook && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="h-5 w-5" />
              Current Reading
              {/* Real-time connection indicator */}
              {isConnected ? (
                <span title="Live progress sync enabled">
                  <Wifi className="h-4 w-4 text-green-500" />
                </span>
              ) : (
                <span title="Offline - progress will sync when reconnected">
                  <WifiOff className="h-4 w-4 text-gray-400" />
                </span>
              )}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <h3 className="font-semibold text-lg">{currentBook.title}</h3>
                <p className="text-muted-foreground">by {currentBook.author}</p>
                <p className="text-sm text-muted-foreground">{currentBook.totalPages} pages</p>
              </div>
              
              {readingSchedule && (
                <div className="space-y-3">
                  <Separator />
                  <div>
                    <h4 className="font-medium mb-2">Reading Schedule</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">Type:</span>
                        <p className="font-medium capitalize">{readingSchedule.type}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Pages/Week:</span>
                        <p className="font-medium">{readingSchedule.pagesPerWeek}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Current Week:</span>
                        <p className="font-medium">{readingSchedule.currentWeek}</p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Expected Progress:</span>
                        <p className="font-medium">{Math.round(expectedProgress)}%</p>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Personal Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <span className="flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Your Progress
            </span>
            <Badge variant={progressStatus.status === 'ahead' ? 'default' : 
                           progressStatus.status === 'on-track' ? 'secondary' : 'destructive'}>
              <StatusIcon className="h-3 w-3 mr-1" />
              {progressStatus.status === 'ahead' ? 'Ahead' :
               progressStatus.status === 'on-track' ? 'On Track' : 'Behind'}
            </Badge>
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Reading Progress</span>
                <span className="text-2xl font-bold">{initialProgress}%</span>
              </div>
              <Progress value={initialProgress} className="h-3" />
              {expectedProgress > 0 && (
                <div className="flex justify-between text-xs text-muted-foreground mt-1">
                  <span>Expected: {Math.round(expectedProgress)}%</span>
                  <span>Difference: {initialProgress - expectedProgress > 0 ? '+' : ''}{Math.round(initialProgress - expectedProgress)}%</span>
                </div>
              )}
            </div>
            
            <Separator />
            
            <div>
              <Label htmlFor="progress-input" className="text-sm font-medium">
                Update Your Progress
              </Label>
              <div className="flex gap-2 mt-2">
                <Input
                  id="progress-input"
                  type="number"
                  min="0"
                  max="100"
                  value={newProgress}
                  onChange={(e) => setNewProgress(e.target.value)}
                  placeholder="Enter percentage (0-100)"
                />
                <Button 
                  onClick={handleUpdateProgress}
                  disabled={updateProgressMutation.isPending}
                >
                  {updateProgressMutation.isPending ? "Updating..." : "Update"}
                </Button>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Club Progress Statistics */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Users className="h-5 w-5" />
            Club Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div className="grid grid-cols-3 gap-4 text-center">
              <div>
                <div className="text-2xl font-bold text-primary">{Math.round(avgProgress)}%</div>
                <div className="text-xs text-muted-foreground">Average Progress</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600">
                  {memberProgress.filter((m: MemberProgress) => m.progress >= expectedProgress).length}
                </div>
                <div className="text-xs text-muted-foreground">On Track</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  {memberProgress.filter((m: MemberProgress) => m.progress < expectedProgress).length}
                </div>
                <div className="text-xs text-muted-foreground">Need Support</div>
              </div>
            </div>
            
            <Separator />
            
            <div>
              <div className="flex justify-between items-center mb-3">
                <h4 className="font-medium">Member Progress</h4>
                {memberProgress.length > 5 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowAllMembers(!showAllMembers)}
                  >
                    {showAllMembers ? 'Show Less' : `Show All (${memberProgress.length})`}
                    <ChevronRight className={`h-4 w-4 ml-1 transition-transform ${showAllMembers ? 'rotate-90' : ''}`} />
                  </Button>
                )}
              </div>
              
              <div className="space-y-3">
                {isLoading ? (
                  <div className="text-center py-4">
                    <div className="animate-spin rounded-full h-6 w-6 border-b-2 border-primary mx-auto"></div>
                  </div>
                ) : (
                  displayedMembers.map((member: MemberProgress) => {
                    const memberStatus = getProgressStatus(member.progress, expectedProgress);
                    const MemberStatusIcon = memberStatus.icon;
                    
                    return (
                      <div key={member.userId} className="flex items-center justify-between p-3 rounded-lg border">
                        <div className="flex items-center gap-3">
                          <div className="flex items-center gap-1">
                            <MemberStatusIcon className={`h-4 w-4 ${memberStatus.color}`} />
                            <span className="font-medium">{member.userName}</span>
                          </div>
                          {member.role !== 'member' && (
                            <Badge variant="outline" className="text-xs">
                              {member.role}
                            </Badge>
                          )}
                        </div>
                        <div className="flex items-center gap-3">
                          <div className="w-24">
                            <Progress value={member.progress} className="h-2" />
                          </div>
                          <span className="text-sm font-medium w-12 text-right">
                            {member.progress}%
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}