import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useRoute } from "wouter";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { LoadingSpinner } from "@/components/loading-states";
import { apiRequest } from "@/lib/queryClient";
import { 
  ChevronLeft, 
  ChevronRight, 
  BookOpen, 
  MessageCircle, 
  Bookmark, 
  Settings,
  Menu,
  X,
  ArrowLeft
} from "lucide-react";
import { Link } from "wouter";

interface Chapter {
  id: number;
  title: string;
  content: string;
  chapterNumber: number;
  isPublished: boolean;
  wordCount: number;
}

interface Book {
  id: number;
  title: string;
  description: string;
  isbn: string;
  authorId: string;
  coverImageUrl?: string;
}

interface ReadingProgress {
  id: number;
  currentChapter: number;
  progressPercentage: number;
  lastReadAt: Date;
}

export default function BookReader() {
  const [match, params] = useRoute("/books/:bookId/read");
  const bookId = params?.bookId ? parseInt(params.bookId) : null;
  const [currentChapterIndex, setCurrentChapterIndex] = useState(0);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [fontSize, setFontSize] = useState(16);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch book details
  const { data: book, isLoading: bookLoading } = useQuery<Book>({
    queryKey: ["/api/books", bookId],
    enabled: !!bookId,
  });

  // Fetch chapters
  const { data: chapters = [], isLoading: chaptersLoading } = useQuery<Chapter[]>({
    queryKey: ["/api/books", bookId, "chapters"],
    enabled: !!bookId,
  });

  // Fetch reading progress
  const { data: progress } = useQuery<ReadingProgress>({
    queryKey: ["/api/books", bookId, "progress"],
    enabled: !!bookId,
  });

  // Update reading progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async (data: { chapterNumber: number; progressPercentage: number }) => {
      return apiRequest("POST", `/api/books/${bookId}/progress`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/books", bookId, "progress"] });
    }
  });

  const currentChapter = chapters[currentChapterIndex];
  const publishedChapters = chapters.filter(chapter => chapter.isPublished);

  // Set initial chapter from progress
  useEffect(() => {
    if (progress && publishedChapters.length > 0) {
      const chapterIndex = publishedChapters.findIndex(
        chapter => chapter.chapterNumber === progress.currentChapter
      );
      if (chapterIndex >= 0) {
        setCurrentChapterIndex(chapterIndex);
      }
    }
  }, [progress, publishedChapters]);

  // Update progress when chapter changes
  useEffect(() => {
    if (currentChapter && bookId) {
      const progressPercentage = Math.round(
        ((currentChapterIndex + 1) / publishedChapters.length) * 100
      );
      
      updateProgressMutation.mutate({
        chapterNumber: currentChapter.chapterNumber,
        progressPercentage
      });
    }
  }, [currentChapterIndex, currentChapter, bookId, publishedChapters.length]);

  const handlePreviousChapter = () => {
    if (currentChapterIndex > 0) {
      setCurrentChapterIndex(currentChapterIndex - 1);
    }
  };

  const handleNextChapter = () => {
    if (currentChapterIndex < publishedChapters.length - 1) {
      setCurrentChapterIndex(currentChapterIndex + 1);
    }
  };

  const handleChapterSelect = (index: number) => {
    setCurrentChapterIndex(index);
    setSidebarOpen(false);
  };

  const currentProgress = Math.round(
    ((currentChapterIndex + 1) / publishedChapters.length) * 100
  );

  if (bookLoading || chaptersLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <LoadingSpinner size="lg" />
      </div>
    );
  }

  if (!book) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-2">Book not found</h1>
          <Link href="/">
            <Button>Go back to dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  if (publishedChapters.length === 0) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <BookOpen className="h-16 w-16 mx-auto text-muted-foreground mb-4" />
          <h1 className="text-2xl font-bold mb-2">No chapters available</h1>
          <p className="text-muted-foreground mb-4">
            This book doesn't have any published chapters yet.
          </p>
          <Link href="/">
            <Button>Go back to dashboard</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <header className="sticky top-0 z-40 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container flex h-14 items-center">
          <Link href="/">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="h-4 w-4 mr-2" />
              Back
            </Button>
          </Link>

          <div className="flex-1 mx-4">
            <h1 className="font-semibold truncate">{book.title}</h1>
            <div className="flex items-center gap-2 mt-1">
              <Progress value={currentProgress} className="flex-1 h-2" />
              <span className="text-sm text-muted-foreground min-w-[60px]">
                {currentProgress}%
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* Font size controls */}
            <div className="hidden sm:flex items-center gap-1">
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setFontSize(Math.max(12, fontSize - 2))}
              >
                A-
              </Button>
              <Button 
                variant="ghost" 
                size="sm"
                onClick={() => setFontSize(Math.min(24, fontSize + 2))}
              >
                A+
              </Button>
            </div>

            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(!sidebarOpen)}
            >
              <Menu className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* Sidebar */}
        <div className={`
          fixed inset-y-0 left-0 z-30 w-80 bg-background border-r transform transition-transform duration-300 ease-in-out
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}
          lg:relative lg:translate-x-0 lg:block
        `}>
          <div className="flex items-center justify-between p-4 border-b">
            <h2 className="font-semibold">Table of Contents</h2>
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>

          <ScrollArea className="h-[calc(100vh-8rem)]">
            <div className="p-4 space-y-2">
              {publishedChapters.map((chapter, index) => (
                <button
                  key={chapter.id}
                  onClick={() => handleChapterSelect(index)}
                  className={`
                    w-full text-left p-3 rounded-lg border transition-colors
                    ${index === currentChapterIndex 
                      ? 'bg-primary text-primary-foreground border-primary' 
                      : 'hover:bg-muted border-border'
                    }
                  `}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="text-sm font-medium">
                        Chapter {chapter.chapterNumber}
                      </div>
                      <div className="text-sm opacity-90 truncate">
                        {chapter.title}
                      </div>
                    </div>
                    {chapter.wordCount && (
                      <Badge variant="secondary" className="text-xs">
                        {Math.ceil(chapter.wordCount / 250)} min
                      </Badge>
                    )}
                  </div>
                </button>
              ))}
            </div>
          </ScrollArea>
        </div>

        {/* Main content */}
        <div className="flex-1 min-h-screen">
          <div className="max-w-4xl mx-auto px-4 py-8">
            {currentChapter && (
              <article className="prose prose-lg dark:prose-invert max-w-none">
                <header className="mb-8">
                  <div className="flex items-center gap-2 mb-2">
                    <Badge variant="outline">
                      Chapter {currentChapter.chapterNumber}
                    </Badge>
                    {currentChapter.wordCount && (
                      <Badge variant="secondary">
                        {currentChapter.wordCount} words
                      </Badge>
                    )}
                  </div>
                  <h1 className="text-3xl font-bold mb-4">{currentChapter.title}</h1>
                </header>

                <div 
                  className="leading-relaxed"
                  style={{ fontSize: `${fontSize}px` }}
                  dangerouslySetInnerHTML={{ 
                    __html: currentChapter.content.replace(/\n/g, '</p><p>') 
                  }}
                />
              </article>
            )}

            {/* Chapter navigation */}
            <div className="flex items-center justify-between mt-12 pt-8 border-t">
              <Button
                variant="outline"
                onClick={handlePreviousChapter}
                disabled={currentChapterIndex === 0}
                className="gap-2"
              >
                <ChevronLeft className="h-4 w-4" />
                Previous Chapter
              </Button>

              <div className="text-center">
                <div className="text-sm text-muted-foreground">
                  Chapter {currentChapterIndex + 1} of {publishedChapters.length}
                </div>
              </div>

              <Button
                variant="outline"
                onClick={handleNextChapter}
                disabled={currentChapterIndex === publishedChapters.length - 1}
                className="gap-2"
              >
                Next Chapter
                <ChevronRight className="h-4 w-4" />
              </Button>
            </div>

            {/* Actions */}
            <div className="flex items-center justify-center gap-4 mt-8">
              <Button variant="outline" size="sm">
                <Bookmark className="h-4 w-4 mr-2" />
                Bookmark
              </Button>
              <Button variant="outline" size="sm">
                <MessageCircle className="h-4 w-4 mr-2" />
                Discuss
              </Button>
              <Button variant="outline" size="sm">
                <Settings className="h-4 w-4 mr-2" />
                Reading Settings
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Overlay for mobile sidebar */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-20 bg-black/50 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}
    </div>
  );
}