import { useState, useEffect } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Search, 
  Calendar as CalendarIcon, 
  Filter, 
  Clock, 
  Tag, 
  BookOpen,
  Edit,
  Share2,
  Eye,
  Trash2,
  Grid,
  List,
  SortAsc,
  SortDesc,
  Plus,
  Star,
  Archive,
  Camera
} from "lucide-react";
import { TemplateTypeFilter } from "@/components/quick-journal-search";
import { AdvancedSearchFilters, QuickSearchPresets } from "@/components/advanced-search-filters";
import { useToast } from "@/hooks/use-toast";
import { format } from "date-fns";

interface JournalStory {
  id: string;
  title: string;
  description: string;
  template: 'journal' | 'photo_story';
  status: 'draft' | 'completed' | 'published';
  createdAt: string;
  lastModified: string;
  tags: string[];
  entryCount: number;
  photoCount: number;
  wordCount: number;
  dateRange?: { start: string; end?: string };
  coverImage?: string;
  isStarred: boolean;
  shareUrl?: string;
}

const mockJournalStories: JournalStory[] = [
  {
    id: "1",
    title: "Portugal Travel Adventures",
    description: "My incredible journey through Portugal's stunning landscapes and culture",
    template: "journal",
    status: "completed",
    createdAt: "2024-05-01",
    lastModified: "2024-05-25",
    tags: ["Travel", "Portugal", "Food", "Culture"],
    entryCount: 12,
    photoCount: 45,
    wordCount: 3200,
    dateRange: { start: "2024-05-01", end: "2024-05-20" },
    coverImage: "portugal-cover.jpg",
    isStarred: true,
    shareUrl: "bookbridge.app/demo-user/portugal-travel"
  },
  {
    id: "2",
    title: "Daily Reflections 2024",
    description: "Personal thoughts and daily experiences throughout the year",
    template: "journal",
    status: "draft",
    createdAt: "2024-01-01",
    lastModified: "2024-05-26",
    tags: ["Personal", "Reflection", "Daily", "Growth"],
    entryCount: 89,
    photoCount: 23,
    wordCount: 12500,
    dateRange: { start: "2024-01-01" },
    isStarred: false
  },
  {
    id: "3",
    title: "Mountain Hiking Chronicles",
    description: "Adventures and discoveries in mountain trails",
    template: "photo_story",
    status: "completed",
    createdAt: "2024-04-15",
    lastModified: "2024-05-10",
    tags: ["Hiking", "Mountains", "Nature", "Adventure"],
    entryCount: 8,
    photoCount: 67,
    wordCount: 1800,
    dateRange: { start: "2024-04-15", end: "2024-05-10" },
    coverImage: "mountain-cover.jpg",
    isStarred: true,
    shareUrl: "bookbridge.app/demo-user/mountain-hiking"
  },
  {
    id: "4",
    title: "Family Vacation Memories",
    description: "Special moments from our family summer vacation",
    template: "photo_story",
    status: "published",
    createdAt: "2024-06-01",
    lastModified: "2024-06-15",
    tags: ["Family", "Vacation", "Summer", "Beach"],
    entryCount: 15,
    photoCount: 89,
    wordCount: 2100,
    dateRange: { start: "2024-06-01", end: "2024-06-15" },
    coverImage: "family-vacation.jpg",
    isStarred: false,
    shareUrl: "bookbridge.app/demo-user/family-vacation"
  },
  {
    id: "5",
    title: "Cooking Journey",
    description: "Learning new recipes and culinary adventures",
    template: "journal",
    status: "draft",
    createdAt: "2024-03-10",
    lastModified: "2024-05-24",
    tags: ["Cooking", "Recipes", "Food", "Learning"],
    entryCount: 25,
    photoCount: 34,
    wordCount: 4500,
    dateRange: { start: "2024-03-10" },
    isStarred: false
  }
];

export default function JournalLibrary() {
  const [stories, setStories] = useState<JournalStory[]>(mockJournalStories);
  const [filteredStories, setFilteredStories] = useState<JournalStory[]>(mockJournalStories);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [selectedStatus, setSelectedStatus] = useState<string>("all");
  const [selectedTemplate, setSelectedTemplate] = useState<string>("all");
  const [dateRange, setDateRange] = useState<{ start?: Date; end?: Date }>({});
  const [selectedYear, setSelectedYear] = useState<string>("all");
  const [sortBy, setSortBy] = useState<string>("lastModified");
  const [sortOrder, setSortOrder] = useState<"asc" | "desc">("desc");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [showStarredOnly, setShowStarredOnly] = useState(false);
  
  const { toast } = useToast();

  // Get all available tags
  const allTags = Array.from(new Set(stories.flatMap(story => story.tags)));
  
  // Get available years
  const availableYears = Array.from(new Set(
    stories.map(story => new Date(story.createdAt).getFullYear())
  )).sort((a, b) => b - a);

  // Filter and sort stories
  useEffect(() => {
    let filtered = stories;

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

  const toggleTag = (tag: string) => {
    setSelectedTags(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const clearFilters = () => {
    setSearchQuery("");
    setSelectedTags([]);
    setSelectedStatus("all");
    setSelectedTemplate("all");
    setDateRange({});
    setSelectedYear("all");
    setShowStarredOnly(false);
  };

  const toggleStarred = (storyId: string) => {
    setStories(prev => prev.map(story => 
      story.id === storyId 
        ? { ...story, isStarred: !story.isStarred }
        : story
    ));
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "draft": return "bg-yellow-100 text-yellow-800";
      case "completed": return "bg-green-100 text-green-800";
      case "published": return "bg-blue-100 text-blue-800";
      default: return "bg-gray-100 text-gray-800";
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "draft": return <Edit className="w-3 h-3" />;
      case "completed": return <BookOpen className="w-3 h-3" />;
      case "published": return <Share2 className="w-3 h-3" />;
      default: return <BookOpen className="w-3 h-3" />;
    }
  };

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
              <SelectTrigger className="w-32">
                <SelectValue placeholder="Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="draft">Draft</SelectItem>
                <SelectItem value="completed">Completed</SelectItem>
                <SelectItem value="published">Published</SelectItem>
              </SelectContent>
            </Select>

            <Select value={selectedYear} onValueChange={setSelectedYear}>
              <SelectTrigger className="w-24">
                <SelectValue placeholder="Year" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Years</SelectItem>
                {availableYears.map(year => (
                  <SelectItem key={year} value={year.toString()}>{year}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Popover>
              <PopoverTrigger asChild>
                <Button variant="outline" size="sm">
                  <CalendarIcon className="w-4 h-4 mr-2" />
                  Date Range
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <div className="p-4 space-y-4">
                  <div>
                    <label className="text-sm font-medium mb-2 block">Start Date</label>
                    <Calendar
                      mode="single"
                      selected={dateRange.start}
                      onSelect={(date) => setDateRange(prev => ({ ...prev, start: date }))}
                      className="rounded-md border"
                    />
                  </div>
                  <div>
                    <label className="text-sm font-medium mb-2 block">End Date</label>
                    <Calendar
                      mode="single"
                      selected={dateRange.end}
                      onSelect={(date) => setDateRange(prev => ({ ...prev, end: date }))}
                      className="rounded-md border"
                    />
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={() => setDateRange({})}
                    className="w-full"
                  >
                    Clear Dates
                  </Button>
                </div>
              </PopoverContent>
            </Popover>

            <Select value={sortBy} onValueChange={setSortBy}>
              <SelectTrigger className="w-36">
                <SelectValue placeholder="Sort by" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="lastModified">Last Modified</SelectItem>
                <SelectItem value="createdAt">Created Date</SelectItem>
                <SelectItem value="title">Title</SelectItem>
                <SelectItem value="entryCount">Entry Count</SelectItem>
                <SelectItem value="wordCount">Word Count</SelectItem>
              </SelectContent>
            </Select>

            <Button
              variant="outline"
              size="sm"
              onClick={() => setSortOrder(sortOrder === "asc" ? "desc" : "asc")}
            >
              {sortOrder === "asc" ? <SortAsc className="w-4 h-4" /> : <SortDesc className="w-4 h-4" />}
            </Button>
          </div>

          {/* Tag Filter */}
          {allTags.length > 0 && (
            <div>
              <label className="text-sm font-medium mb-2 block">Filter by Tags:</label>
              <div className="flex flex-wrap gap-2">
                {allTags.map(tag => (
                  <Badge
                    key={tag}
                    variant={selectedTags.includes(tag) ? "default" : "outline"}
                    className="cursor-pointer hover:bg-primary/80 transition-colors"
                    onClick={() => toggleTag(tag)}
                  >
                    <Tag className="w-3 h-3 mr-1" />
                    {tag}
                  </Badge>
                ))}
              </div>
            </div>
          )}

          {/* Active Filters Summary */}
          {(searchQuery || selectedTags.length > 0 || selectedStatus !== "all" || selectedTemplate !== "all" || dateRange.start || selectedYear !== "all" || showStarredOnly) && (
            <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
              <div className="flex items-center gap-2 text-sm">
                <Filter className="w-4 h-4" />
                <span>
                  Showing {filteredStories.length} of {stories.length} stories
                </span>
              </div>
              <Button variant="ghost" size="sm" onClick={clearFilters}>
                Clear All Filters
              </Button>
            </div>
          )}
        </div>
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