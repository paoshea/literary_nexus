import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { 
  BookOpen, 
  Edit3, 
  Clock, 
  Users, 
  Star,
  FileText,
  Camera,
  Eye,
  Plus
} from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";

interface BookProject {
  id: string;
  title: string;
  description: string;
  template: 'journal' | 'photo_story' | 'novel' | 'memoir';
  status: 'draft' | 'in_progress' | 'review' | 'ready_to_finalize';
  progress: number; // 0-100
  wordCount: number;
  targetWordCount?: number;
  lastModified: string;
  createdAt: string;
  collaborators?: number;
  isStarred: boolean;
  entryCount?: number;
  photoCount?: number;
  chapterCount?: number;
}

function CurrentlyWritingSection() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [localStarred, setLocalStarred] = useState<Record<string, boolean>>({});

  const starMutation = useMutation({
    mutationFn: (bookId: string) =>
      apiRequest('PATCH', `/api/books/${bookId}/featured`),
    onMutate: (bookId) => {
      setLocalStarred(prev => ({ ...prev, [bookId]: !prev[bookId] }));
    },
    onSuccess: (data: any, bookId) => {
      setLocalStarred(prev => ({ ...prev, [bookId]: data.isFeatured }));
      queryClient.invalidateQueries({ queryKey: ["/api/books", "author", user?.id] });
    },
    onError: (_err, bookId) => {
      setLocalStarred(prev => ({ ...prev, [bookId]: !prev[bookId] }));
      toast({ title: "Could not update starred status", variant: "destructive" });
    }
  });

  // Fetch real books data
  const { data: authorBooks = [] } = useQuery<any[]>({
    queryKey: ["/api/books", "author", user?.id],
    enabled: Boolean(user?.isAuthor && user?.id),
  });

  // Fetch real photo stories data  
  const { data: photoStories = [] } = useQuery<any[]>({
    queryKey: ["/api/photo-stories"],
    enabled: Boolean(user?.id),
  });

  // Combine and transform real data into BookProject format
  const books: BookProject[] = [
    // Transform books to BookProject format
    ...authorBooks
      .filter((book: any) => book.status !== 'published')
      .map((book: any) => ({
        id: book.id.toString(),
        title: book.title,
        description: book.description || "No description available",
        template: 'novel' as const,
        status: (book.status === 'draft' ? 'draft' : 
                book.status === 'in_progress' ? 'in_progress' : 
                book.status === 'review' ? 'review' : 'draft') as 'draft' | 'in_progress' | 'review' | 'ready_to_finalize',
        progress: Math.min(100, Math.floor((book.wordCount || 0) / (book.targetWordCount || 50000) * 100)),
        wordCount: book.wordCount || 0,
        targetWordCount: book.targetWordCount || 50000,
        lastModified: book.updatedAt || book.createdAt,
        createdAt: book.createdAt,
        isStarred: book.isFeatured ?? false,
        chapterCount: (() => {
          try {
            return book.chapters ? JSON.parse(book.chapters).length : 0;
          } catch {
            return 0;
          }
        })()
      })),
    // Transform photo stories to BookProject format
    ...photoStories
      .filter((story: any) => story.status !== 'published')
      .map((story: any) => {
        let storyData = {};
        let photos = [];
        let entryCount = 0;
        
        try {
          storyData = story.storyData ? JSON.parse(story.storyData) : {};
          entryCount = Object.keys(storyData).length;
        } catch {
          storyData = {};
          entryCount = 0;
        }
        
        try {
          photos = story.photos ? JSON.parse(story.photos) : [];
        } catch {
          photos = [];
        }
        
        return {
          id: `story-${story.id}`,
          title: story.title,
          description: story.description || "Photo story project",
          template: (story.template === 'journal' ? 'journal' : 'photo_story') as 'journal' | 'photo_story' | 'novel' | 'memoir',
          status: (story.status === 'draft' ? 'draft' : 'in_progress') as 'draft' | 'in_progress' | 'review' | 'ready_to_finalize',
          progress: Math.min(100, Math.floor((entryCount / 10) * 100)),
          wordCount: Math.floor(JSON.stringify(storyData).length / 5), // Rough word estimate
          lastModified: story.updatedAt || story.createdAt,
          createdAt: story.createdAt,
          isStarred: false,
          photoCount: photos.length,
          entryCount: entryCount
        };
      })
  ].sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime());

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft": return "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/20 dark:text-yellow-400";
      case "in_progress": return "bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400";
      case "review": return "bg-purple-100 text-purple-800 dark:bg-purple-900/20 dark:text-purple-400";
      case "ready_to_finalize": return "bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400";
      default: return "bg-gray-100 text-gray-800 dark:bg-gray-900/20 dark:text-gray-400";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "draft": return <Edit3 className="w-3 h-3" />;
      case "in_progress": return <BookOpen className="w-3 h-3" />;
      case "review": return <Eye className="w-3 h-3" />;
      case "ready_to_finalize": return <FileText className="w-3 h-3" />;
      default: return <BookOpen className="w-3 h-3" />;
    }
  };

  const getTemplateIcon = (template: string) => {
    switch (template) {
      case "photo_story": return <Camera className="w-4 h-4" />;
      case "journal": return <BookOpen className="w-4 h-4" />;
      case "novel": return <FileText className="w-4 h-4" />;
      case "memoir": return <FileText className="w-4 h-4" />;
      default: return <BookOpen className="w-4 h-4" />;
    }
  };

  const toggleStarred = (bookId: string) => {
    if (bookId.startsWith('story-')) return; // photo stories use different endpoint
    starMutation.mutate(bookId);
  };

  const isBookStarred = (book: BookProject) =>
    book.id in localStarred ? localStarred[book.id] : book.isStarred;

  if (books.length === 0) {
    return (
      <div className="mb-8">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-4">
          Currently Writing
        </h2>
        <div className="text-center py-8 bg-gray-50 dark:bg-gray-800 rounded-lg">
          <BookOpen className="w-12 h-12 text-gray-400 mx-auto mb-3" />
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            No books in progress. Start your first project!
          </p>
          <Button>
            <Plus className="w-4 h-4 mr-2" />
            Start Writing
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="mb-8">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold text-gray-900 dark:text-gray-100">
          Currently Writing
        </h2>
        <div className="text-sm text-gray-600 dark:text-gray-400">
          {books.length} project{books.length !== 1 ? 's' : ''} in progress
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
        {books.map((book) => (
          <Card 
            key={book.id}
            className="hover:shadow-lg transition-all duration-200 cursor-pointer group"
            onClick={() => {
              // Route to appropriate editor based on template and ID
              const getEditorUrl = (template: string, bookId: string) => {
                if (bookId.startsWith('story-')) {
                  const storyId = bookId.replace('story-', '');
                  switch (template) {
                    case 'journal':
                      return `/journal-library?edit=${storyId}`;
                    case 'photo_story':
                    default:
                      return `/photo-story-creation?edit=${storyId}`;
                  }
                } else {
                  return `/create-book?edit=${bookId}`;
                }
              };
              
              window.location.href = getEditorUrl(book.template, book.id);
            }}
          >
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-2">
                  {getTemplateIcon(book.template)}
                  <CardTitle className="text-sm font-medium line-clamp-1">
                    {book.title}
                  </CardTitle>
                </div>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={(e) => {
                    e.stopPropagation();
                    toggleStarred(book.id);
                  }}
                  className="h-6 w-6 p-0 opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <Star className={`w-3 h-3 ${isBookStarred(book) ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                </Button>
              </div>
              <p className="text-xs text-gray-600 dark:text-gray-400 line-clamp-2">
                {book.description}
              </p>
            </CardHeader>
            
            <CardContent className="pt-0 space-y-3">
              <div className="flex items-center justify-between">
                <Badge className={getStatusColor(book.status)} variant="outline">
                  {getStatusIcon(book.status)}
                  <span className="ml-1 capitalize text-xs">
                    {book.status.replace('_', ' ')}
                  </span>
                </Badge>
                <span className="text-xs text-gray-500">
                  {book.progress}%
                </span>
              </div>

              <div className="space-y-2">
                <Progress 
                  value={book.progress} 
                  className="h-1.5"
                />
                <div className="flex items-center justify-between text-xs text-gray-600 dark:text-gray-400">
                  <span>{book.wordCount.toLocaleString()} words</span>
                  {book.targetWordCount && (
                    <span>of {book.targetWordCount.toLocaleString()}</span>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between text-xs text-gray-500">
                <div className="flex items-center gap-3">
                  {book.entryCount && (
                    <span>{book.entryCount} entries</span>
                  )}
                  {book.photoCount && book.photoCount > 0 && (
                    <span>{book.photoCount} photos</span>
                  )}
                  {book.chapterCount && book.chapterCount > 0 && (
                    <span>{book.chapterCount} chapters</span>
                  )}
                  {book.collaborators && (
                    <div className="flex items-center gap-1">
                      <Users className="w-3 h-3" />
                      <span>{book.collaborators}</span>
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2 text-xs text-gray-500">
                <Clock className="w-3 h-3" />
                <span>Updated {format(new Date(book.lastModified), 'MMM d')}</span>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {books.length > 0 && (
        <div className="mt-4 text-center">
          <Button variant="outline" size="sm">
            View All Projects
          </Button>
        </div>
      )}
    </div>
  );
}

export { CurrentlyWritingSection };