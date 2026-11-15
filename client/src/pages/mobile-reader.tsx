import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useLocation } from "wouter";
import { MobileReadingInterface } from "@/components/mobile-reading-interface";

import { useToast } from "@/hooks/use-toast";
import { offlineContentManager } from "@/services/offline-content-manager";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Download, BookOpen, Clock, Bookmark, ArrowLeft } from "lucide-react";
import { PersistentContinueReading } from "@/components/persistent-continue-reading";

export default function MobileReader(props: any) {
  const bookId = props.params?.bookId;
  const [location, setLocation] = useLocation();
  const { toast } = useToast();
  const [currentChapter, setCurrentChapter] = useState(0);
  const [isReadingMode, setIsReadingMode] = useState(false);
  const [isOfflineAvailable, setIsOfflineAvailable] = useState(false);
  const [offlineBook, setOfflineBook] = useState<any>(null);
  const [readingSessionId, setReadingSessionId] = useState<number | null>(null);

  // Fetch book data
  const { data: bookData, isLoading, error } = useQuery({
    queryKey: ["/api/books", bookId, "mobile-content"],
    queryFn: async () => {
      const [bookResponse, chaptersResponse] = await Promise.all([
        fetch(`/api/books/${bookId}`, { credentials: "include" }),
        fetch(`/api/books/${bookId}/chapters`, { credentials: "include" }),
      ]);
      if (!bookResponse.ok || !chaptersResponse.ok) throw new Error("Unable to load this book.");
      const book = await bookResponse.json();
      const chapters = await chaptersResponse.json();
      if (!Array.isArray(chapters)) throw new Error("Unable to load this book's chapters.");
      return { ...book, chapters };
    },
    enabled: !!bookId,
    retry: false
  });

  // Check if book is available offline
  useEffect(() => {
    const checkOfflineAvailability = async () => {
      try {
        const book = await offlineContentManager.getOfflineBook(bookId);
        if (book) {
          setIsOfflineAvailable(true);
          setOfflineBook(book);
          setCurrentChapter(book.lastReadPosition?.chapter || 0);
        }
      } catch (error) {
        console.error('Error checking offline availability:', error);
      }
    };

    if (bookId) {
      checkOfflineAvailability();
    }
  }, [bookId]);

  // Start reading session
  useEffect(() => {
    const startSession = async () => {
      try {
        const sessionId = await offlineContentManager.startReadingSession(bookId, currentChapter);
        setReadingSessionId(sessionId);
      } catch (error) {
        console.error('Error starting reading session:', error);
      }
    };

    if (bookId && currentChapter !== undefined) {
      startSession();
    }

    // Cleanup function to end session
    return () => {
      if (readingSessionId) {
        offlineContentManager.endReadingSession(readingSessionId, 0, 0).catch(console.error);
      }
    };
  }, [bookId, currentChapter]);

  const handleDownloadOffline = async () => {
    if (!bookData) return;

    try {
      await offlineContentManager.downloadBook(bookData);
      setIsOfflineAvailable(true);
      
      // Cache book content via service worker
      if ('serviceWorker' in navigator && navigator.serviceWorker.controller) {
        navigator.serviceWorker.controller.postMessage({
          type: 'CACHE_BOOK',
          bookId: bookId
        });
      }
      
      toast({
        title: "Book Downloaded",
        description: "This book is now available for offline reading",
      });
    } catch (error) {
      console.error('Error downloading book:', error);
      toast({
        title: "Download Failed",
        description: "Unable to download book for offline reading",
        variant: "destructive",
      });
    }
  };

  const handleChapterChange = async (newChapter: number) => {
    setCurrentChapter(newChapter);
    
    // Update reading position
    try {
      await offlineContentManager.updateReadingPosition(bookId, newChapter, 0);
    } catch (error) {
      console.error('Error updating reading position:', error);
    }

    // End current session and start new one
    if (readingSessionId) {
      try {
        await offlineContentManager.endReadingSession(readingSessionId, 0, 0);
        const newSessionId = await offlineContentManager.startReadingSession(bookId, newChapter);
        setReadingSessionId(newSessionId);
      } catch (error) {
        console.error('Error managing reading session:', error);
      }
    }
  };

  // Use offline book data if online data is not available
  const displayBook = bookData || offlineBook;
  const chapters = displayBook?.chapters || [];

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background">
        <div className="text-center space-y-4">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
          <p className="text-muted-foreground">Loading book...</p>
        </div>
      </div>
    );
  }

  if (error && !offlineBook) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Book Not Available
            </CardTitle>
            <CardDescription>
              This book is not available offline and cannot be loaded.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              To read this book offline, download it when you have an internet connection.
            </p>
            <Button
              onClick={() => setLocation('/author-books')}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Library
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  // Handle case when no bookId is provided - show book selection prompt
  if (!bookId) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Mobile Reader
            </CardTitle>
            <CardDescription>
              Select a book to start reading on mobile.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              To use the mobile reader, please select a book from your library or continue where you left off.
            </p>
            <div className="flex flex-col gap-2">
              <Button
                onClick={() => setLocation('/library')}
                className="w-full"
              >
                <BookOpen className="w-4 h-4 mr-2" />
                Browse Library
              </Button>
              <Button
                onClick={() => setLocation('/author-books')}
                variant="outline"
                className="w-full"
              >
                My Books
              </Button>
            </div>
            <PersistentContinueReading />
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!displayBook || chapters.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background p-4">
        <Card className="w-full max-w-md">
          <CardHeader>
            <CardTitle>No Content Available</CardTitle>
            <CardDescription>
              This book appears to be empty or has no chapters yet.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted-foreground">
              The book you're trying to read doesn't have any content available. This could mean the author is still working on it.
            </p>
            <Button
              onClick={() => setLocation('/library')}
              className="w-full"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Browse Library
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (isReadingMode) {
    return (
      <>
        <MobileReadingInterface
          bookId={bookId}
          bookTitle={displayBook.title}
          chapters={chapters}
          currentChapter={currentChapter}
          onChapterChange={handleChapterChange}
          isOfflineAvailable={isOfflineAvailable}
          onDownloadOffline={handleDownloadOffline}
        />

      </>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto p-4 pt-8 pb-20">
        <div className="max-w-2xl mx-auto space-y-6">
          {/* Book Header */}
          <Card>
            <CardHeader>
              <div className="flex items-start justify-between">
                <div className="space-y-2">
                  <CardTitle className="text-xl">{displayBook.title}</CardTitle>
                  <CardDescription>
                    {displayBook.author || 'Unknown Author'}
                  </CardDescription>
                  <div className="flex items-center gap-2 flex-wrap">
                    <Badge variant="outline">
                      {chapters.length} chapters
                    </Badge>
                    {displayBook.genre && (
                      <Badge variant="secondary">
                        {displayBook.genre}
                      </Badge>
                    )}
                    {isOfflineAvailable && (
                      <Badge variant="default">
                        <Download className="w-3 h-3 mr-1" />
                        Offline
                      </Badge>
                    )}
                  </div>
                </div>
                
                <Button
                  onClick={() => setIsReadingMode(true)}
                  className="shrink-0"
                >
                  <BookOpen className="w-4 h-4 mr-2" />
                  Read
                </Button>
              </div>
            </CardHeader>
            
            {displayBook.description && (
              <CardContent>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {displayBook.description}
                </p>
              </CardContent>
            )}
          </Card>

          {/* Reading Session Continuity - Mobile */}
          <div className="mb-6">
            <PersistentContinueReading 
              variant="card" 
              showTodayProgress={true} 
              showStreakStatus={true} 
            />
          </div>

          {/* Reading Progress */}
          {isOfflineAvailable && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Clock className="w-5 h-5" />
                  Reading Progress
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-muted-foreground">Current Chapter</span>
                  <span className="font-medium">
                    {currentChapter + 1} of {chapters.length}
                  </span>
                </div>
                
                <div className="w-full bg-muted rounded-full h-2">
                  <div 
                    className="bg-primary h-2 rounded-full transition-all duration-300"
                    style={{ width: `${((currentChapter + 1) / chapters.length) * 100}%` }}
                  />
                </div>
                
                <div className="flex items-center justify-between text-sm">
                  <span className="text-muted-foreground">
                    {Math.round(((currentChapter + 1) / chapters.length) * 100)}% complete
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setIsReadingMode(true)}
                  >
                    Continue Reading
                  </Button>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Download Options */}
          {!isOfflineAvailable && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg flex items-center gap-2">
                  <Download className="w-5 h-5" />
                  Offline Reading
                </CardTitle>
                <CardDescription>
                  Download this book to read without an internet connection
                </CardDescription>
              </CardHeader>
              <CardContent>
                <Button
                  onClick={handleDownloadOffline}
                  className="w-full"
                  disabled={!displayBook}
                >
                  <Download className="w-4 h-4 mr-2" />
                  Download for Offline Reading
                </Button>
              </CardContent>
            </Card>
          )}

          {/* Chapter List */}
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Chapters</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {chapters.map((chapter: any, index: number) => (
                  <div
                    key={chapter.id || index}
                    className={`flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors ${
                      index === currentChapter 
                        ? 'bg-primary/10 border-primary' 
                        : 'hover:bg-muted border-border'
                    }`}
                    onClick={() => {
                      setCurrentChapter(index);
                      setIsReadingMode(true);
                    }}
                  >
                    <div className="space-y-1">
                      <h4 className="font-medium text-sm">
                        {chapter.title || `Chapter ${index + 1}`}
                      </h4>
                      <p className="text-xs text-muted-foreground">
                        {chapter.wordCount || 0} words
                      </p>
                    </div>
                    
                    <div className="flex items-center gap-2">
                      {index === currentChapter && (
                        <Badge variant="outline" className="text-xs">
                          Current
                        </Badge>
                      )}
                      <BookOpen className="w-4 h-4 text-muted-foreground" />
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}