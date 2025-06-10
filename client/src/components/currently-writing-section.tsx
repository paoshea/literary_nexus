import { useState, useEffect } from "react";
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

const mockInProgressBooks: BookProject[] = [
  {
    id: "book-1",
    title: "Portugal Travel Adventures",
    description: "My incredible journey through Portugal's stunning landscapes and culture",
    template: "journal",
    status: "in_progress",
    progress: 65,
    wordCount: 12500,
    targetWordCount: 20000,
    lastModified: "2024-06-08T10:30:00Z",
    createdAt: "2024-05-01T09:00:00Z",
    isStarred: true,
    entryCount: 18,
    photoCount: 87
  },
  {
    id: "book-2", 
    title: "Mountain Hiking Chronicles",
    description: "Adventures and discoveries in mountain trails across different seasons",
    template: "photo_story",
    status: "draft",
    progress: 25,
    wordCount: 3200,
    lastModified: "2024-06-07T15:45:00Z",
    createdAt: "2024-06-01T08:00:00Z",
    isStarred: false,
    entryCount: 6,
    photoCount: 45
  },
  {
    id: "book-3",
    title: "The Art of Mindful Living",
    description: "A memoir about finding peace and purpose in everyday moments",
    template: "memoir",
    status: "review",
    progress: 85,
    wordCount: 45000,
    targetWordCount: 50000,
    lastModified: "2024-06-08T14:20:00Z",
    createdAt: "2024-03-15T10:00:00Z",
    collaborators: 2,
    isStarred: true,
    chapterCount: 12
  },
  {
    id: "book-4",
    title: "Cooking Adventures with Family",
    description: "Recipes and stories from three generations of family cooking traditions",
    template: "photo_story",
    status: "ready_to_finalize",
    progress: 95,
    wordCount: 8500,
    targetWordCount: 9000,
    lastModified: "2024-06-08T09:15:00Z",
    createdAt: "2024-04-20T11:30:00Z",
    isStarred: false,
    entryCount: 24,
    photoCount: 156
  }
];

export function CurrentlyWritingSection() {
  const [books, setBooks] = useState<BookProject[]>(mockInProgressBooks);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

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
    setBooks(prev => prev.map(book => 
      book.id === bookId 
        ? { ...book, isStarred: !book.isStarred }
        : book
    ));
  };

  const getProgressColor = (progress: number) => {
    if (progress < 30) return "bg-red-500";
    if (progress < 70) return "bg-yellow-500";
    return "bg-green-500";
  };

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
              // Route to appropriate editor based on template
              const getEditorUrl = (template: string, storyId: number) => {
                switch (template) {
                  case 'journal':
                    return `/journal-library?edit=${storyId}`;
                  case 'modern':
                  case 'vintage': 
                  case 'magazine':
                    return `/photo-story-creation?edit=${storyId}&template=${template}`;
                  case 'photo_story':
                  default:
                    return `/photo-story-creation?edit=${storyId}`;
                }
              };
              
              window.location.href = getEditorUrl(book.template || 'photo_story', book.id);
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
                  <Star className={`w-3 h-3 ${book.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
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
                  {book.photoCount && (
                    <span>{book.photoCount} photos</span>
                  )}
                  {book.chapterCount && (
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