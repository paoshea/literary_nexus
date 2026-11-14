import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InspirationalQuote } from "@/components/inspirational-quote";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { format, formatDistanceToNow } from "date-fns";
import { BookOpen, Clock, Target, TrendingUp, Calendar, Award, Eye } from "lucide-react";

interface ReadingStatsData {
  booksRead: number;
  chaptersRead: number;
  inProgress: number;
  monthlyProgress: number;
  currentStreak: number;
  longestStreak: number;
  favoriteGenre: string | null;
  readingGoal: number;
}

const defaultStats: ReadingStatsData & { pagesRead: number; hoursRead: number; averagePages: number } = {
  booksRead: 0,
  chaptersRead: 0,
  inProgress: 0,
  monthlyProgress: 0,
  currentStreak: 0,
  longestStreak: 0,
  favoriteGenre: null,
  readingGoal: 24,
  pagesRead: 0,
  hoursRead: 0,
  averagePages: 0,
};

export default function ReadingStats() {
  const { user } = useAuth();

  const { data: statsData, isLoading: statsLoading, isError: statsError, refetch: refetchStats } = useQuery<ReadingStatsData>({
    queryKey: ["/api/reading/stats"],
    enabled: !!user,
  });

  const { data: userAchievements = [], isLoading: achievementsLoading, isError: achievementsError, refetch: refetchAchievements } = useQuery<Array<{ id: number; name: string; description: string; iconUrl?: string | null; unlockedAt?: string | null }>>({
    queryKey: ["/api/achievements/user"],
    enabled: !!user,
  });

  const readingStats = {
    ...defaultStats,
    ...(statsData ?? {}),
    // Approximate "pages read" from chapters (avg 25 pages/chapter) until per-book page counts are tracked
    pagesRead: (statsData?.chaptersRead ?? 0) * 25,
  };
  const goalProgress = readingStats.readingGoal > 0
    ? (readingStats.booksRead / readingStats.readingGoal) * 100
    : 0;

  const achievements = userAchievements.map(a => ({
    name: a.name,
    description: a.description,
    earned: !!a.unlockedAt,
    icon: a.iconUrl || "🏅",
  }));

  // Get user's current reading progress
  interface ReadingProgress {
    id: number;
    book: {
      title: string;
      author: any;
      description?: string;
    };
    progressPercentage: number;
    currentChapter: number;
    totalChapters: number;
    timeSpentMinutes: number;
  }

  // Get user's current reading progress
  const { data: readingProgress = [], isLoading: progressLoading, isError: progressError, refetch: refetchProgress } = useQuery<ReadingProgress[]>({
    queryKey: ["/api/reading-progress"],
    enabled: !!user,
  });

  const getUserDisplayName = (user: any) => {
    if (user.firstName || user.lastName) {
      return `${user.firstName || ""} ${user.lastName || ""}`.trim();
    }
    return user.email.split("@")[0];
  };

  const getProgressColor = (percentage: number) => {
    if (percentage >= 90) return "bg-green-500";
    if (percentage >= 70) return "bg-blue-500";
    if (percentage >= 50) return "bg-yellow-500";
    if (percentage >= 25) return "bg-orange-500";
    return "bg-gray-400";
  };

  const formatReadingTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  if (statsLoading || progressLoading || achievementsLoading) {
    return <div className="container mx-auto px-4 py-8 space-y-4" aria-label="Loading reading stats">
      <div className="h-10 w-56 rounded-lg bg-muted animate-pulse" />
      <div className="h-36 rounded-xl bg-muted animate-pulse" />
    </div>;
  }

  if (statsError || progressError || achievementsError || !statsData) {
    return <div className="max-w-xl mx-auto px-4 py-8">
      <Card>
        <CardHeader><CardTitle>Reading stats unavailable</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <p className="text-foreground">We couldn't load your reading activity. Your progress has not been reset.</p>
          <Button onClick={() => { void refetchStats(); void refetchProgress(); void refetchAchievements(); }}>Try again</Button>
        </CardContent>
      </Card>
    </div>;
  }

  return (
    <div className="container mx-auto px-3 sm:px-4 py-4 sm:py-6 space-y-4 sm:space-y-6">
      <div className="text-center mb-4 sm:mb-8">
        <InspirationalQuote theme="readers" className="mb-2 sm:mb-4" />
        <h1 className="text-xl sm:text-3xl font-bold">Reading Statistics</h1>
        <p className="text-muted-foreground text-sm sm:text-base">Track your reading progress and achievements</p>
      </div>

      <div className="grid gap-3 sm:gap-6 grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6">
            <CardTitle className="text-xs sm:text-sm font-medium truncate">Books Read</CardTitle>
            <BookOpen className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent className="p-3 sm:p-6 pt-0">
            <div className="text-lg sm:text-2xl font-bold">{readingStats.booksRead}</div>
            <p className="text-xs text-muted-foreground">This year</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6">
            <CardTitle className="text-xs sm:text-sm font-medium truncate">Pages Read</CardTitle>
            <Target className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent className="p-3 sm:p-6 pt-0">
            <div className="text-lg sm:text-2xl font-bold">{readingStats.pagesRead.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total pages</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6">
            <CardTitle className="text-xs sm:text-sm font-medium truncate">Reading Time</CardTitle>
            <Clock className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent className="p-3 sm:p-6 pt-0">
            <div className="text-lg sm:text-2xl font-bold">{readingStats.hoursRead}h</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2 p-3 sm:p-6">
            <CardTitle className="text-xs sm:text-sm font-medium truncate">Current Streak</CardTitle>
            <TrendingUp className="h-3 w-3 sm:h-4 sm:w-4 text-muted-foreground flex-shrink-0" />
          </CardHeader>
          <CardContent className="p-3 sm:p-6 pt-0">
            <div className="text-lg sm:text-2xl font-bold">{readingStats.currentStreak}</div>
            <p className="text-xs text-muted-foreground">Days in a row</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-4 sm:space-y-6">
        <TabsList className="grid w-full grid-cols-2 sm:grid-cols-4 gap-1 h-auto p-1">
          <TabsTrigger value="overview" className="text-xs sm:text-sm h-9 sm:h-10">Overview</TabsTrigger>
          <TabsTrigger value="progress" className="text-xs sm:text-sm h-9 sm:h-10">Current Reading</TabsTrigger>
          <TabsTrigger value="achievements" className="text-xs sm:text-sm h-9 sm:h-10">Achievements</TabsTrigger>
          <TabsTrigger value="goals" className="text-xs sm:text-sm h-9 sm:h-10">Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4 sm:space-y-6">
          <div className="grid gap-4 sm:gap-6 lg:grid-cols-2">
            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-base sm:text-lg">Reading Goal Progress</CardTitle>
                <CardDescription className="text-sm">Track your annual reading target</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6 pt-0">
                <div className="flex items-center justify-between">
                  <span className="text-xs sm:text-sm font-medium">
                    {readingStats.booksRead} of {readingStats.readingGoal} books
                  </span>
                  <span className="text-xs sm:text-sm text-muted-foreground">
                    {Math.round(goalProgress)}%
                  </span>
                </div>
                <Progress value={goalProgress} className="w-full h-2" />
                <p className="text-xs text-muted-foreground">
                  {readingStats.readingGoal - readingStats.booksRead} books remaining
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader className="p-4 sm:p-6">
                <CardTitle className="text-base sm:text-lg">Recent Reading</CardTitle>
                <CardDescription className="text-sm">Your latest book progress</CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 sm:space-y-4 p-4 sm:p-6 pt-0">
                {readingProgress.length === 0 ? (
                  <p className="text-xs sm:text-sm text-muted-foreground">No reading activity yet — start a book to see it here.</p>
                ) : (
                  readingProgress.slice(0, 5).map((rp, index) => {
                    const authorName = typeof rp.book.author === 'string'
                      ? rp.book.author
                      : (rp.book.author?.firstName || rp.book.author?.lastName)
                        ? `${rp.book.author?.firstName || ''} ${rp.book.author?.lastName || ''}`.trim()
                        : 'Unknown author';
                    return (
                      <div key={rp.id ?? index} className="space-y-2">
                        <div className="flex items-center justify-between gap-2">
                          <div className="min-w-0 flex-1">
                            <p className="text-xs sm:text-sm font-medium truncate">{rp.book.title}</p>
                            <p className="text-xs text-muted-foreground truncate">{authorName}</p>
                          </div>
                          {rp.progressPercentage >= 100 && (
                            <Badge variant="secondary" className="text-xs flex-shrink-0">Done</Badge>
                          )}
                        </div>
                        <Progress value={rp.progressPercentage} className="w-full h-1.5 sm:h-2" />
                      </div>
                    );
                  })
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        <TabsContent value="progress" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Eye className="h-5 w-5 mr-2" />
                Current Reading Progress
              </CardTitle>
              <CardDescription>Books you're currently reading</CardDescription>
            </CardHeader>
            <CardContent>
              {progressLoading ? (
                <div className="space-y-3">
                  {[1, 2, 3].map(i => (
                    <div key={i} className="h-20 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
                  ))}
                </div>
              ) : readingProgress.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <BookOpen className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>No books currently being read</p>
                  <p className="text-sm">Start reading to track your progress here</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {readingProgress.map((progress: any) => (
                    <div key={progress.id} className="border rounded-lg p-4 space-y-3">
                      <div className="flex justify-between items-start">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-lg truncate">{progress.book.title}</h3>
                          <p className="text-sm text-muted-foreground">
                            by {getUserDisplayName(progress.book.author)}
                          </p>
                          {progress.book.description && (
                            <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                              {progress.book.description}
                            </p>
                          )}
                        </div>
                        <Badge variant="outline" className="ml-2 shrink-0">
                          {Math.round(progress.progressPercentage)}%
                        </Badge>
                      </div>
                      
                      <div className="space-y-2">
                        <div className="flex justify-between items-center text-sm">
                          <span>Chapter {progress.currentChapter} of {progress.totalChapters}</span>
                          <span className="text-muted-foreground">
                            {formatReadingTime(progress.timeSpentMinutes)} read
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className={`h-2 rounded-full transition-all duration-300 ${getProgressColor(progress.progressPercentage)}`}
                            style={{ width: `${progress.progressPercentage}%` }}
                          />
                        </div>
                      </div>
                      
                      <div className="flex justify-between items-center text-xs text-muted-foreground">
                        <span>Last read {formatDistanceToNow(new Date(progress.lastReadAt), { addSuffix: true })}</span>
                        <span>{progress.progressPercentage < 100 ? 'In Progress' : 'Completed'}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="achievements" className="space-y-4 sm:space-y-6">
          <div className="grid gap-3 sm:gap-4 lg:grid-cols-2">
            {achievements.map((achievement, index) => (
              <Card key={index} className={achievement.earned ? "border-green-200 bg-green-50/50" : ""}>
                <CardHeader className="flex flex-row items-center space-y-0 pb-2 p-4 sm:p-6">
                  <div className="flex items-center space-x-2 sm:space-x-3 min-w-0 flex-1">
                    <span className="text-lg sm:text-2xl flex-shrink-0">{achievement.icon}</span>
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-sm sm:text-base truncate">{achievement.name}</CardTitle>
                      <CardDescription className="text-xs sm:text-sm line-clamp-2">{achievement.description}</CardDescription>
                    </div>
                  </div>
                  {achievement.earned && (
                    <Badge className="ml-2 flex-shrink-0 text-xs">Earned</Badge>
                  )}
                </CardHeader>
              </Card>
            ))}
          </div>
        </TabsContent>

        <TabsContent value="goals" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center">
                <Calendar className="h-5 w-5 mr-2" />
                Reading Goals
              </CardTitle>
              <CardDescription>Set and track your reading objectives</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Annual Goal</h4>
                    <p className="text-sm text-muted-foreground">Read {readingStats.readingGoal} books this year</p>
                  </div>
                  <Badge variant={goalProgress >= 50 ? "default" : "secondary"}>
                    {Math.round(goalProgress)}%
                  </Badge>
                </div>
                
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Monthly Challenge</h4>
                    <p className="text-sm text-muted-foreground">Read 2 books per month</p>
                  </div>
                  <Badge variant={readingStats.monthlyProgress >= 2 ? "default" : "secondary"}>
                    {readingStats.monthlyProgress}/2
                  </Badge>
                </div>

                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div>
                    <h4 className="font-medium">Reading Streak</h4>
                    <p className="text-sm text-muted-foreground">Maintain daily reading habit</p>
                  </div>
                  <Badge variant="default">
                    {readingStats.currentStreak} days
                  </Badge>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}