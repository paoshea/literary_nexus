import { useState, useEffect, useMemo } from "react";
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
  Camera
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

// Demo data for guest users
const mockJournalStories: JournalStory[] = [
  {
    id: 1,
    title: "Portugal Travel Adventures",
    description: "My incredible journey through Portugal's stunning landscapes and culture",
    template: "journal",
    status: "published",
    createdAt: "2024-05-01T00:00:00Z",
    updatedAt: "2024-05-25T00:00:00Z",
    tags: ["Travel", "Portugal", "Food", "Culture"],
    chapters: [
      { id: "1", title: "Day 1: Arrival in Lisbon", content: "Amazing first day exploring the city...", photos: ["photo1"] },
      { id: "2", title: "Day 5: Porto Adventure", content: "The northern city captivated us...", photos: ["photo2"] }
    ],
    photos: [
      { id: "photo1", url: "/demo/portugal1.jpg", caption: "Lisbon sunset" },
      { id: "photo2", url: "/demo/porto.jpg", caption: "Porto riverside" }
    ],
    settings: { theme: "vintage" },
    coverImageUrl: "/demo/portugal-cover.jpg",
    shareUrl: "bookbridge.app/demo/portugal-travel",
    publishedAt: "2024-05-25T00:00:00Z",
    viewCount: 142,
    slug: "portugal-travel-adventures",
    entryCount: 8,
    photoCount: 12,
    wordCount: 2840,
    lastModified: "2024-05-25T00:00:00Z",
    isStarred: true
  },
  {
    id: 2,
    title: "Daily Reflections 2024",
    description: "Personal thoughts and daily experiences throughout the year",
    template: "journal",
    status: "draft",
    createdAt: "2024-01-01T00:00:00Z",
    updatedAt: "2024-05-26T00:00:00Z",
    tags: ["Personal", "Reflection", "Daily", "Growth"],
    chapters: [
      { id: "1", title: "January Goals", content: "Setting intentions for the new year...", photos: [] },
      { id: "2", title: "Spring Reflections", content: "Growth and change in my life...", photos: ["photo3"] }
    ],
    photos: [
      { id: "photo3", url: "/demo/reflection.jpg", caption: "Morning meditation" }
    ],
    settings: { theme: "modern" },
    slug: "daily-reflections-2024",
    entryCount: 42,
    photoCount: 18,
    wordCount: 8650,
    lastModified: "2024-05-26T00:00:00Z",
    isStarred: false
  },
  {
    id: 3,
    title: "Mountain Hiking Chronicles",
    description: "Adventures and discoveries in mountain trails",
    template: "photo_story",
    status: "published",
    createdAt: "2024-04-15T00:00:00Z",
    updatedAt: "2024-05-10T00:00:00Z",
    tags: ["Hiking", "Mountains", "Nature", "Adventure"],
    chapters: [
      { id: "1", title: "Trail Preparation", content: "Getting ready for the adventure...", photos: ["photo4", "photo5"] },
      { id: "2", title: "Summit Victory", content: "Reaching the top was incredible...", photos: ["photo6"] }
    ],
    photos: [
      { id: "photo4", url: "/demo/hiking-gear.jpg", caption: "Ready for the trail" },
      { id: "photo5", url: "/demo/mountain-view.jpg", caption: "Breathtaking views" },
      { id: "photo6", url: "/demo/summit.jpg", caption: "At the summit" }
    ],
    settings: { theme: "modern" },
    coverImageUrl: "/demo/mountain-cover.jpg",
    shareUrl: "bookbridge.app/demo/mountain-hiking",
    publishedAt: "2024-05-10T00:00:00Z",
    viewCount: 89,
    slug: "mountain-hiking-chronicles",
    entryCount: 15,
    photoCount: 32,
    wordCount: 4200,
    lastModified: "2024-05-10T00:00:00Z",
    isStarred: false
  }
];

export default function JournalLibrary() {
  const queryClient = useQueryClient();
  const { isAuthenticated, user } = useAuth();
  
  // For authenticated users, fetch from database; for guests, use demo data
  const { data: databaseStories = [], isLoading, error } = useQuery({
    queryKey: ['/api/photo-stories'],
    queryFn: () => apiRequest('GET', '/api/photo-stories'),
    enabled: isAuthenticated
  });

  // Transform photo stories to journal story format and ensure we have an array
  const transformedStories = useMemo(() => {
    if (!isAuthenticated) return mockJournalStories;
    
    if (!Array.isArray(databaseStories)) {
      console.log('Database stories is not an array:', databaseStories);
      return [];
    }
    
    console.log('Raw database stories:', databaseStories);
    
    const transformed = databaseStories.map((story: any) => {
      // Handle different data structures from the API
      let photos = [];
      let chapters = [];
      
      // Check if story has storyData field (JSON structure)
      if (story.storyData) {
        let storyData = story.storyData;
        if (typeof storyData === 'string') {
          try {
            storyData = JSON.parse(storyData);
          } catch (e) {
            console.error('Failed to parse storyData:', e);
            storyData = { photos: [], chapters: [] };
          }
        }
        photos = storyData?.photos || [];
        chapters = storyData?.chapters || [];
      } else {
        // Handle direct properties
        photos = story.photos || [];
        chapters = story.chapters || [];
      }
      
      return {
        id: story.id,
        title: story.title || 'Untitled',
        description: story.description || '',
        template: story.template || 'journal',
        status: story.isPublic ? 'published' : 'draft',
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
        createdAt: story.createdAt,
        isStarred: false
      };
    });
    
    console.log('Transformed stories:', transformed);
    return transformed;
  }, [isAuthenticated, databaseStories]);

  const stories = transformedStories;
  const [filteredStories, setFilteredStories] = useState<JournalStory[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("all");

  // Mutation for sharing a journal story
  const shareStoryMutation = useMutation({
    mutationFn: async (storyId: number) => {
      return await apiRequest('POST', `/api/photo-stories/${storyId}/share`);
    },
    onSuccess: () => {
      toast({
        title: "Story shared successfully",
        description: "Your journal has been shared and is now accessible via the share link."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
    },
    onError: (error: any) => {
      toast({
        title: "Share failed",
        description: error.message || "Failed to share the story. Please try again.",
        variant: "destructive"
      });
    }
  });

  // Mutation for publishing a journal story
  const publishStoryMutation = useMutation({
    mutationFn: async (storyId: number) => {
      const story = stories?.find(s => s.id === storyId);
      if (!story) throw new Error('Story not found');
      
      return await apiRequest('POST', '/api/photo-stories/publish', {
        title: story.title,
        description: story.description,
        storyData: {
          chapters: story.chapters,
          photos: story.photos,
          settings: story.settings
        },
        template: story.template,
        tags: story.tags,
        isPublic: true
      });
    },
    onSuccess: () => {
      toast({
        title: "Story published successfully",
        description: "Your journal is now publicly available."
      });
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
    },
    onError: (error: any) => {
      toast({
        title: "Publish failed",
        description: error.message || "Failed to publish the story. Please try again.",
        variant: "destructive"
      });
    }
  });
  const [dateRange, setDateRange] = useState<{ start?: Date; end?: Date }>({});
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("lastModified");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showStarredOnly, setShowStarredOnly] = useState(false);
  
  const { toast } = useToast();

  // Helper functions
  const toggleStarred = (storyId: number) => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please sign in to star stories.",
        variant: "destructive"
      });
      return;
    }
    // For demo, just show toast - in real app would update database
    toast({
      title: "Story starred",
      description: "Story has been added to your favorites."
    });
  };

  const handleShare = async (storyId: number) => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required", 
        description: "Please sign in to share stories.",
        variant: "destructive"
      });
      return;
    }
    shareStoryMutation.mutate(storyId);
  };

  const handlePublish = async (storyId: number) => {
    if (!isAuthenticated) {
      toast({
        title: "Authentication required",
        description: "Please sign in to publish stories.", 
        variant: "destructive"
      });
      return;
    }
    publishStoryMutation.mutate(storyId);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'published':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-100';
      case 'draft':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-100';
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-100';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'published':
        return <Eye className="w-3 h-3" />;
      case 'draft':
        return <Edit className="w-3 h-3" />;
      default:
        return <Clock className="w-3 h-3" />;
    }
  };

  // Get all available tags
  const allTags = Array.from(new Set(stories?.flatMap(story => story.tags) || []));
  
  // Get available years
  const availableYears = Array.from(new Set(
    stories?.map(story => new Date(story.createdAt).getFullYear()) || []
  )).sort((a, b) => b - a);

  // Filter and sort stories
  useEffect(() => {
    let filtered = stories || [];

    // Text search
    if (searchQuery) {
      filtered = filtered.filter(story => 
        story.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        story.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      );
    }

    // Tag filter
    if (selectedTags.length > 0) {
      filtered = filtered.filter(story => 
        selectedTags.every(tag => story.tags.includes(tag))
      );
    }

    // Status filter
    if (selectedStatus !== "all") {
      filtered = filtered.filter(story => story.status === selectedStatus);
    }

    // Template filter
    if (selectedTemplate !== "all") {
      filtered = filtered.filter(story => story.template === selectedTemplate);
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

    // Year filter
    if (selectedYear !== "all") {
      filtered = filtered.filter(story => 
        new Date(story.createdAt).getFullYear() === parseInt(selectedYear)
      );
    }

    // Starred filter
    if (showStarredOnly) {
      filtered = filtered.filter(story => story.isStarred);
    }

    // Sort
    filtered.sort((a, b) => {
      let aValue: any, bValue: any;
      
      switch (sortBy) {
        case "title":
          aValue = a.title.toLowerCase();
          bValue = b.title.toLowerCase();
          break;
        case "createdAt":
          aValue = new Date(a.createdAt);
          bValue = new Date(b.createdAt);
          break;
        case "lastModified":
          aValue = new Date(a.lastModified);
          bValue = new Date(b.lastModified);
          break;
        case "entryCount":
          aValue = a.entryCount;
          bValue = b.entryCount;
          break;
        case "wordCount":
          aValue = a.wordCount;
          bValue = b.wordCount;
          break;
        default:
          aValue = new Date(a.lastModified);
          bValue = new Date(b.lastModified);
      }

      if (sortOrder === "asc") {
        return aValue < bValue ? -1 : aValue > bValue ? 1 : 0;
      } else {
        return aValue > bValue ? -1 : aValue < bValue ? 1 : 0;
      }
    });

    setFilteredStories(filtered);
  }, [stories, searchQuery, selectedTags, selectedStatus, selectedTemplate, dateRange, selectedYear, sortBy, sortOrder, showStarredOnly]);

  return (
    <div className="container mx-auto px-2 sm:px-4 py-4 sm:py-8">
      <div className="mb-6 sm:mb-8">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">
              Journal Library
            </h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-400">
              Manage and organize your photo stories and journal entries
            </p>
          </div>
          <Button onClick={() => window.location.href = '/photo-story-creation'}>
            <Plus className="w-4 h-4 mr-2" />
            Create New Story
          </Button>
        </div>

        {/* Quick Search Presets */}
        <div className="mb-4">
          <label className="text-sm font-medium mb-2 block">Quick Search:</label>
          <QuickSearchPresets
            onPresetSelect={(filters) => {
              if (filters.template) setSelectedTemplate(filters.template);
              if (filters.status) setSelectedStatus(filters.status);
              if (filters.year) setSelectedYear(filters.year);
              if (filters.starredOnly !== undefined) setShowStarredOnly(filters.starredOnly);
              if (filters.sortBy) setSortBy(filters.sortBy);
              if (filters.sortOrder) setSortOrder(filters.sortOrder);
            }}
          />
        </div>

        {/* Main Search Bar */}
        <div className="flex flex-col sm:flex-row gap-4 mb-4">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
            <Input
              placeholder="Search by title, description, or tags..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
            />
          </div>
          
          <div className="flex gap-2">
            <Button
              variant={showStarredOnly ? "default" : "outline"}
              size="sm"
              onClick={() => setShowStarredOnly(!showStarredOnly)}
            >
              <Star className="w-4 h-4 mr-2" />
              Starred
            </Button>
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => setViewMode(viewMode === "grid" ? "list" : "grid")}
            >
              {viewMode === "grid" ? <List className="w-4 h-4" /> : <Grid className="w-4 h-4" />}
            </Button>
          </div>
        </div>

        {/* Advanced Search Filters */}
        <AdvancedSearchFilters
          filters={{
            query: searchQuery,
            tags: selectedTags,
            status: selectedStatus,
            template: selectedTemplate,
            year: selectedYear,
            dateRange: dateRange,
            sortBy: sortBy,
            sortOrder: sortOrder,
            starredOnly: showStarredOnly
          }}
          onFiltersChange={(filters) => {
            setSearchQuery(filters.query);
            setSelectedTags(filters.tags);
            setSelectedStatus(filters.status);
            setSelectedTemplate(filters.template);
            setSelectedYear(filters.year);
            setDateRange(filters.dateRange);
            setSortBy(filters.sortBy);
            setSortOrder(filters.sortOrder);
            setShowStarredOnly(filters.starredOnly);
          }}
          availableTags={allTags}
          availableYears={availableYears}
          className="mb-6"
        />
      </div>

      {/* Stories Grid/List */}
      {filteredStories.length === 0 ? (
        <div className="text-center py-12">
          <BookOpen className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 dark:text-gray-100 mb-2">
            No stories found
          </h3>
          <p className="text-gray-600 dark:text-gray-400 mb-4">
            Try adjusting your search criteria or create a new story
          </p>
          <Button onClick={() => window.location.href = '/photo-story-creation'}>
            <Plus className="w-4 h-4 mr-2" />
            Create Your First Story
          </Button>
        </div>
      ) : (
        <div className={viewMode === "grid" 
          ? "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6" 
          : "space-y-4"
        }>
          {filteredStories.map((story) => (
            <Card 
              key={story.id} 
              className={`hover:shadow-lg transition-all duration-200 cursor-pointer ${
                viewMode === "list" ? "flex" : ""
              }`}
              onClick={() => window.location.href = `/photo-story-creation?edit=${story.id}`}
            >
              {viewMode === "grid" ? (
                <>
                  {story.coverImage && (
                    <div className="aspect-video bg-gray-100 rounded-t-lg overflow-hidden">
                      <div className="w-full h-full bg-gradient-to-br from-blue-100 to-purple-100 flex items-center justify-center">
                        <Camera className="w-8 h-8 text-gray-400" />
                      </div>
                    </div>
                  )}
                  <CardHeader className="pb-2">
                    <div className="flex items-start justify-between">
                      <CardTitle className="text-lg line-clamp-2">{story.title}</CardTitle>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleStarred(story.id);
                        }}
                        className="h-8 w-8 p-0"
                      >
                        <Star className={`w-4 h-4 ${story.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                      </Button>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {story.description}
                    </p>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-3">
                      <div className="flex items-center justify-between">
                        <Badge className={getStatusColor(story.status)}>
                          {getStatusIcon(story.status)}
                          <span className="ml-1 capitalize">{story.status}</span>
                        </Badge>
                        <Badge variant="outline">
                          {story.template === "journal" ? "Journal" : "Photo Story"}
                        </Badge>
                      </div>

                      <div className="flex flex-wrap gap-1">
                        {story.tags.slice(0, 3).map(tag => (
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

                      <div className="grid grid-cols-3 gap-2 text-xs text-gray-600">
                        <div className="text-center">
                          <div className="font-medium">{story.entryCount}</div>
                          <div>Entries</div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium">{story.photoCount}</div>
                          <div>Photos</div>
                        </div>
                        <div className="text-center">
                          <div className="font-medium">{story.wordCount}</div>
                          <div>Words</div>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-xs text-gray-500">
                        <span>Modified {format(new Date(story.lastModified), 'MMM d, yyyy')}</span>
                        {story.shareUrl && (
                          <Button 
                            variant="ghost" 
                            size="sm"
                            onClick={(e) => {
                              e.stopPropagation();
                              window.open(`https://${story.shareUrl}`, '_blank');
                            }}
                            className="h-6 px-2"
                          >
                            <Eye className="w-3 h-3" />
                          </Button>
                        )}
                      </div>
                    </div>
                  </CardContent>
                </>
              ) : (
                <div className="flex w-full">
                  <div className="w-24 h-24 bg-gradient-to-br from-blue-100 to-purple-100 rounded-l-lg flex items-center justify-center flex-shrink-0">
                    <Camera className="w-6 h-6 text-gray-400" />
                  </div>
                  <div className="flex-1 p-4">
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="font-medium text-lg line-clamp-1">{story.title}</h3>
                      <div className="flex items-center gap-2">
                        <Badge className={getStatusColor(story.status)}>
                          {getStatusIcon(story.status)}
                          <span className="ml-1 capitalize">{story.status}</span>
                        </Badge>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={(e) => {
                            e.stopPropagation();
                            toggleStarred(story.id);
                          }}
                          className="h-6 w-6 p-0"
                        >
                          <Star className={`w-3 h-3 ${story.isStarred ? 'fill-yellow-400 text-yellow-400' : 'text-gray-400'}`} />
                        </Button>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-1 mb-2">
                      {story.description}
                    </p>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-xs text-gray-600">
                        <span>{story.entryCount} entries</span>
                        <span>{story.photoCount} photos</span>
                        <span>{story.wordCount} words</span>
                      </div>
                      <span className="text-xs text-gray-500">
                        {format(new Date(story.lastModified), 'MMM d, yyyy')}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </Card>
          ))}
        </div>
      )}

      {/* Recent Activity Section */}
      <div className="mt-12">
        <h2 className="text-xl font-bold text-gray-900 dark:text-gray-100 mb-6">
          Recent Activity
        </h2>
        <div className="space-y-3">
          {mockJournalStories
            .sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime())
            .slice(0, 5)
            .map((story) => (
              <div 
                key={`recent-${story.id}`}
                className="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-800 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer"
                onClick={() => window.location.href = `/photo-story-creation?edit=${story.id}`}
              >
                <div className="flex items-center gap-3">
                  <Clock className="w-4 h-4 text-gray-400" />
                  <div>
                    <h4 className="font-medium">{story.title}</h4>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Last modified {format(new Date(story.lastModified), 'MMM d, yyyy')}
                    </p>
                  </div>
                </div>
                <Badge className={getStatusColor(story.status)}>
                  {story.status}
                </Badge>
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}