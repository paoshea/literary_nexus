import { useState, useEffect, useRef, useCallback } from "react";
import { useParams, useLocation } from "wouter";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useToast } from "@/hooks/use-toast";
import {
  BookOpen,
  Bookmark,
  BookmarkPlus,
  Highlighter,
  MessageSquare,
  Settings,
  Eye,
  EyeOff,
  ChevronLeft,
  ChevronRight,
  Search,
  Type,
  Palette,
  Monitor,
  Sun,
  Moon,
  Navigation,
  StickyNote,
  Tag,
  Share2,
  Download,
  Clock,
  BarChart3,
  Users,
  RefreshCw as Sync,
} from "lucide-react";
import { VoiceReaderControls } from "@/components/VoiceReaderControls";

interface BookContent {
  id: number;
  title: string;
  author: string;
  description: string;
  chapters: Array<{
    id: number;
    title: string;
    content: string;
    wordCount: number;
  }>;
  totalWordCount: number;
  estimatedReadingTime: number;
}

interface Annotation {
  id: number;
  type: 'note' | 'highlight' | 'bookmark';
  content?: string;
  selectedText?: string;
  position: any;
  color: string;
  tags: string[];
  createdAt: string;
}

interface ReadingPreferences {
  fontSize: number;
  fontFamily: string;
  lineHeight: number;
  pageWidth: number;
  theme: 'light' | 'dark' | 'sepia';
  backgroundColor: string;
  textColor: string;
  autoBookmark: boolean;
  syncAcrossDevices: boolean;
  enableAnnotations: boolean;
  defaultHighlightColor: string;
}

export default function BookReader() {
  const { bookId } = useParams<{ bookId: string }>();
  const [location, navigate] = useLocation();
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Role-based access and features
  const userRole = user?.platformRole || 'reader';
  const isAuthor = user?.isAuthor || userRole === 'author';
  const isPublisher = userRole === 'publisher';
  const isReader = userRole === 'reader';
  
  // All user types can use the Enhanced Book Reading Experience
  const canAnnotate = true; // Authors for revision notes, Publishers for editorial comments, Readers for personal notes
  const canTrackProgress = true; // All users benefit from reading progress tracking
  const showAnalytics = isAuthor || isPublisher; // Authors and Publishers see additional analytics

  // Reading state
  const [currentChapter, setCurrentChapter] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedText, setSelectedText] = useState("");
  const [selectionRange, setSelectionRange] = useState<Range | null>(null);
  const [isAnnotationMode, setIsAnnotationMode] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [readingStartTime, setReadingStartTime] = useState<Date | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);

  // Refs
  const contentRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Selection | null>(null);

  // Fetch book content
  const { data: book, isLoading: bookLoading } = useQuery<any>({
    queryKey: ['/api/books', bookId, 'content'],
    enabled: !!bookId && isAuthenticated,
  });

  // Fetch reading progress
  const { data: readingProgress } = useQuery({
    queryKey: ['/api/reading-progress', bookId],
    enabled: !!bookId && isAuthenticated,
  });

  // Fetch annotations
  const { data: annotations = [] } = useQuery<any[]>({
    queryKey: ['/api/annotations', bookId],
    enabled: !!bookId && isAuthenticated,
  });

  // Fetch reading preferences
  const { data: preferences, isLoading: preferencesLoading } = useQuery<any>({
    queryKey: ['/api/reading-preferences'],
    enabled: isAuthenticated,
  });

  // Update reading progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", `/api/reading-progress/${bookId}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading-progress', bookId] });
    },
  });

  // Create annotation mutation
  const createAnnotationMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", `/api/annotations`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/annotations', bookId] });
      toast({ title: "Annotation saved", description: "Your annotation has been saved successfully." });
    },
  });

  // Update preferences mutation
  const updatePreferencesMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/reading-preferences", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/reading-preferences'] });
    },
  });

  // Start reading session
  const startSessionMutation = useMutation({
    mutationFn: async () => {
      return apiRequest("POST", "/api/reading-sessions", {
        bookId: parseInt(bookId!),
        chapterId: (book as any)?.chapters[currentChapter]?.id,
        deviceType: getDeviceType(),
        readingEnvironment: preferences,
      });
    },
  });

  // End reading session
  const endSessionMutation = useMutation({
    mutationFn: async (sessionData: any) => {
      return apiRequest("POST", "/api/reading-sessions/end", sessionData);
    },
  });

  // Default preferences
  const defaultPreferences: ReadingPreferences = {
    fontSize: 16,
    fontFamily: "Georgia",
    lineHeight: 1.6,
    pageWidth: 800,
    theme: "light",
    backgroundColor: "#ffffff",
    textColor: "#000000",
    autoBookmark: true,
    syncAcrossDevices: true,
    enableAnnotations: true,
    defaultHighlightColor: "#ffeb3b",
  };

  const currentPreferences = preferences || defaultPreferences;

  // Initialize reading session
  useEffect(() => {
    if (isAuthenticated && bookId && !readingStartTime) {
      setReadingStartTime(new Date());
      startSessionMutation.mutate();
    }

    return () => {
      if (readingStartTime) {
        const duration = Math.floor((new Date().getTime() - readingStartTime.getTime()) / 1000);
        endSessionMutation.mutate({
          bookId: parseInt(bookId!),
          duration,
          pagesRead: currentPage,
          wordsRead: calculateWordsRead(),
          annotationsCreated: (annotations as any[])?.length || 0,
        });
      }
    };
  }, [isAuthenticated, bookId]);

  // Load saved reading progress
  useEffect(() => {
    if (readingProgress) {
      setCurrentChapter((readingProgress as any).currentChapter - 1 || 0);
      setCurrentPage((readingProgress as any).currentPage || 1);
    }
  }, [readingProgress]);

  // Auto-save reading progress
  useEffect(() => {
    if (isAuthenticated && bookId && book) {
      const saveProgress = () => {
        const progressPercentage = ((currentChapter + 1) / book.chapters.length) * 100;
        updateProgressMutation.mutate({
          currentChapter: currentChapter + 1,
          totalChapters: book.chapters.length,
          currentPage,
          totalPages: book.chapters.length * 10, // Estimate
          progressPercentage: progressPercentage.toFixed(2),
          timeSpent: readingStartTime ? Math.floor((new Date().getTime() - readingStartTime.getTime()) / 1000) : 0,
          deviceInfo: {
            userAgent: navigator.userAgent,
            screen: { width: screen.width, height: screen.height },
            viewport: { width: window.innerWidth, height: window.innerHeight },
          },
        });
      };

      const interval = setInterval(saveProgress, 30000); // Save every 30 seconds
      return () => clearInterval(interval);
    }
  }, [currentChapter, currentPage, isAuthenticated, bookId, book]);

  // Text selection handling
  const handleTextSelection = useCallback(() => {
    const selection = window.getSelection();
    if (selection && selection.toString().trim()) {
      setSelectedText(selection.toString().trim());
      setSelectionRange(selection.getRangeAt(0).cloneRange());
      selectionRef.current = selection;
    } else {
      setSelectedText("");
      setSelectionRange(null);
      selectionRef.current = null;
    }
  }, []);

  // Create highlight
  const createHighlight = (color: string = currentPreferences.defaultHighlightColor) => {
    if (!selectedText || !selectionRange) return;

    const annotation = {
      bookId: parseInt(bookId!),
      chapterId: book?.chapters[currentChapter]?.id,
      annotationType: 'highlight',
      selectedText,
      color,
      position: {
        chapter: currentChapter,
        startOffset: selectionRange.startOffset,
        endOffset: selectionRange.endOffset,
        startContainer: selectionRange.startContainer.textContent,
        endContainer: selectionRange.endContainer.textContent,
      },
      isPrivate: true,
      tags: [],
    };

    createAnnotationMutation.mutate(annotation);
    setSelectedText("");
    setSelectionRange(null);
  };

  // Create note
  const createNote = (content: string) => {
    if (!selectedText) return;

    const annotation = {
      bookId: parseInt(bookId!),
      chapterId: book?.chapters[currentChapter]?.id,
      annotationType: 'note',
      content,
      selectedText,
      position: {
        chapter: currentChapter,
        startOffset: selectionRange?.startOffset || 0,
        endOffset: selectionRange?.endOffset || 0,
      },
      color: "#f0f0f0",
      isPrivate: true,
      tags: [],
    };

    createAnnotationMutation.mutate(annotation);
    setSelectedText("");
    setSelectionRange(null);
  };

  // Create bookmark
  const createBookmark = () => {
    const annotation = {
      bookId: parseInt(bookId!),
      chapterId: book?.chapters[currentChapter]?.id,
      annotationType: 'bookmark',
      position: {
        chapter: currentChapter,
        page: currentPage,
      },
      color: "#2563eb",
      isPrivate: true,
      tags: [],
    };

    createAnnotationMutation.mutate(annotation);
    toast({ title: "Bookmark added", description: "Page bookmarked successfully." });
  };

  // Search in book
  const searchInBook = (query: string) => {
    if (!book || !query.trim()) {
      setSearchResults([]);
      return;
    }

    const results: any[] = [];
    (book as any).chapters.forEach((chapter: any, chapterIndex: any) => {
      const regex = new RegExp(query, 'gi');
      let match;
      while ((match = regex.exec(chapter.content)) !== null) {
        const start = Math.max(0, match.index - 50);
        const end = Math.min(chapter.content.length, match.index + match[0].length + 50);
        const context = chapter.content.substring(start, end);
        
        results.push({
          chapterIndex,
          chapterTitle: chapter.title,
          match: match[0],
          context,
          position: match.index,
        });
      }
    });

    setSearchResults(results);
  };

  // Navigate to search result
  const navigateToResult = (result: any) => {
    setCurrentChapter(result.chapterIndex);
    // Scroll to position would be implemented here
  };

  // Helper functions
  const getDeviceType = () => {
    const width = window.innerWidth;
    if (width < 768) return 'mobile';
    if (width < 1024) return 'tablet';
    return 'desktop';
  };

  const calculateWordsRead = () => {
    if (!book) return 0;
    return (book as any).chapters.slice(0, currentChapter + 1).reduce((total: any, chapter: any) => total + chapter.wordCount, 0);
  };

  const formatReadingTime = (seconds: number) => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    return hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;
  };

  // Theme styles
  const getThemeStyles = () => {
    const theme = currentPreferences.theme;
    switch (theme) {
      case 'dark':
        return {
          backgroundColor: '#1a1a1a',
          color: '#e5e5e5',
        };
      case 'sepia':
        return {
          backgroundColor: '#f7f3e9',
          color: '#5c4b37',
        };
      default:
        return {
          backgroundColor: (currentPreferences as any).backgroundColor,
          color: currentPreferences.textColor,
        };
    }
  };

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-2xl font-bold mb-2">Sign in to read</h1>
        <p className="text-muted-foreground mb-4">
          Please sign in to access the enhanced reading experience.
        </p>
        <Button onClick={() => window.location.href = "/api/login"}>Sign In</Button>
      </div>
    );
  }

  if (bookLoading || preferencesLoading) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
        <p>Loading book...</p>
      </div>
    );
  }

  if (!book) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <BookOpen className="w-16 h-16 mx-auto mb-4 text-muted-foreground" />
        <h1 className="text-2xl font-bold mb-2">Book not found</h1>
        <p className="text-muted-foreground">The requested book could not be found.</p>
      </div>
    );
  }

  const currentChapterData = book.chapters[currentChapter];

  return (
    <div className="flex h-screen bg-background">
      {/* Sidebar - Navigation & Annotations */}
      <div className="w-80 border-r bg-card flex flex-col">
        <div className="p-4 border-b">
          <h2 className="font-semibold text-lg truncate">{book.title}</h2>
          <p className="text-sm text-muted-foreground">by {book.author}</p>
        </div>

        <Tabs defaultValue="chapters" className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="chapters">
              <BookOpen className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="annotations">
              <StickyNote className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="search">
              <Search className="w-4 h-4" />
            </TabsTrigger>
            <TabsTrigger value="settings">
              <Settings className="w-4 h-4" />
            </TabsTrigger>
          </TabsList>

          <div className="flex-1 overflow-hidden">
            <TabsContent value="chapters" className="h-full m-0">
              <ScrollArea className="h-full">
                <div className="p-4">
                  <h3 className="font-medium mb-3">Chapters</h3>
                  {book.chapters.map((chapter: any, index: number) => (
                    <Button
                      key={chapter.id}
                      variant={index === currentChapter ? "default" : "ghost"}
                      className="w-full justify-start mb-2 h-auto p-3"
                      onClick={() => setCurrentChapter(index)}
                    >
                      <div className="text-left">
                        <div className="font-medium">{chapter.title}</div>
                        <div className="text-xs text-muted-foreground">
                          {chapter.wordCount} words
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="annotations" className="h-full m-0">
              <ScrollArea className="h-full">
                <div className="p-4">
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-medium">Annotations</h3>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setShowAnnotations(!showAnnotations)}
                    >
                      {showAnnotations ? <Eye className="w-4 h-4" /> : <EyeOff className="w-4 h-4" />}
                    </Button>
                  </div>
                  
                  {annotations.map((annotation: Annotation) => (
                    <Card key={annotation.id} className="mb-3">
                      <CardContent className="p-3">
                        <div className="flex items-center gap-2 mb-2">
                          <Badge variant="secondary" className="text-xs">
                            {annotation.type}
                          </Badge>
                          {annotation.tags.map(tag => (
                            <Badge key={tag} variant="outline" className="text-xs">
                              {tag}
                            </Badge>
                          ))}
                        </div>
                        
                        {annotation.selectedText && (
                          <blockquote className="border-l-2 border-muted pl-2 mb-2">
                            <p className="text-sm text-muted-foreground">
                              "{annotation.selectedText}"
                            </p>
                          </blockquote>
                        )}
                        
                        {annotation.content && (
                          <p className="text-sm">{annotation.content}</p>
                        )}
                        
                        <p className="text-xs text-muted-foreground mt-2">
                          {new Date(annotation.createdAt).toLocaleDateString()}
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {annotations.length === 0 && (
                    <p className="text-muted-foreground text-sm text-center py-8">
                      No annotations yet. Start highlighting or adding notes to see them here.
                    </p>
                  )}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="search" className="h-full m-0">
              <div className="p-4 h-full flex flex-col">
                <div className="mb-4">
                  <Input
                    placeholder="Search in book..."
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      searchInBook(e.target.value);
                    }}
                  />
                </div>
                
                <ScrollArea className="flex-1">
                  {searchResults.map((result, index) => (
                    <Card key={index} className="mb-2 cursor-pointer hover:bg-muted/50"
                          onClick={() => navigateToResult(result)}>
                      <CardContent className="p-3">
                        <div className="font-medium text-sm mb-1">{result.chapterTitle}</div>
                        <p className="text-xs text-muted-foreground">
                          ...{result.context}...
                        </p>
                      </CardContent>
                    </Card>
                  ))}
                  
                  {searchQuery && searchResults.length === 0 && (
                    <p className="text-muted-foreground text-sm text-center py-8">
                      No results found for "{searchQuery}"
                    </p>
                  )}
                </ScrollArea>
              </div>
            </TabsContent>

            <TabsContent value="settings" className="h-full m-0">
              <ScrollArea className="h-full">
                <div className="p-4">
                  <h3 className="font-medium mb-4">Reading Preferences</h3>
                  
                  <div className="space-y-4">
                    {/* Font Size */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Font Size</label>
                      <Slider
                        value={[currentPreferences.fontSize]}
                        onValueChange={([value]) => 
                          updatePreferencesMutation.mutate({ ...currentPreferences, fontSize: value })
                        }
                        min={12}
                        max={24}
                        step={1}
                        className="w-full"
                      />
                      <div className="text-xs text-muted-foreground mt-1">
                        {currentPreferences.fontSize}px
                      </div>
                    </div>

                    {/* Font Family */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Font Family</label>
                      <Select
                        value={currentPreferences.fontFamily}
                        onValueChange={(value) => 
                          updatePreferencesMutation.mutate({ ...currentPreferences, fontFamily: value })
                        }
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Georgia">Georgia</SelectItem>
                          <SelectItem value="Times New Roman">Times New Roman</SelectItem>
                          <SelectItem value="Arial">Arial</SelectItem>
                          <SelectItem value="Helvetica">Helvetica</SelectItem>
                          <SelectItem value="Open Sans">Open Sans</SelectItem>
                          <SelectItem value="Roboto">Roboto</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>

                    {/* Theme */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Theme</label>
                      <div className="grid grid-cols-3 gap-2">
                        {['light', 'dark', 'sepia'].map((theme) => (
                          <Button
                            key={theme}
                            variant={currentPreferences.theme === theme ? "default" : "outline"}
                            size="sm"
                            onClick={() => 
                              updatePreferencesMutation.mutate({ ...currentPreferences, theme: theme as any })
                            }
                            className="flex items-center gap-2"
                          >
                            {theme === 'light' && <Sun className="w-4 h-4" />}
                            {theme === 'dark' && <Moon className="w-4 h-4" />}
                            {theme === 'sepia' && <Palette className="w-4 h-4" />}
                            {theme}
                          </Button>
                        ))}
                      </div>
                    </div>

                    {/* Page Width */}
                    <div>
                      <label className="text-sm font-medium mb-2 block">Page Width</label>
                      <Slider
                        value={[currentPreferences.pageWidth]}
                        onValueChange={([value]) => 
                          updatePreferencesMutation.mutate({ ...currentPreferences, pageWidth: value })
                        }
                        min={600}
                        max={1200}
                        step={50}
                        className="w-full"
                      />
                      <div className="text-xs text-muted-foreground mt-1">
                        {currentPreferences.pageWidth}px
                      </div>
                    </div>

                    <Separator />

                    {/* Sync Settings */}
                    <div className="space-y-2">
                      <label className="text-sm font-medium">Sync & Annotations</label>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Cross-device sync</span>
                        <Button
                          size="sm"
                          variant={currentPreferences.syncAcrossDevices ? "default" : "outline"}
                          onClick={() => 
                            updatePreferencesMutation.mutate({
                              ...currentPreferences,
                              syncAcrossDevices: !currentPreferences.syncAcrossDevices
                            })
                          }
                        >
                          <Sync className="w-4 h-4" />
                        </Button>
                      </div>
                      <div className="flex items-center justify-between">
                        <span className="text-sm">Auto bookmark</span>
                        <Button
                          size="sm"
                          variant={currentPreferences.autoBookmark ? "default" : "outline"}
                          onClick={() => 
                            updatePreferencesMutation.mutate({
                              ...currentPreferences,
                              autoBookmark: !currentPreferences.autoBookmark
                            })
                          }
                        >
                          <BookmarkPlus className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </ScrollArea>
            </TabsContent>
          </div>
        </Tabs>
      </div>

      {/* Main Reading Area */}
      <div className="flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="border-b bg-card px-4 py-2 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentChapter(Math.max(0, currentChapter - 1))}
              disabled={currentChapter === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <span className="text-sm text-muted-foreground">
              Chapter {currentChapter + 1} of {book.chapters.length}
            </span>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentChapter(Math.min(book.chapters.length - 1, currentChapter + 1))}
              disabled={currentChapter === book.chapters.length - 1}
            >
              <ChevronRight className="w-4 h-4" />
            </Button>
          </div>

          <div className="flex items-center gap-2">
            {/* Reading Progress */}
            <div className="text-sm text-muted-foreground">
              {Math.round(((currentChapter + 1) / book.chapters.length) * 100)}% complete
            </div>

            {/* Quick Actions */}
            <Button variant="ghost" size="sm" onClick={createBookmark}>
              <BookmarkPlus className="w-4 h-4" />
            </Button>

            {selectedText && (
              <Popover>
                <PopoverTrigger asChild>
                  <Button variant="ghost" size="sm">
                    <Highlighter className="w-4 h-4" />
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-80">
                  <div className="space-y-3">
                    <div>
                      <h4 className="font-medium mb-2">Highlight Options</h4>
                      <div className="flex gap-2">
                        {['#ffeb3b', '#ff9800', '#4caf50', '#2196f3', '#9c27b0'].map(color => (
                          <Button
                            key={color}
                            size="sm"
                            className="w-8 h-8 p-0"
                            style={{ backgroundColor: color }}
                            onClick={() => createHighlight(color)}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <h4 className="font-medium mb-2">Add Note</h4>
                      <Textarea
                        placeholder="Add your note..."
                        onKeyDown={(e) => {
                          if (e.key === 'Enter' && e.ctrlKey) {
                            createNote((e.target as HTMLTextAreaElement).value);
                            (e.target as HTMLTextAreaElement).value = '';
                          }
                        }}
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        Press Ctrl+Enter to save
                      </p>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>

        {/* Reading Content */}
        <ScrollArea className="flex-1">
          <div
            ref={contentRef}
            className="mx-auto p-8"
            style={{
              maxWidth: `${currentPreferences.pageWidth}px`,
              fontFamily: currentPreferences.fontFamily,
              fontSize: `${currentPreferences.fontSize}px`,
              lineHeight: currentPreferences.lineHeight,
              ...getThemeStyles(),
            }}
            onMouseUp={handleTextSelection}
            onTouchEnd={handleTextSelection}
          >
            <h1 className="text-3xl font-bold mb-6">{currentChapterData?.title}</h1>
            
            <div
              className="prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{
                __html: currentChapterData?.content?.replace(/\n/g, '<br />') || ''
              }}
            />

            {/* Voice Reader Controls */}
            <div className="mt-8">
              <VoiceReaderControls
                content={currentChapterData?.content || ''}
                onNavigate={(action) => {
                  if (action === 'next_page' || action === 'next_chapter') {
                    setCurrentChapter(Math.min(book.chapters.length - 1, currentChapter + 1));
                  } else if (action === 'prev_page' || action === 'prev_chapter') {
                    setCurrentChapter(Math.max(0, currentChapter - 1));
                  }
                }}
                onBookmark={() => {
                  const annotation = {
                    bookId: parseInt(bookId!),
                    chapterId: currentChapterData?.id,
                    annotationType: 'bookmark',
                    color: '#f59e0b',
                    position: { chapter: currentChapter, offset: 0 }
                  };
                  createAnnotationMutation.mutate(annotation as any);
                }}
              />
            </div>

            {/* Chapter Navigation */}
            <div className="flex justify-between items-center mt-12 pt-8 border-t">
              <Button
                variant="outline"
                onClick={() => setCurrentChapter(Math.max(0, currentChapter - 1))}
                disabled={currentChapter === 0}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous Chapter
              </Button>

              <div className="text-sm text-muted-foreground">
                {currentChapterData?.wordCount} words • {Math.ceil(currentChapterData?.wordCount / 250)} min read
              </div>

              <Button
                variant="outline"
                onClick={() => setCurrentChapter(Math.min(book.chapters.length - 1, currentChapter + 1))}
                disabled={currentChapter === book.chapters.length - 1}
              >
                Next Chapter
                <ChevronRight className="w-4 h-4 ml-2" />
              </Button>
            </div>
          </div>
        </ScrollArea>

        {/* Reading Stats Footer */}
        <div className="border-t bg-card px-4 py-2 text-sm text-muted-foreground">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-4">
              <span>📖 {calculateWordsRead()} words read</span>
              {readingStartTime && (
                <span>⏱️ {formatReadingTime(Math.floor((new Date().getTime() - readingStartTime.getTime()) / 1000))}</span>
              )}
              <span>📝 {annotations.length} annotations</span>
            </div>
            
            <div className="flex items-center gap-2">
              {currentPreferences.syncAcrossDevices && (
                <div className="flex items-center gap-1">
                  <Sync className="w-3 h-3" />
                  <span className="text-xs">Synced</span>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}