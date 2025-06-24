import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { InspirationalQuote } from "@/components/inspirational-quote";
import { useQuery } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { format, formatDistanceToNow } from "date-fns";
import { BookOpen, Clock, Target, TrendingUp, Calendar, Award, Eye } from "lucide-react";

const readingStats = {
  booksRead: 12,
  pagesRead: 3240,
  hoursRead: 48,
  averagePages: 270,
  currentStreak: 15,
  longestStreak: 23,
  favoriteGenre: "Mystery",
  readingGoal: 24,
  monthlyProgress: 2
};

const recentBooks = [
  { title: "The Silent Patient", author: "Alex Michaelides", progress: 100, rating: 5 },
  { title: "Project Hail Mary", author: "Andy Weir", progress: 85, rating: null },
  { title: "The Seven Husbands of Evelyn Hugo", author: "Taylor Jenkins Reid", progress: 100, rating: 4 }
];

const achievements = [
  { name: "Bookworm", description: "Read 10 books", earned: true, icon: "📚" },
  { name: "Speed Reader", description: "Read 50 pages in one day", earned: true, icon: "⚡" },
  { name: "Consistent Reader", description: "Read for 7 days straight", earned: true, icon: "🔥" },
  { name: "Genre Explorer", description: "Read 5 different genres", earned: false, icon: "🗺️" }
];

export default function ReadingStats() {
  const { user } = useAuth();
  const goalProgress = (readingStats.booksRead / readingStats.readingGoal) * 100;

  // Get user's current reading progress
  const { data: readingProgress = [], isLoading: progressLoading } = useQuery({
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

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="text-center mb-8">
        <InspirationalQuote theme="readers" className="mb-4" />
        <h1 className="text-3xl font-bold">Reading Statistics</h1>
        <p className="text-muted-foreground">Track your reading progress and achievements</p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Books Read</CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{readingStats.booksRead}</div>
            <p className="text-xs text-muted-foreground">This year</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pages Read</CardTitle>
            <Target className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{readingStats.pagesRead.toLocaleString()}</div>
            <p className="text-xs text-muted-foreground">Total pages</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Reading Time</CardTitle>
            <Clock className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{readingStats.hoursRead}h</div>
            <p className="text-xs text-muted-foreground">This month</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Current Streak</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{readingStats.currentStreak}</div>
            <p className="text-xs text-muted-foreground">Days in a row</p>
          </CardContent>
        </Card>
      </div>

      <Tabs defaultValue="overview" className="space-y-6">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="progress">Current Reading</TabsTrigger>
          <TabsTrigger value="achievements">Achievements</TabsTrigger>
          <TabsTrigger value="goals">Goals</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-6">
          <div className="grid gap-6 md:grid-cols-2">
            <Card>
              <CardHeader>
                <CardTitle>Reading Goal Progress</CardTitle>
                <CardDescription>Track your annual reading target</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">
                    {readingStats.booksRead} of {readingStats.readingGoal} books
                  </span>
                  <span className="text-sm text-muted-foreground">
                    {Math.round(goalProgress)}%
                  </span>
                </div>
                <Progress value={goalProgress} className="w-full" />
                <p className="text-xs text-muted-foreground">
                  {readingStats.readingGoal - readingStats.booksRead} books remaining
                </p>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Recent Reading</CardTitle>
                <CardDescription>Your latest book progress</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {recentBooks.map((book, index) => (
                  <div key={index} className="space-y-2">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm font-medium">{book.title}</p>
                        <p className="text-xs text-muted-foreground">{book.author}</p>
                      </div>
                      {book.rating && (
                        <Badge variant="secondary">{book.rating}★</Badge>
                      )}
                    </div>
                    <Progress value={book.progress} className="w-full" />
                  </div>
                ))}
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

        <TabsContent value="achievements" className="space-y-6">
          <div className="grid gap-4 md:grid-cols-2">
            {achievements.map((achievement, index) => (
              <Card key={index} className={achievement.earned ? "border-green-200 bg-green-50/50" : ""}>
                <CardHeader className="flex flex-row items-center space-y-0 pb-2">
                  <div className="flex items-center space-x-2">
                    <span className="text-2xl">{achievement.icon}</span>
                    <div>
                      <CardTitle className="text-base">{achievement.name}</CardTitle>
                      <CardDescription>{achievement.description}</CardDescription>
                    </div>
                  </div>
                  {achievement.earned && (
                    <Badge className="ml-auto">Earned</Badge>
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