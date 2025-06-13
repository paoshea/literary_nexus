import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { 
  BookOpen, 
  Clock, 
  Calendar, 
  Trophy, 
  Target, 
  TrendingUp, 
  Award,
  Star,
  Zap,
  Activity,
  BarChart3,
  Settings,
  Eye,
  Bookmark,
  Quote
} from "lucide-react";
import { useAuth } from "@/hooks/useAuth";

export default function ReadingMotivationDashboard() {
  const { user } = useAuth();
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 via-teal-50 to-cyan-100 dark:from-gray-900 dark:via-emerald-900/20 dark:to-teal-900/20">
      <div className="container mx-auto px-4 py-6 max-w-7xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-emerald-600 to-teal-600 bg-clip-text text-transparent mb-2">
            Reading Motivation Dashboard
          </h1>
          <p className="text-gray-600 dark:text-gray-400 text-lg">
            Track your reading journey and discover amazing stories
          </p>
        </div>

        {/* Under Construction Notice */}
        <Card className="mb-8 border-orange-200 bg-orange-50/50 dark:border-orange-900 dark:bg-orange-900/10">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-orange-700 dark:text-orange-400">
              <Settings className="h-5 w-5" />
              Under Construction
            </CardTitle>
            <CardDescription className="text-orange-600 dark:text-orange-300">
              We're building an amazing reading motivation dashboard with personalized recommendations, reading analytics, and achievement tracking. Coming soon!
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border">
                <Trophy className="h-6 w-6 mx-auto mb-2 text-yellow-500" />
                <p className="text-sm font-medium">Reading Badges</p>
              </div>
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border">
                <Target className="h-6 w-6 mx-auto mb-2 text-blue-500" />
                <p className="text-sm font-medium">Reading Goals</p>
              </div>
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border">
                <BarChart3 className="h-6 w-6 mx-auto mb-2 text-green-500" />
                <p className="text-sm font-medium">Reading Analytics</p>
              </div>
              <div className="p-3 bg-white dark:bg-gray-800 rounded-lg border">
                <Activity className="h-6 w-6 mx-auto mb-2 text-purple-500" />
                <p className="text-sm font-medium">Reading Streaks</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Preview Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="opacity-75">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Calendar className="h-5 w-5 text-emerald-500" />
                Reading Streak
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-400">--</div>
                <p className="text-sm text-gray-500">Days in a row</p>
              </div>
            </CardContent>
          </Card>

          <Card className="opacity-75">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-teal-500" />
                Books Read
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-400">--</div>
                <p className="text-sm text-gray-500">This month</p>
              </div>
            </CardContent>
          </Card>

          <Card className="opacity-75">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Clock className="h-5 w-5 text-cyan-500" />
                Reading Time
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-400">--</div>
                <p className="text-sm text-gray-500">Hours this week</p>
              </div>
            </CardContent>
          </Card>

          <Card className="opacity-75">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Quote className="h-5 w-5 text-indigo-500" />
                Favorite Quotes
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-400">--</div>
                <p className="text-sm text-gray-500">Saved quotes</p>
              </div>
            </CardContent>
          </Card>

          <Card className="opacity-75">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bookmark className="h-5 w-5 text-amber-500" />
                Reading List
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-400">--</div>
                <p className="text-sm text-gray-500">Books to read</p>
              </div>
            </CardContent>
          </Card>

          <Card className="opacity-75">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Eye className="h-5 w-5 text-rose-500" />
                Reading Speed
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-center">
                <div className="text-3xl font-bold text-gray-400">--</div>
                <p className="text-sm text-gray-500">Pages per hour</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Coming Soon Features */}
        <Card className="mt-8">
          <CardHeader>
            <CardTitle>Coming Soon Features</CardTitle>
            <CardDescription>
              Exciting features we're working on for your reading motivation
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <Star className="h-5 w-5 text-yellow-500 mt-1" />
                <div>
                  <h4 className="font-medium">Personalized Recommendations</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    AI-powered book suggestions based on your reading preferences
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <Zap className="h-5 w-5 text-blue-500 mt-1" />
                <div>
                  <h4 className="font-medium">Reading Challenges</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Set monthly reading goals and compete with friends
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <TrendingUp className="h-5 w-5 text-green-500 mt-1" />
                <div>
                  <h4 className="font-medium">Reading Analytics</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Detailed insights into your reading patterns and progress
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <Award className="h-5 w-5 text-purple-500 mt-1" />
                <div>
                  <h4 className="font-medium">Reading Achievements</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Unlock badges for reading milestones and genre exploration
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <Quote className="h-5 w-5 text-indigo-500 mt-1" />
                <div>
                  <h4 className="font-medium">Quote Collections</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Save and organize your favorite quotes from books
                  </p>
                </div>
              </div>
              <div className="flex items-start gap-3 p-3 border rounded-lg">
                <BookOpen className="h-5 w-5 text-teal-500 mt-1" />
                <div>
                  <h4 className="font-medium">Reading Journal</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Track thoughts, notes, and reflections on your reading journey
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}