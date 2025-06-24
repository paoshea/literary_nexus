import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { BookOpen, Clock, Target, TrendingUp, Calendar, Award } from "lucide-react";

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
  const goalProgress = (readingStats.booksRead / readingStats.readingGoal) * 100;

  return (
    <div className="container mx-auto py-6 space-y-6">
      <div className="text-center mb-8">
        <blockquote className="text-lg italic text-gray-700 dark:text-gray-300 mb-2">
          "Books are the nearest thing to a time machine humans have ever made."
        </blockquote>
        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">— Unknown</p>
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
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="overview">Overview</TabsTrigger>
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