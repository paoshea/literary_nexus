import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useAuth } from "@/hooks/useAuth";
import { format, formatDistanceToNow } from "date-fns";
import { 
  BookOpen, 
  Clock,
  Target,
  TrendingUp,
  Calendar,
  BarChart3,
  Eye,
  Award
} from "lucide-react";

interface ReadingProgress {
  id: number;
  userId: string;
  bookId: number;
  currentChapter: number;
  totalChapters: number;
  progressPercentage: number;
  lastReadAt: string;
  timeSpentMinutes: number;
  book: {
    id: number;
    title: string;
    description?: string;
    author: {
      id: string;
      firstName?: string;
      lastName?: string;
      email: string;
    };
  };
}

interface ReadingStats {
  totalBooksStarted: number;
  totalBooksCompleted: number;
  totalReadingTimeHours: number;
  averageCompletionRate: number;
  longestReadingStreak: number;
  currentReadingStreak: number;
  booksReadThisMonth: number;
  booksReadThisYear: number;
}

interface ReadingAnalyticsProps {
  userId?: string;
}

export function ReadingAnalytics({ userId }: ReadingAnalyticsProps) {
  const { user } = useAuth();
  const targetUserId = userId || user?.id;

  // Get user's reading progress
  const { data: readingProgress = [], isLoading: progressLoading } = useQuery({
    queryKey: ["/api/reading-progress", targetUserId],
    enabled: !!targetUserId,
  });

  // Get reading statistics
  const { data: readingStats, isLoading: statsLoading } = useQuery({
    queryKey: ["/api/reading-stats", targetUserId],
    enabled: !!targetUserId,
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

  const getReadingLevel = (booksCompleted: number) => {
    if (booksCompleted >= 50) return { level: "Master Reader", color: "text-purple-600" };
    if (booksCompleted >= 25) return { level: "Avid Reader", color: "text-blue-600" };
    if (booksCompleted >= 10) return { level: "Regular Reader", color: "text-green-600" };
    if (booksCompleted >= 5) return { level: "Book Enthusiast", color: "text-yellow-600" };
    return { level: "New Reader", color: "text-gray-600" };
  };

  const formatReadingTime = (minutes: number) => {
    if (minutes < 60) return `${minutes}m`;
    const hours = Math.floor(minutes / 60);
    const remainingMinutes = minutes % 60;
    return remainingMinutes > 0 ? `${hours}h ${remainingMinutes}m` : `${hours}h`;
  };

  if (progressLoading || statsLoading) {
    return (
      <div className="space-y-4">
        <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map(i => (
            <div key={i} className="h-32 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
          ))}
        </div>
        <div className="h-64 bg-gray-200 dark:bg-gray-700 rounded animate-pulse" />
      </div>
    );
  }

  const stats = readingStats as ReadingStats || {
    totalBooksStarted: 0,
    totalBooksCompleted: 0,
    totalReadingTimeHours: 0,
    averageCompletionRate: 0,
    longestReadingStreak: 0,
    currentReadingStreak: 0,
    booksReadThisMonth: 0,
    booksReadThisYear: 0,
  };

  const readingLevel = getReadingLevel(stats.totalBooksCompleted);

  return (
    <div className="space-y-6">
      <div className="text-center mb-8">
        <blockquote className="text-lg italic text-gray-700 dark:text-gray-300 mb-2">
          "Books are the nearest thing to a time machine humans have ever made."
        </blockquote>
        <p className="text-sm text-gray-500 dark:text-gray-400">— Unknown</p>
      </div>
      
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-gray-100">Reading Analytics</h2>
          <p className="text-gray-600 dark:text-gray-400">Track your reading progress and achievements</p>
        </div>
        <Badge variant="outline" className={`${readingLevel.color} border-current`}>
          <Award className="w-4 h-4 mr-1" />
          {readingLevel.level}
        </Badge>
      </div>

      {/* Statistics Overview */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Books Started</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {stats.totalBooksStarted}
                </p>
              </div>
              <BookOpen className="w-8 h-8 text-blue-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Books Completed</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {stats.totalBooksCompleted}
                </p>
              </div>
              <Target className="w-8 h-8 text-green-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Reading Time</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {Math.round(stats.totalReadingTimeHours)}h
                </p>
              </div>
              <Clock className="w-8 h-8 text-purple-500" />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm text-gray-600 dark:text-gray-400">Current Streak</p>
                <p className="text-2xl font-bold text-gray-900 dark:text-gray-100">
                  {stats.currentReadingStreak}
                </p>
                <p className="text-xs text-gray-500">days</p>
              </div>
              <TrendingUp className="w-8 h-8 text-orange-500" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Monthly & Yearly Progress */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <Calendar className="w-5 h-5 mr-2" />
              This Month
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Books Read</span>
                  <span>{stats.booksReadThisMonth}</span>
                </div>
                <Progress value={(stats.booksReadThisMonth / 5) * 100} className="h-2" />
                <p className="text-xs text-gray-500 mt-1">Goal: 5 books</p>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Completion Rate</span>
                  <span>{Math.round(stats.averageCompletionRate)}%</span>
                </div>
                <Progress value={stats.averageCompletionRate} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-lg flex items-center">
              <BarChart3 className="w-5 h-5 mr-2" />
              This Year
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Books Read</span>
                  <span>{stats.booksReadThisYear}</span>
                </div>
                <Progress value={(stats.booksReadThisYear / 50) * 100} className="h-2" />
                <p className="text-xs text-gray-500 mt-1">Goal: 50 books</p>
              </div>
              <div>
                <div className="flex justify-between text-sm mb-1">
                  <span>Longest Streak</span>
                  <span>{stats.longestReadingStreak} days</span>
                </div>
                <Progress value={(stats.longestReadingStreak / 365) * 100} className="h-2" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Current Reading Progress */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <BookOpen className="w-5 h-5 mr-2" />
            Current Reading Progress
          </CardTitle>
        </CardHeader>
        <CardContent>
          {(readingProgress as ReadingProgress[]).length === 0 ? (
            <div className="text-center py-8">
              <Eye className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
                No Books in Progress
              </h3>
              <p className="text-gray-600 dark:text-gray-400">
                Start reading a book to see your progress here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {(readingProgress as ReadingProgress[]).map((progress) => (
                <Card key={progress.id} className="bg-gray-50 dark:bg-gray-900">
                  <CardContent className="p-4">
                    <div className="flex justify-between items-start mb-3">
                      <div className="flex-1">
                        <h4 className="font-medium text-gray-900 dark:text-gray-100 mb-1">
                          {progress.book.title}
                        </h4>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          by {getUserDisplayName(progress.book.author)}
                        </p>
                      </div>
                      <Badge variant="outline" className={getProgressColor(progress.progressPercentage)}>
                        {Math.round(progress.progressPercentage)}%
                      </Badge>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Chapter {progress.currentChapter} of {progress.totalChapters}</span>
                          <span>{Math.round(progress.progressPercentage)}% complete</span>
                        </div>
                        <Progress 
                          value={progress.progressPercentage} 
                          className="h-2"
                        />
                      </div>

                      <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                        <div className="flex items-center">
                          <Clock className="w-4 h-4 mr-1" />
                          <span>Time spent: {formatReadingTime(progress.timeSpentMinutes)}</span>
                        </div>
                        <div className="flex items-center">
                          <Calendar className="w-4 h-4 mr-1" />
                          <span>
                            Last read {formatDistanceToNow(new Date(progress.lastReadAt), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}