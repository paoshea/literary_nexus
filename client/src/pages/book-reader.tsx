import { useState, useEffect, useRef, useCallback, type CSSProperties } from "react";
import "@/components/chapter-narration.css";
import { getReaderState, nonNegativeFinite } from "@/lib/reader-state";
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
  Globe,
  Lock,
  Trash2,
  MessageCircle,
  UserCircle,
} from "lucide-react";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { VoiceReaderControls } from "@/components/VoiceReaderControls";
import { ChapterNarrationControls } from "@/components/chapter-narration-controls";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";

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
  annotationType?: string;
  content?: string;
  selectedText?: string;
  position: any;
  color: string;
  isPrivate?: boolean;
  tags: string[];
  createdAt: string;
}

interface PublicAnnotation {
  id: number;
  userId: string;
  authorName: string;
  bookId: number;
  chapterId: number | null;
  annotationType: string;
  content: string | null;
  selectedText: string | null;
  position: any;
  color: string;
  tags: string[] | null;
  likeCount: number;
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
  const [requestedChapter, setCurrentChapter] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [selectedText, setSelectedText] = useState("");
  const [selectionRange, setSelectionRange] = useState<Range | null>(null);
  const [isAnnotationMode, setIsAnnotationMode] = useState(false);
  const [showAnnotations, setShowAnnotations] = useState(true);
  const [readingStartTime, setReadingStartTime] = useState<Date | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [isPublicAnnotation, setIsPublicAnnotation] = useState(false);
  const [noteContent, setNoteContent] = useState("");
  const [annotationTab, setAnnotationTab] = useState<'mine' | 'community'>('mine');
  const [communitySort, setCommunitySort] = useState<'recent' | 'liked'>('recent');
  const [likedAnnotationIds, setLikedAnnotationIds] = useState<Set<number>>(new Set());
  const [showMobileContents, setShowMobileContents] = useState(false);

  // Refs
  const contentRef = useRef<HTMLDivElement>(null);
  const selectionRef = useRef<Selection | null>(null);

  // Fetch book content (book details + chapters merged)
  const { data: book, isLoading: bookLoading } = useQuery<any>({
    queryKey: ['/api/books', bookId, 'content'],
    queryFn: async () => {
      const [bookRes, chaptersRes] = await Promise.all([
        fetch(`/api/books/${bookId}`, { credentials: 'include' }),
        fetch(`/api/books/${bookId}/chapters`, { credentials: 'include' }),
      ]);
      if (!bookRes.ok) throw new Error(`Book not found: ${bookRes.status}`);
      const bookData = await bookRes.json();
      if (!chaptersRes.ok) throw new Error(`Could not load chapters: ${chaptersRes.status}`);
      const chapterData = await chaptersRes.json();
      const chapters = Array.isArray(chapterData)
        ? chapterData.map(chapter => ({ ...chapter, wordCount: nonNegativeFinite(chapter.wordCount) }))
        : [];
      const totalWordCount = chapters.reduce((sum: number, ch: any) => sum + ch.wordCount, 0);
      return {
        ...bookData,
        chapters: Array.isArray(chapters) ? chapters : [],
        totalWordCount,
        estimatedReadingTime: Math.ceil(totalWordCount / 200),
      };
    },
    enabled: !!bookId && isAuthenticated,
  });

  const { currentChapter, hasChapters, progressPercentage, wordsRead } = getReaderState(book?.chapters, requestedChapter);
  const canRead = isAuthenticated && Number.isSafeInteger(Number(bookId)) && Number(bookId) > 0 && hasChapters;

  // Fetch reading progress
  const { data: readingProgress } = useQuery({
    queryKey: ['/api/reading-progress', bookId],
    queryFn: async () => (await apiRequest("GET", `/api/reading-progress/${bookId}`)).json(),
    enabled: !!bookId && isAuthenticated,
  });

  // Fetch annotations
  const { data: annotations = [] } = useQuery<any[]>({
    queryKey: ['/api/annotations', bookId],
    queryFn: () => fetch(`/api/annotations?bookId=${bookId}`).then(r => r.json()),
    enabled: !!bookId && isAuthenticated,
  });

  // Fetch public annotations for the current chapter
  const currentChapterId = (book as any)?.chapters?.[currentChapter]?.id;
  const narration = useSpeechSynthesis({ userId: user?.id, scopeKey: `${bookId}:${currentChapterId ?? "none"}` });
  const { data: publicAnnotations = [] } = useQuery<PublicAnnotation[]>({
    queryKey: ['/api/annotations/public', bookId, currentChapterId, communitySort],
    queryFn: () => {
      const url = `/api/annotations/public?bookId=${bookId}${currentChapterId ? `&chapterId=${currentChapterId}` : ''}&sortBy=${communitySort}`;
      return fetch(url).then(r => r.json());
    },
    enabled: !!bookId && hasChapters,
  });

  // Fetch reading preferences
  const { data: preferences, isLoading: preferencesLoading } = useQuery<any>({
    queryKey: ['/api/reading-preferences'],
    enabled: isAuthenticated,
  });

  // Update reading progress mutation
  const updateProgressMutation = useMutation({
    mutationFn: async (data: any) => {
      return apiRequest("POST", "/api/reading-progress", { ...data, bookId: Number(bookId) });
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
    onSuccess: (_, vars) => {
      queryClient.invalidateQueries({ queryKey: ['/api/annotations', bookId] });
      if (!vars.isPrivate) {
        queryClient.invalidateQueries({ queryKey: ['/api/annotations/public', bookId] });
      }
      toast({ title: "Annotation saved", description: vars.isPrivate ? "Saved privately." : "Shared with the community!" });
    },
  });

  // Delete annotation mutation
  const deleteAnnotationMutation = useMutation({
    mutationFn: async (annotationId: number) => {
      return apiRequest("DELETE", `/api/annotations/${annotationId}`, undefined);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/annotations', bookId] });
      queryClient.invalidateQueries({ queryKey: ['/api/annotations/public', bookId] });
      toast({ title: "Annotation deleted" });
    },
  });

  // Like annotation mutation
  const likeAnnotationMutation = useMutation({
    mutationFn: async (annotationId: number) => {
      const res = await apiRequest("POST", `/api/annotations/${annotationId}/like`, {});
      return await res.json() as { liked: boolean; likeCount: number };
    },
    onSuccess: (data, annotationId) => {
      setLikedAnnotationIds(prev => {
        const next = new Set(prev);
        if (data.liked) next.add(annotationId); else next.delete(annotationId);
        return next;
      });
      queryClient.invalidateQueries({ queryKey: ['/api/annotations/public', bookId] });
    },
  });

  // Toggle privacy mutation
  const togglePrivacyMutation = useMutation({
    mutationFn: async ({ id, isPrivate }: { id: number; isPrivate: boolean }) => {
      return apiRequest("PATCH", `/api/annotations/${id}`, { isPrivate });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/annotations', bookId] });
      queryClient.invalidateQueries({ queryKey: ['/api/annotations/public', bookId] });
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

  // Keep cleanup data fresh without restarting a session on chapter changes.
  const sessionSnapshot = useRef({ currentPage, wordsRead, annotationCount: annotations.length });
  sessionSnapshot.current = { currentPage, wordsRead, annotationCount: annotations.length };
  const startSession = useRef(startSessionMutation.mutate);
  startSession.current = startSessionMutation.mutate;
  const endSession = useRef(endSessionMutation.mutate);
  endSession.current = endSessionMutation.mutate;

  // An empty/loading book must never start or finish a reading session.
  useEffect(() => {
    if (!canRead) return;
    const startedAt = new Date();
    setReadingStartTime(startedAt);
    startSession.current();
    return () => {
      const snapshot = sessionSnapshot.current;
      endSession.current({
        bookId: Number(bookId),
        duration: Math.max(0, Math.floor((Date.now() - startedAt.getTime()) / 1000)),
        pagesRead: snapshot.currentPage,
        wordsRead: snapshot.wordsRead,
        annotationsCreated: snapshot.annotationCount,
      });
    };
  }, [canRead, bookId]);

  // Load saved reading progress
  const progressInitializedFor = useRef<string>();
  useEffect(() => {
    if (readingProgress && hasChapters && progressInitializedFor.current !== bookId) {
      progressInitializedFor.current = bookId;
      setCurrentChapter(getReaderState(book.chapters, nonNegativeFinite(readingProgress.currentChapter) - 1).currentChapter);
      setCurrentPage(Math.max(1, Math.floor(nonNegativeFinite(readingProgress.currentPage))));
    }
  }, [readingProgress, hasChapters, bookId, book]);

  // Auto-save reading progress
  useEffect(() => {
    if (canRead) {
      const saveProgress = () => {
        updateProgressMutation.mutate({
          currentChapter: currentChapter + 1,
          totalChapters: book.chapters.length,
          progressPercentage: Math.round(progressPercentage),
        });
      };

      const interval = setInterval(saveProgress, 30000); // Save every 30 seconds
      return () => clearInterval(interval);
    }
  }, [currentChapter, currentPage, canRead, bookId, book, progressPercentage]);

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
    if (!canRead || !selectedText || !selectionRange) return;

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
      isPrivate: !isPublicAnnotation,
      tags: [],
    };

    createAnnotationMutation.mutate(annotation);
    setSelectedText("");
    setSelectionRange(null);
  };

  // Create note
  const createNote = (content: string) => {
    if (!canRead || !selectedText || !content.trim()) return;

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
      isPrivate: !isPublicAnnotation,
      tags: [],
    };

    createAnnotationMutation.mutate(annotation);
    setSelectedText("");
    setSelectionRange(null);
    setNoteContent("");
  };

  // Create bookmark
  const createBookmark = () => {
    if (!canRead) return;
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
    return wordsRead;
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

  if (!hasChapters) {
    return (
      <div className="container mx-auto px-4 py-12">
        <Card className="mx-auto max-w-lg text-center">
          <CardContent className="p-8">
            <BookOpen className="mx-auto mb-4 h-12 w-12 text-muted-foreground" aria-hidden="true" />
            <h1 className="mb-2 text-2xl font-semibold">No chapters yet</h1>
            <p className="mb-6 text-muted-foreground">
              {book.title} doesn't have any chapters to read yet. Check back when the author adds one.
            </p>
            <Button variant="outline" onClick={() => navigate("/books")}>Back to Library</Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const currentChapterData = book.chapters[currentChapter];

  return (
    <div className="relative flex h-screen min-w-0 bg-background">
      {/* Sidebar - Navigation & Annotations */}
      <div className={`${showMobileContents ? "flex absolute inset-y-0 left-0 z-20 w-[min(20rem,100%)]" : "hidden"} lg:static lg:flex lg:w-80 shrink-0 border-r bg-card flex-col`}>
        <Button variant="ghost" className="min-h-11 lg:hidden" onClick={() => setShowMobileContents(false)}>Close contents</Button>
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
                      aria-current={index === currentChapter ? "location" : undefined}
                      data-current-chapter={index === currentChapter}
                      className="w-full justify-start mb-2 h-auto p-3"
                      onClick={() => setCurrentChapter(index)}
                    >
                      <div className="text-left">
                        <div className="font-medium">
                          {chapter.title}
                          {index === currentChapter && <span className="ml-2 text-xs font-bold">Current chapter</span>}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {chapter.wordCount} words
                        </div>
                      </div>
                    </Button>
                  ))}
                </div>
              </ScrollArea>
            </TabsContent>

            <TabsContent value="annotations" className="h-full m-0 flex flex-col">
                  {/* My Notes / Reader Notes sub-tabs — outside ScrollArea so click events work */}
                  <div className="flex gap-1 mx-4 mt-4 mb-2 bg-muted rounded-lg p-1 shrink-0">
                    <button
                      data-testid="annotation-tab-mine"
                      type="button"
                      aria-pressed={annotationTab === 'mine'}
                      onClick={() => setAnnotationTab('mine')}
                      className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors flex items-center justify-center gap-1 ${annotationTab === 'mine' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      <Lock className="w-3 h-3" /> My Notes
                    </button>
                    <button
                      data-testid="annotation-tab-community"
                      type="button"
                      aria-pressed={annotationTab === 'community'}
                      onClick={() => setAnnotationTab('community')}
                      className={`flex-1 text-xs py-1.5 rounded-md font-medium transition-colors flex items-center justify-center gap-1 ${annotationTab === 'community' ? 'bg-background shadow-sm' : 'text-muted-foreground hover:text-foreground'}`}
                    >
                      <Globe className="w-3 h-3" /> Reader Notes
                      {publicAnnotations.length > 0 && (
                        <span className="ml-1 bg-primary text-primary-foreground text-[10px] rounded-full px-1.5 py-0.5 leading-none">{publicAnnotations.length}</span>
                      )}
                    </button>
                  </div>

              <ScrollArea className="flex-1">
                <div className="px-4 pb-4">
                  {annotationTab === 'mine' && (
                    <>
                      {annotations.map((annotation: any) => (
                        <Card key={annotation.id} className="mb-3">
                          <CardContent className="p-3">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1.5">
                                <Badge variant="secondary" className="text-xs">
                                  {annotation.annotationType || annotation.type}
                                </Badge>
                                <Badge variant={annotation.isPrivate ? "outline" : "default"} className="text-xs gap-0.5">
                                  {annotation.isPrivate ? <><Lock className="w-2.5 h-2.5" /> Private</> : <><Globe className="w-2.5 h-2.5" /> Public</>}
                                </Badge>
                              </div>
                              <div className="flex items-center gap-1">
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0"
                                  title={annotation.isPrivate ? "Make public" : "Make private"}
                                  onClick={() => togglePrivacyMutation.mutate({ id: annotation.id, isPrivate: !annotation.isPrivate })}
                                >
                                  {annotation.isPrivate ? <Globe className="w-3 h-3 text-muted-foreground" /> : <Lock className="w-3 h-3 text-muted-foreground" />}
                                </Button>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                                  onClick={() => deleteAnnotationMutation.mutate(annotation.id)}
                                >
                                  <Trash2 className="w-3 h-3" />
                                </Button>
                              </div>
                            </div>

                            {annotation.selectedText && (
                              <blockquote className="border-l-2 pl-2 mb-2" style={{ borderColor: annotation.color || '#ffeb3b' }}>
                                <p className="text-sm text-muted-foreground italic">"{annotation.selectedText}"</p>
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
                        <div className="text-center py-8 text-muted-foreground">
                          <StickyNote className="w-8 h-8 mx-auto mb-2 opacity-40" />
                          <p className="text-sm">No annotations yet.</p>
                          <p className="text-xs mt-1">Select text in the reader to highlight or add a note.</p>
                        </div>
                      )}
                    </>
                  )}

                  {annotationTab === 'community' && (
                    <>
                      {/* Community note compose form */}
                      <div className="mb-4 rounded-lg border bg-muted/30 p-3">
                        <p className="text-xs font-medium mb-2 flex items-center gap-1.5">
                          <Globe className="w-3 h-3 text-primary" /> Share a note with readers
                        </p>
                        <Textarea
                          data-testid="community-note-textarea"
                          placeholder="Share your thoughts on this chapter..."
                          rows={2}
                          className="text-sm resize-none mb-2"
                          value={noteContent}
                          onChange={(e) => setNoteContent(e.target.value)}
                        />
                        <Button
                          data-testid="share-community-button"
                          size="sm"
                          className="w-full"
                          disabled={!noteContent.trim() || createAnnotationMutation.isPending}
                          onClick={() => {
                            const annotation = {
                              bookId: parseInt(bookId!),
                              chapterId: currentChapterId,
                              annotationType: 'note',
                              content: noteContent,
                              isPrivate: false,
                              color: '#4caf50',
                              tags: [],
                            };
                            createAnnotationMutation.mutate(annotation, {
                              onSuccess: () => {
                                setNoteContent("");
                                queryClient.invalidateQueries({ queryKey: ['/api/annotations/public', bookId] });
                              },
                            });
                          }}
                        >
                          <Globe className="w-3 h-3 mr-1.5" />
                          {createAnnotationMutation.isPending ? "Sharing..." : "Share with Community"}
                        </Button>
                      </div>

                      {/* Sort + Count header */}
                      <div className="flex items-center justify-between mb-3">
                        <p className="text-xs text-muted-foreground flex items-center gap-1">
                          <Users className="w-3 h-3" />
                          {publicAnnotations.length} reader note{publicAnnotations.length !== 1 ? 's' : ''}
                        </p>
                        <div className="flex gap-1">
                          <Button
                            variant={communitySort === 'recent' ? 'default' : 'ghost'}
                            size="sm"
                            className="h-6 px-2 text-xs"
                            onClick={() => setCommunitySort('recent')}
                          >
                            Recent
                          </Button>
                          <Button
                            variant={communitySort === 'liked' ? 'default' : 'ghost'}
                            size="sm"
                            className="h-6 px-2 text-xs"
                            onClick={() => setCommunitySort('liked')}
                          >
                            ♥ Top
                          </Button>
                        </div>
                      </div>

                      {publicAnnotations.map((ann: PublicAnnotation) => {
                        return (
                        <Card key={ann.id} className="mb-3 border-l-4" style={{ borderLeftColor: ann.color || '#ffeb3b' }}>
                          <CardContent className="p-3">
                            <div className="flex items-center gap-2 mb-2">
                              <UserCircle className="w-4 h-4 text-muted-foreground shrink-0" />
                              <span className="text-xs font-medium">{ann.authorName}</span>
                              <Badge variant="outline" className="text-xs ml-auto">{ann.annotationType}</Badge>
                            </div>

                            {ann.selectedText && (
                              <blockquote className="border-l-2 border-muted pl-2 mb-2">
                                <p className="text-sm text-muted-foreground italic">"{ann.selectedText}"</p>
                              </blockquote>
                            )}

                            {ann.content && (
                              <p className="text-sm">{ann.content}</p>
                            )}

                            <div className="flex items-center justify-between mt-2">
                              <p className="text-xs text-muted-foreground">
                                {new Date(ann.createdAt).toLocaleDateString()}
                              </p>
                              {isAuthenticated && (
                                <button
                                  onClick={() => likeAnnotationMutation.mutate(ann.id)}
                                  disabled={likeAnnotationMutation.isPending}
                                  className={`flex items-center gap-1 text-xs px-2 py-0.5 rounded-full transition-colors ${
                                    likedAnnotationIds.has(ann.id)
                                      ? 'bg-red-100 text-red-600 dark:bg-red-900/30 dark:text-red-400'
                                      : 'text-muted-foreground hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20'
                                  }`}
                                >
                                  <span>{likedAnnotationIds.has(ann.id) ? '♥' : '♡'}</span>
                                  <span>{ann.likeCount}</span>
                                </button>
                              )}
                              {!isAuthenticated && ann.likeCount > 0 && (
                                <span className="flex items-center gap-1 text-xs text-muted-foreground">
                                  <span>♥</span>
                                  <span>{ann.likeCount}</span>
                                </span>
                              )}
                            </div>
                          </CardContent>
                        </Card>
                        );
                      })}

                      {publicAnnotations.length === 0 && (
                        <div className="text-center py-8 text-muted-foreground">
                          <MessageCircle className="w-8 h-8 mx-auto mb-2 opacity-40" />
                          <p className="text-sm">No community notes yet.</p>
                          <p className="text-xs mt-1">Be the first to share a public annotation for this chapter!</p>
                        </div>
                      )}
                    </>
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
      <div className="min-w-0 flex-1 flex flex-col">
        {/* Toolbar */}
        <div className="border-b bg-card px-3 py-2 flex flex-wrap gap-2 items-center justify-between">
          <Button variant="outline" className="min-h-11 lg:hidden" onClick={() => setShowMobileContents(true)}>Contents</Button>
          <div className="flex items-center gap-2">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setCurrentChapter(Math.max(0, currentChapter - 1))}
              disabled={currentChapter === 0}
            >
              <ChevronLeft className="w-4 h-4" />
            </Button>
            
            <span className="text-sm text-foreground">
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
              {progressPercentage}% complete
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
                <PopoverContent className="w-84">
                  <div className="space-y-3">
                    {/* Selected text preview */}
                    <div className="rounded bg-muted px-2 py-1.5">
                      <p className="text-xs text-muted-foreground italic line-clamp-2">"{selectedText}"</p>
                    </div>

                    {/* Public / Private toggle */}
                    <div className="flex items-center justify-between rounded-lg border p-2.5">
                      <div className="flex items-center gap-2">
                        {isPublicAnnotation ? <Globe className="w-4 h-4 text-primary" /> : <Lock className="w-4 h-4 text-muted-foreground" />}
                        <div>
                          <p className="text-xs font-medium">{isPublicAnnotation ? 'Share with community' : 'Keep private'}</p>
                          <p className="text-[11px] text-muted-foreground">{isPublicAnnotation ? 'Visible to other readers' : 'Only you can see this'}</p>
                        </div>
                      </div>
                      <Switch
                        checked={isPublicAnnotation}
                        onCheckedChange={setIsPublicAnnotation}
                      />
                    </div>

                    <Separator />

                    <div>
                      <Label className="text-xs font-medium mb-2 block">Highlight color</Label>
                      <div className="flex gap-2">
                        {['#ffeb3b', '#ff9800', '#4caf50', '#2196f3', '#9c27b0'].map(color => (
                          <Button
                            key={color}
                            size="sm"
                            className="w-8 h-8 p-0 ring-offset-background focus:ring-2 focus:ring-ring"
                            style={{ backgroundColor: color }}
                            onClick={() => createHighlight(color)}
                          />
                        ))}
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div>
                      <Label className="text-xs font-medium mb-2 block">Add a note</Label>
                      <Textarea
                        placeholder="Share your thoughts..."
                        rows={3}
                        value={noteContent}
                        onChange={(e) => setNoteContent(e.target.value)}
                      />
                      <div className="flex items-center justify-between mt-2">
                        <p className="text-xs text-muted-foreground">Or press Ctrl+Enter</p>
                        <Button
                          size="sm"
                          disabled={!noteContent.trim()}
                          onClick={() => createNote(noteContent)}
                        >
                          {isPublicAnnotation ? <><Globe className="w-3 h-3 mr-1" /> Share note</> : <><Lock className="w-3 h-3 mr-1" /> Save note</>}
                        </Button>
                      </div>
                    </div>
                  </div>
                </PopoverContent>
              </Popover>
            )}
          </div>
        </div>

        {/* Reading Content */}
        <ScrollArea className="book-reader-scroll min-w-0 flex-1">
          <div
            id="book-reader-content"
            ref={contentRef}
              className="mx-auto w-full min-w-0 p-4 sm:p-8"
            style={{
              maxWidth: `${currentPreferences.pageWidth}px`,
              fontFamily: currentPreferences.fontFamily,
              fontSize: `${currentPreferences.fontSize}px`,
              lineHeight: currentPreferences.lineHeight,
              ...getThemeStyles(),
              "--reader-ink": getThemeStyles().color,
            } as CSSProperties}
            onMouseUp={handleTextSelection}
            onTouchEnd={handleTextSelection}
          >
            <h1 className="text-3xl font-bold mb-6">{currentChapterData?.title}</h1>
            <ChapterNarrationControls speech={narration} content={currentChapterData?.content || ""} />
            
            <div
              className="book-reader-prose prose prose-lg max-w-none"
              dangerouslySetInnerHTML={{
                __html: currentChapterData?.content?.replace(/\n/g, '<br />') || ''
              }}
            />

            {/* Community Marginalia Strip */}
            {publicAnnotations.length > 0 && (
              <div className="mt-8 rounded-xl border border-dashed border-primary/30 bg-primary/5 p-4">
                <div className="flex items-center gap-2 mb-3">
                  <MessageCircle className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-primary">
                    {publicAnnotations.length} reader note{publicAnnotations.length !== 1 ? 's' : ''} for this chapter
                  </span>
                  <button
                    className="ml-auto text-xs text-primary underline underline-offset-2"
                    onClick={() => setAnnotationTab('community')}
                  >
                    See all →
                  </button>
                </div>
                <div className="space-y-2">
                  {publicAnnotations.slice(0, 3).map((ann) => (
                    <div key={ann.id} className="flex items-start gap-2">
                      <div
                        className="w-1 rounded-full shrink-0 mt-1"
                        style={{ backgroundColor: ann.color || '#ffeb3b', height: '100%', minHeight: '32px' }}
                      />
                      <div className="min-w-0">
                        {ann.selectedText && (
                          <p className="text-xs text-muted-foreground italic mb-0.5 line-clamp-1">"{ann.selectedText}"</p>
                        )}
                        {ann.content && (
                          <p className="text-sm line-clamp-2">{ann.content}</p>
                        )}
                        <p className="text-[11px] text-muted-foreground mt-0.5">— {ann.authorName}</p>
                      </div>
                    </div>
                  ))}
                  {publicAnnotations.length > 3 && (
                    <p className="text-xs text-muted-foreground text-center pt-1">
                      +{publicAnnotations.length - 3} more in the Community tab
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Voice Reader Controls */}
            <div className="mt-8 rounded-lg bg-card p-3 text-card-foreground">
              <VoiceReaderControls
                speech={narration}
                key={`${bookId}:${currentChapterId}`}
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
            <div className="flex flex-wrap gap-3 justify-between items-center mt-12 pt-8 border-t">
              <Button
                variant="outline"
                className="reader-secondary-control"
                onClick={() => setCurrentChapter(Math.max(0, currentChapter - 1))}
                disabled={currentChapter === 0}
              >
                <ChevronLeft className="w-4 h-4 mr-2" />
                Previous Chapter
              </Button>

              <div className="reader-paper-note text-sm">
                {currentChapterData?.wordCount} words • {Math.ceil(currentChapterData?.wordCount / 250)} min read
              </div>

              <Button
                variant="outline"
                className="reader-secondary-control"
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
          <div className="flex flex-wrap gap-2 items-center justify-between">
            <div className="flex flex-wrap items-center gap-4">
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