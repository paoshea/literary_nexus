import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import { BookOpen, Clock, Target, TrendingUp, ChevronRight, Plus } from 'lucide-react';
import { useAuth } from '@/hooks/useAuth';
import { Link } from 'wouter';

interface ReadingSession {
  id: string;
  bookId: string;
  bookTitle: string;
  bookAuthor: string;
  currentChapter: number;
  totalChapters: number;
  progressPercentage: number;
  lastReadAt: string;
  timeSpentToday: number; // minutes
  estimatedTimeRemaining: number; // minutes
  bookCover?: string;
}

interface ReadingStats {
  timeSpent: number;
  pagesRead: number;
  goal: number;
  streak: number;
}

export default function ReadingNow() {
  const { user } = useAuth();
  
  // Fetch current reading session
  const { data: currentReading, isLoading } = useQuery({
    queryKey: ['/api/reading/current-session'],
    enabled: !!user,
  });

  // Fetch reading stats for today
  const { data: todayStats } = useQuery({
    queryKey: ['/api/reading/today-stats'],
    enabled: !!user,
  });

  // Fetch recent reading history
  const { data: recentBooks } = useQuery({
    queryKey: ['/api/reading/recent-books'],
    enabled: !!user,
  });

  if (isLoading) {
    return (
      <div className="container mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center space-x-2">
          <BookOpen className="h-6 w-6" />
          <h1 className="text-2xl font-bold">Reading Now</h1>
        </div>
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-4 bg-muted rounded w-3/4"></div>
                <div className="h-3 bg-muted rounded w-1/2"></div>
              </CardHeader>
              <CardContent>
                <div className="h-20 bg-muted rounded"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  const currentBook = currentReading as ReadingSession | null;
  const stats = (todayStats as ReadingStats) || { timeSpent: 0, pagesRead: 0, goal: 30, streak: 0 };
  const recent = (recentBooks as any[]) || [];

  return (
    <div className="container mx-auto px-4 py-8 space-y-6" data-testid="reading-now-page">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center space-x-2">
          <BookOpen className="h-6 w-6 text-primary" />
          <h1 className="text-2xl font-bold">Reading Now</h1>
        </div>
        <Button asChild data-testid="browse-books-button">
          <Link href="/books">
            <Plus className="h-4 w-4 mr-2" />
            Browse Books
          </Link>
        </Button>
      </div>

      {/* Current Reading Session */}
      {currentBook ? (
        <Card className="bg-gradient-to-r from-primary/5 to-secondary/5" data-testid="current-book-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5" />
              <span>Currently Reading</span>
            </CardTitle>
            <CardDescription>Continue where you left off</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex flex-col md:flex-row md:items-center md:space-x-6 space-y-4 md:space-y-0">
              {/* Book Cover */}
              <div className="flex-shrink-0">
                {currentBook.bookCover ? (
                  <img 
                    src={currentBook.bookCover} 
                    alt={currentBook.bookTitle}
                    className="w-24 h-32 object-cover rounded-lg shadow-md"
                  />
                ) : (
                  <div className="w-24 h-32 bg-muted rounded-lg flex items-center justify-center">
                    <BookOpen className="h-8 w-8 text-muted-foreground" />
                  </div>
                )}
              </div>

              {/* Book Details */}
              <div className="flex-1 space-y-3">
                <div>
                  <h3 className="text-xl font-semibold" data-testid="current-book-title">
                    {currentBook.bookTitle}
                  </h3>
                  <p className="text-muted-foreground">by {currentBook.bookAuthor}</p>
                </div>

                {/* Progress */}
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Chapter {currentBook.currentChapter} of {currentBook.totalChapters}</span>
                    <span>{currentBook.progressPercentage}% complete</span>
                  </div>
                  <Progress value={currentBook.progressPercentage} className="h-2" />
                </div>

                {/* Reading Stats */}
                <div className="flex flex-wrap gap-4 text-sm text-muted-foreground">
                  <div className="flex items-center space-x-1">
                    <Clock className="h-4 w-4" />
                    <span>{currentBook.timeSpentToday}m today</span>
                  </div>
                  <div className="flex items-center space-x-1">
                    <Target className="h-4 w-4" />
                    <span>~{currentBook.estimatedTimeRemaining}m remaining</span>
                  </div>
                </div>

                <Button className="w-full md:w-auto" data-testid="continue-reading-button">
                  <Link href={`/book-reader/${currentBook.bookId}`} className="flex items-center">
                    Continue Reading
                    <ChevronRight className="h-4 w-4 ml-2" />
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      ) : (
        <Card data-testid="no-current-book-card">
          <CardHeader>
            <CardTitle className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5" />
              <span>No Book Currently Reading</span>
            </CardTitle>
            <CardDescription>Start your reading journey today</CardDescription>
          </CardHeader>
          <CardContent className="text-center py-8">
            <div className="space-y-4">
              <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center">
                <BookOpen className="h-12 w-12 text-muted-foreground" />
              </div>
              <p className="text-muted-foreground max-w-md mx-auto">
                You haven't started reading any books yet. Browse our library to find your next great read!
              </p>
              <div className="flex flex-col sm:flex-row gap-3 justify-center">
                <Button asChild data-testid="browse-library-button">
                  <Link href="/books">
                    <BookOpen className="h-4 w-4 mr-2" />
                    Browse Library
                  </Link>
                </Button>
                <Button variant="outline" asChild data-testid="reading-stats-button">
                  <Link href="/reading-stats">
                    <TrendingUp className="h-4 w-4 mr-2" />
                    Reading Stats
                  </Link>
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Today's Reading Stats */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card data-testid="time-spent-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Time Spent Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Clock className="h-5 w-5 text-primary" />
              <span className="text-2xl font-bold">{stats.timeSpent}m</span>
            </div>
            <Progress value={(stats.timeSpent / stats.goal) * 100} className="mt-2 h-2" />
            <p className="text-xs text-muted-foreground mt-1">Goal: {stats.goal}m daily</p>
          </CardContent>
        </Card>

        <Card data-testid="pages-read-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Pages Read Today</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <BookOpen className="h-5 w-5 text-secondary" />
              <span className="text-2xl font-bold">{stats.pagesRead}</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">Keep up the great work!</p>
          </CardContent>
        </Card>

        <Card data-testid="reading-streak-card">
          <CardHeader className="pb-3">
            <CardTitle className="text-sm font-medium">Reading Streak</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center space-x-2">
              <Target className="h-5 w-5 text-orange-500" />
              <span className="text-2xl font-bold">{stats.streak || 0}</span>
              <span className="text-sm text-muted-foreground">days</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              {stats.streak > 0 ? 'Amazing consistency!' : 'Start your streak today'}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Recent Books */}
      {recent.length > 0 && (
        <Card data-testid="recent-books-card">
          <CardHeader>
            <CardTitle>Recently Read</CardTitle>
            <CardDescription>Continue from where you left off</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {recent.slice(0, 6).map((book: any) => (
                <div key={book.id} className="flex items-center space-x-3 p-3 rounded-lg border hover:bg-accent/50 transition-colors">
                  <div className="w-12 h-16 bg-muted rounded flex items-center justify-center flex-shrink-0">
                    <BookOpen className="h-6 w-6 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium truncate">{book.title}</h4>
                    <p className="text-sm text-muted-foreground truncate">{book.author}</p>
                    <Badge variant="secondary" className="text-xs mt-1">
                      {book.progress}% complete
                    </Badge>
                  </div>
                  <Button variant="ghost" size="sm" asChild>
                    <Link href={`/book-reader/${book.id}`}>
                      <ChevronRight className="h-4 w-4" />
                    </Link>
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}