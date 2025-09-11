import React, { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  Book, 
  TrendingUp, 
  Users, 
  Heart, 
  MessageCircle, 
  Play, 
  Pause,
  BarChart3,
  Target,
  Calendar,
  Clock,
  Award,
  Zap,
  BookOpen,
  PenTool,
  Download,
  Share,
  Settings,
  RefreshCw
} from 'lucide-react';
import { TouchButton } from './touch-optimized-controls';
import { MobileResponsiveLayout, MobileBookCard, MobileGrid } from './mobile-responsive-layout';
import { useMobileDetection } from '@/hooks/useMobileDetection';

/** ---------- Types ---------- */
type DashboardStats = {
  totalWords: number;
  booksPublished: number;
  currentStreak: number;
  totalRevenue: number;
};

type BookItem = {
  id: string | number;
  readingProgress: number; // 0..100
  // other fields are allowed; MobileBookCard may use them
  [key: string]: any;
};

type WeeklyPoint = {
  name: string;
  words: number;
};

type AnalyticsData = {
  totalWords: number;
  sessionsCount: number;
  averageSession: number;
  currentStreak?: number;
  weeklyData: WeeklyPoint[];
};

/** ===================== Mobile-optimized Dashboard ===================== */
export function MobileDashboard() {
  const { isMobile } = useMobileDetection();
  const [activeTab, setActiveTab] = useState('overview');

  const { data: dashboardData, isLoading } = useQuery<DashboardStats>({
    queryKey: ['/api/writing/analytics'],
    refetchInterval: 30000
  });

  const stats: DashboardStats = dashboardData ?? {
    totalWords: 0,
    booksPublished: 0,
    currentStreak: 0,
    totalRevenue: 0
  };

  if (isLoading) {
    return (
      <div className="p-4 space-y-4">
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-24 bg-muted rounded-lg animate-pulse" />
        ))}
      </div>
    );
  }

  return (
    <MobileResponsiveLayout title="Dashboard">
      <div className="space-y-4">
        {/* Quick Stats */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={PenTool}
            title="Words Written"
            value={stats.totalWords.toLocaleString()}
            change="+12% this week"
            color="text-blue-600"
          />
          <StatCard
            icon={Book}
            title="Books"
            value={stats.booksPublished.toString()}
            change="+1 this month"
            color="text-green-600"
          />
          <StatCard
            icon={Zap}
            title="Streak"
            value={`${stats.currentStreak} days`}
            change="Keep it up!"
            color="text-orange-600"
          />
          <StatCard
            icon={TrendingUp}
            title="Revenue"
            value={`$${stats.totalRevenue.toFixed(2)}`}
            change="+5% this month"
            color="text-purple-600"
          />
        </div>

        {/* Action Buttons */}
        <div className="grid grid-cols-2 gap-3">
          <TouchButton className="h-20 flex-col space-y-2">
            <PenTool className="h-6 w-6" />
            <span className="text-sm font-medium">Start Writing</span>
          </TouchButton>
          <TouchButton variant="outline" className="h-20 flex-col space-y-2">
            <BarChart3 className="h-6 w-6" />
            <span className="text-sm font-medium">View Analytics</span>
          </TouchButton>
        </div>

        {/* Recent Activity */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Activity</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              <ActivityItem
                icon={PenTool}
                title="Chapter 5 completed"
                subtitle="Romance Novel - 2,450 words"
                time="2 hours ago"
              />
              <ActivityItem
                icon={Heart}
                title="3 new likes"
                subtitle="The Silent Mountain"
                time="4 hours ago"
              />
              <ActivityItem
                icon={MessageCircle}
                title="New comment"
                subtitle="Digital Dreams"
                time="1 day ago"
              />
            </div>
          </CardContent>
        </Card>

        {/* Goals Progress */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Target className="h-5 w-5 mr-2" />
              Weekly Goals
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <GoalProgress
              title="Daily Writing"
              current={1250}
              target={1500}
              unit="words"
            />
            <GoalProgress
              title="Reading Time"
              current={45}
              target={60}
              unit="minutes"
            />
          </CardContent>
        </Card>
      </div>
    </MobileResponsiveLayout>
  );
}

/** ===================== Mobile-optimized Book Library ===================== */
export function MobileBookLibrary() {
  const [viewMode, setViewMode] = useState<'grid' | 'list' | 'card'>('card');
  const [filter, setFilter] = useState<'all' | 'reading' | 'completed' | 'unread'>('all');

  const { data: books, isLoading } = useQuery<BookItem[]>({
    queryKey: ['/api/user-books'],
    refetchInterval: 60000
  });

  const bookList: BookItem[] = books ?? [];

  const filteredBooks: BookItem[] = bookList.filter((book: BookItem) => {
    if (filter === 'reading') return book.readingProgress > 0 && book.readingProgress < 100;
    if (filter === 'completed') return book.readingProgress >= 100;
    if (filter === 'unread') return book.readingProgress === 0;
    return true;
  });

  return (
    <MobileResponsiveLayout
      title="My Library"
      searchable
      filterable
      viewModes={['card', 'list', 'grid']}
      // Adapter fixes the type mismatch: prop expects (mode: string) => void
      onViewModeChange={(mode: string) => setViewMode(mode as 'card' | 'list' | 'grid')}
    >
      <div className="space-y-4">
        {/* Filter Tabs */}
        <Tabs value={filter} onValueChange={(v) => setFilter(v as typeof filter)} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="all">All</TabsTrigger>
            <TabsTrigger value="reading">Reading</TabsTrigger>
            <TabsTrigger value="completed">Done</TabsTrigger>
            <TabsTrigger value="unread">New</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Books Display */}
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-32 bg-muted rounded-lg animate-pulse" />
            ))}
          </div>
        ) : (
          <div className={viewMode === 'grid' ? 'grid grid-cols-2 gap-4' : 'space-y-4'}>
            {filteredBooks.map((book: BookItem) => (
              <MobileBookCard
                key={book.id}
                book={book}
                viewMode={viewMode}
                onRead={() => console.log('Read', book.id)}
                onLike={() => console.log('Like', book.id)}
                onBookmark={() => console.log('Bookmark', book.id)}
                onShare={() => console.log('Share', book.id)}
                onDownload={() => console.log('Download', book.id)}
              />
            ))}
          </div>
        )}

        {filteredBooks.length === 0 && !isLoading && (
          <div className="text-center py-12">
            <BookOpen className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-medium mb-2">No books found</h3>
            <p className="text-muted-foreground mb-4">
              {filter === 'all' 
                ? "Start building your library by adding some books"
                : `No ${filter} books in your library`
              }
            </p>
            <TouchButton>
              Browse Books
            </TouchButton>
          </div>
        )}
      </div>
    </MobileResponsiveLayout>
  );
}

/** ===================== Mobile-optimized Analytics ===================== */
export function MobileAnalytics() {
  const [timeRange, setTimeRange] = useState<'7d' | '30d' | '90d' | '1y'>('7d');

  const { data: analytics, isLoading } = useQuery<AnalyticsData>({
    queryKey: ['/api/writing/analytics', timeRange],
    refetchInterval: 30000
  });

  const data: AnalyticsData = analytics ?? {
    totalWords: 0,
    sessionsCount: 0,
    averageSession: 0,
    currentStreak: 0,
    weeklyData: []
  };

  return (
    <MobileResponsiveLayout title="Analytics">
      <div className="space-y-4">
        {/* Time Range Selector */}
        <Tabs value={timeRange} onValueChange={(v) => setTimeRange(v as typeof timeRange)} className="w-full">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="7d">7d</TabsTrigger>
            <TabsTrigger value="30d">30d</TabsTrigger>
            <TabsTrigger value="90d">90d</TabsTrigger>
            <TabsTrigger value="1y">1y</TabsTrigger>
          </TabsList>
        </Tabs>

        {/* Key Metrics */}
        <div className="grid grid-cols-2 gap-3">
          <StatCard
            icon={PenTool}
            title="Total Words"
            value={data.totalWords.toLocaleString()}
            change="+15% vs last period"
            color="text-blue-600"
          />
          <StatCard
            icon={Clock}
            title="Sessions"
            value={data.sessionsCount.toString()}
            change="+8% vs last period"
            color="text-green-600"
          />
        </div>

        {/* Writing Streak */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center">
              <Zap className="h-5 w-5 mr-2" />
              Writing Streak
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-center py-4">
              <div className="text-3xl font-bold text-orange-600 mb-2">
                {data.currentStreak ?? 0}
              </div>
              <div className="text-sm text-muted-foreground">
                Days in a row
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Recent Performance */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg">Recent Performance</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {data.weeklyData.slice(0, 5).map((day: WeeklyPoint, index: number) => (
                <div key={index} className="flex items-center justify-between">
                  <div>
                    <div className="font-medium">{day.name}</div>
                    <div className="text-sm text-muted-foreground">
                      {day.words} words
                    </div>
                  </div>
                  <Progress 
                    value={(day.words / 2000) * 100} 
                    className="w-20 h-2"
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </MobileResponsiveLayout>
  );
}

/** ===================== Helper Components ===================== */
function StatCard({ icon: Icon, title, value, change, color }: {
  icon: React.ComponentType<any>;
  title: string;
  value: string;
  change: string;
  color: string;
}) {
  return (
    <Card>
      <CardContent className="p-4">
        <div className="flex items-center space-x-3">
          <div className={`p-2 rounded-lg bg-muted ${color}`}>
            <Icon className="h-4 w-4" />
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-sm text-muted-foreground">{title}</div>
            <div className="font-semibold truncate">{value}</div>
            <div className="text-xs text-green-600">{change}</div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

function ActivityItem({ icon: Icon, title, subtitle, time }: {
  icon: React.ComponentType<any>;
  title: string;
  subtitle: string;
  time: string;
}) {
  return (
    <div className="flex items-center space-x-3">
      <div className="p-2 rounded-lg bg-muted">
        <Icon className="h-4 w-4" />
      </div>
      <div className="flex-1 min-w-0">
        <div className="font-medium truncate">{title}</div>
        <div className="text-sm text-muted-foreground truncate">{subtitle}</div>
      </div>
      <div className="text-xs text-muted-foreground">{time}</div>
    </div>
  );
}

function GoalProgress({ title, current, target, unit }: {
  title: string;
  current: number;
  target: number;
  unit: string;
}) {
  const progress = (current / target) * 100;

  return (
    <div>
      <div className="flex justify-between text-sm mb-2">
        <span>{title}</span>
        <span>{current}/{target} {unit}</span>
      </div>
      <Progress value={Math.min(progress, 100)} className="h-2" />
    </div>
  );
}
