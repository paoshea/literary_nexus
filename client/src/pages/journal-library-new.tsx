import React, { useState, useEffect, useMemo } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { 
  Search, 
  Clock, 
  BookOpen,
  Edit,
  Share2,
  Eye,
  Grid,
  List,
  Plus,
  Star,
  Camera,
  FileText,
  Calendar,
  Tag,
  Trash2
} from "lucide-react";
import { AdvancedSearchFilters, QuickSearchPresets } from "@/components/advanced-search-filters";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

interface JournalStory {
  id: number;
  title: string;
  description: string;
  template: 'journal' | 'photo_story' | 'modern' | 'vintage' | 'magazine';
  status: 'draft' | 'published';
  createdAt: string;
  updatedAt: string;
  tags: string[];
  chapters: any[];
  photos: any[];
  settings: any;
  coverImageUrl?: string;
  shareUrl?: string;
  publishedAt?: string;
  viewCount?: number;
  slug?: string;
  entryCount?: number;
  photoCount?: number;
  wordCount?: number;
  lastModified?: string;
  isStarred?: boolean;
}

export default function JournalLibrary() {
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();
  const { toast } = useToast();

  // Delete mutation
  const deleteMutation = useMutation({
    mutationFn: async (storyId: number) => {
      const response = await fetch(`/api/photo-stories/${storyId}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      if (!response.ok) {
        throw new Error('Failed to delete story');
      }
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
      toast({
        title: "Story deleted",
        description: "The story has been successfully deleted.",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to delete the story. Please try again.",
        variant: "destructive",
      });
    }
  });

  // Handle delete with confirmation
  const handleDelete = (storyId: number, storyTitle: string) => {
    if (window.confirm(`Are you sure you want to delete "${storyTitle}"? This action cannot be undone.`)) {
      deleteMutation.mutate(storyId);
    }
  };
  
  // Clear and refetch photo stories when authentication changes
  React.useEffect(() => {
    if (isAuthenticated) {
      queryClient.resetQueries({ queryKey: ['/api/photo-stories'] });
    }
  }, [isAuthenticated, queryClient]);

  // Fetch photo stories from API
  const { data: photoStoriesData = [], isLoading, error } = useQuery({
    queryKey: ['/api/photo-stories'],
    queryFn: async () => {
      console.log('=== FETCHING PHOTO STORIES ===');
      const response = await fetch('/api/photo-stories', {
        credentials: 'include',
      });
      
      if (response.status === 401) {
        console.log('Authentication required for photo stories');
        return [];
      }
      
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      const data = await response.json();
      console.log('=== API RESPONSE ===');
      console.log('Raw data:', JSON.stringify(data, null, 2));
      console.log('Data length:', data?.length);
      console.log('Story IDs:', data.map((s: any) => s.id));
      
      return Array.isArray(data) ? data : [];
    },
    enabled: isAuthenticated,
    retry: false,
    staleTime: 0, // Always fresh
    refetchOnMount: true,
    refetchOnWindowFocus: false
  });

  // Transform API data to journal stories format
  const stories = useMemo(() => {
    if (!isAuthenticated || !Array.isArray(photoStoriesData)) return [];
    
    console.log('Raw photo stories data:', photoStoriesData);
    console.log('Number of stories:', photoStoriesData.length);
    
    // Ensure uniqueness and log duplicates for debugging
    const seen = new Set();
    const duplicates: any[] = [];
    const uniqueStories = photoStoriesData.filter((story: any) => {
      if (seen.has(story.id)) {
        duplicates.push(story.id);
        return false;
      }
      seen.add(story.id);
      return true;
    });
    
    if (duplicates.length > 0) {
      console.log('Found duplicate story IDs:', duplicates);
    }
    
    console.log('Unique stories after deduplication:', uniqueStories.length);
    
    return uniqueStories.map((story: any) => {
      // Handle storyData parsing if it exists
      let storyData = story.storyData;
      if (typeof storyData === 'string') {
        try {
          storyData = JSON.parse(storyData);
        } catch (e) {
          storyData = { photos: [], chapters: [] };
        }
      }
      
      const photos = storyData?.photos || story.photos || [];
      const chapters = storyData?.chapters || story.chapters || [];
      
      return {
        id: story.id,
        title: story.title || 'Untitled Story',
        description: story.description || '',
        template: story.template || 'journal',
        status: story.isPublic ? 'published' : 'draft',
        createdAt: story.createdAt,
        updatedAt: story.updatedAt || story.createdAt,
        tags: Array.isArray(story.tags) ? story.tags : [],
        chapters: chapters,
        photos: photos,
        settings: story.settings || { theme: 'modern' },
        coverImageUrl: story.coverImageUrl || '',
        shareUrl: story.shareUrl || '',
        publishedAt: story.publishedAt || story.createdAt,
        viewCount: story.viewCount || 0,
        slug: story.slug || '',
        entryCount: chapters.length || 0,
        photoCount: photos.length || 0,
        wordCount: story.wordCount || 0,
        lastModified: story.updatedAt || story.createdAt,
        isStarred: false
      };
    });
  }, [isAuthenticated, photoStoriesData]);

  // State for filtering and search
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [statusFilter, setStatusFilter] = useState<"all" | "draft" | "published">("all");
  const [dateRange, setDateRange] = useState<{ start?: Date; end?: Date }>({});
  const [sortBy, setSortBy] = useState<"lastModified" | "created" | "title" | "wordCount">("lastModified");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");

  // Get all unique tags
  const allTags = useMemo(() => {
    const tags = stories.flatMap(story => story.tags);
    return Array.from(new Set(tags)).sort();
  }, [stories]);

  // Filter and sort stories
  const filteredStories = useMemo(() => {
    let filtered = stories;

    // Search filter
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(story =>
        story.title.toLowerCase().includes(query) ||
        story.description.toLowerCase().includes(query) ||
        story.tags.some((tag: string) => tag.toLowerCase().includes(query))
      );
    }

    // Status filter
    if (statusFilter !== "all") {
      filtered = filtered.filter(story => story.status === statusFilter);
    }

    // Tags filter
    if (selectedTags.length > 0) {
      filtered = filtered.filter(story =>
        selectedTags.every(tag => story.tags.includes(tag))
      );
    }

    // Date range filter
    if (dateRange.start) {
      filtered = filtered.filter(story => {
        const storyDate = new Date(story.createdAt);
        return storyDate >= dateRange.start!;
      });
    }
    if (dateRange.end) {
      filtered = filtered.filter(story => {
        const storyDate = new Date(story.createdAt);
        return storyDate <= dateRange.end!;
      });
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case "created":
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        case "lastModified":
          aValue = new Date(a.lastModified || a.createdAt);
          bValue = new Date(b.lastModified || b.createdAt);
          break;
        case "title":
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case "wordCount":
          aValue = a.wordCount || 0;
          bValue = b.wordCount || 0;
          break;
        default:
          return 0;
      }

      if (aValue < bValue) return sortOrder === "asc" ? -1 : 1;
      if (aValue > bValue) return sortOrder === "asc" ? 1 : -1;
      return 0;
    });

    return filtered;
  }, [stories, searchQuery, statusFilter, selectedTags, dateRange, sortBy, sortOrder]);

  // Recent activity data (top 5 most recently modified)
  const recentActivity = useMemo(() => {
    if (isLoading || !photoStoriesData || photoStoriesData.length === 0) {
      return [];
    }
    
    // Additional deduplication for recent activity
    const uniqueStories = stories.filter((story, index, self) => 
      index === self.findIndex(s => s.id === story.id)
    );
    
    return uniqueStories
      .sort((a, b) => new Date(b.lastModified || b.createdAt).getTime() - new Date(a.lastModified || a.createdAt).getTime())
      .slice(0, 5);
  }, [stories, isLoading, photoStoriesData]);

  if (!isAuthenticated) {
    return (
      <div className="container mx-auto py-8">
        <div className="text-center">
          <h1 className="text-3xl font-bold mb-4">Journal Library</h1>
          <p className="text-muted-foreground mb-8">Please log in to view your stories</p>
          <Button onClick={() => window.location.href = '/api/login'}>
            Log In
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold">Journal Library</h1>
          <p className="text-muted-foreground">Manage and explore your photo stories and journal entries</p>
        </div>
        <Button onClick={() => window.location.href = '/photo-story-creation'} className="gap-2">
          <Plus className="w-4 h-4" />
          Create New Story
        </Button>
      </div>

      {/* Recent Activity Section - Moved to top */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Clock className="w-5 h-5" />
            Recent Activity
          </CardTitle>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="space-y-3">
              {[...Array(3)].map((_, i) => (
                <div key={i} className="flex items-center gap-3 p-3">
                  <div className="w-5 h-5 bg-gray-200 rounded animate-pulse"></div>
                  <div className="flex-grow">
                    <div className="w-32 h-4 bg-gray-200 rounded animate-pulse mb-2"></div>
                    <div className="w-48 h-3 bg-gray-200 rounded animate-pulse"></div>
                  </div>
                  <div className="w-16 h-3 bg-gray-200 rounded animate-pulse"></div>
                </div>
              ))}
            </div>
          ) : recentActivity.length === 0 ? (
            <p className="text-muted-foreground text-center py-8">
              No recent activity. Create your first story to get started!
            </p>
          ) : (
            <div className="space-y-3">
              {recentActivity.map((story) => (
                <div 
                  key={`recent-${story.id}`} 
                  className="flex items-center gap-3 p-3 rounded-lg border hover:bg-muted/50 transition-colors group"
                >
                  <div className="flex-shrink-0">
                    {story.template === 'journal' ? (
                      <FileText className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Camera className="w-5 h-5 text-green-600" />
                    )}
                  </div>
                  <div 
                    className="flex-grow min-w-0 cursor-pointer"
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
                      
                      window.location.href = getEditorUrl(story.template, story.id);
                    }}
                  >
                    <h4 className="font-medium truncate group-hover:text-primary">{story.title}</h4>
                    <p className="text-sm text-muted-foreground">
                      {story.status === 'published' ? 'Published' : 'Draft'} • {story.entryCount} entries • {story.photoCount} photos
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="text-right text-sm text-muted-foreground">
                      {format(new Date(story.lastModified || story.createdAt), 'MMM d')}
                    </div>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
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
                        
                        window.location.href = getEditorUrl(story.template, story.id);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleDelete(story.id, story.title);
                      }}
                      className="opacity-0 group-hover:opacity-100 transition-opacity text-destructive hover:text-destructive"
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {/* Search and Filters */}
      <Card>
        <CardHeader>
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-grow">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-4 h-4" />
                <Input
                  placeholder="Search stories, tags, or content..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="pl-10"
                />
              </div>
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === "grid" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("grid")}
              >
                <Grid className="w-4 h-4" />
              </Button>
              <Button
                variant={viewMode === "list" ? "default" : "outline"}
                size="sm"
                onClick={() => setViewMode("list")}
              >
                <List className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </CardHeader>
      </Card>

      {/* Stories Grid/List */}
      {isLoading ? (
        <div className="flex justify-center py-8">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
        </div>
      ) : filteredStories.length === 0 ? (
        <Card>
          <CardContent className="text-center py-12">
            <BookOpen className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No stories found</h3>
            <p className="text-muted-foreground mb-4">
              {stories.length === 0 
                ? "Start creating your first photo story or journal entry"
                : "Try adjusting your search criteria or create a new story"
              }
            </p>
            <Button onClick={() => window.location.href = '/photo-story-creation'}>
              Create Your First Story
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className={viewMode === "grid" 
          ? "grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" 
          : "space-y-4"
        }>
          {filteredStories.map((story) => (
            <Card key={`grid-${story.id}`} className="hover:shadow-md transition-shadow cursor-pointer" 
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
                    
                    window.location.href = getEditorUrl(story.template, story.id);
                  }}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-3">
                  <div className="flex items-center gap-2">
                    {story.template === 'journal' ? (
                      <FileText className="w-5 h-5 text-blue-600" />
                    ) : (
                      <Camera className="w-5 h-5 text-green-600" />
                    )}
                    <Badge variant={story.status === 'published' ? 'default' : 'secondary'}>
                      {story.status}
                    </Badge>
                  </div>
                  {story.isStarred && <Star className="w-4 h-4 text-yellow-500 fill-current" />}
                </div>
                
                <h3 className="font-semibold mb-2 line-clamp-1">{story.title}</h3>
                <p className="text-sm text-muted-foreground mb-3 line-clamp-2">{story.description}</p>
                
                <div className="flex flex-wrap gap-1 mb-3">
                  {story.tags.slice(0, 3).map((tag: string) => (
                    <Badge key={tag} variant="outline" className="text-xs">
                      {tag}
                    </Badge>
                  ))}
                  {story.tags.length > 3 && (
                    <Badge variant="outline" className="text-xs">
                      +{story.tags.length - 3}
                    </Badge>
                  )}
                </div>
                
                <div className="flex items-center justify-between text-sm text-muted-foreground mb-3">
                  <span>{story.entryCount} entries</span>
                  <span>{story.photoCount} photos</span>
                  <span>{story.wordCount} words</span>
                </div>
                
                <div className="flex items-center justify-between">
                  <span className="text-xs text-muted-foreground">
                    {format(new Date(story.lastModified || story.createdAt), 'MMM d, yyyy')}
                  </span>
                  <div className="flex gap-1">
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.location.href = `/photo-story-creation?edit=${story.id}`;
                      }}
                      title="Edit Story"
                    >
                      <Edit className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.location.href = `/photo-story-sharing?id=${story.id}`;
                      }}
                      title="Share Story"
                    >
                      <Share2 className="w-4 h-4" />
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="sm"
                      onClick={(e) => {
                        e.stopPropagation();
                        window.location.href = `/photo-story-viewer?id=${story.id}`;
                      }}
                      title="View Story"
                    >
                      <Eye className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}