import { useState, useEffect, useRef, useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { 
  Search, 
  Clock, 
  BookOpen,
  Calendar,
  Tag,
  Star,
  Edit,
  Share2,
  Camera,
  ChevronRight,
  Filter
} from "lucide-react";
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
  isStarred: boolean;
}

const mockJournalStories: JournalStory[] = [
  {
    id: "1",
    title: "Portugal Travel Adventures",
    description: "My incredible journey through Portugal's stunning landscapes",
    template: "journal",
    status: "completed",
    createdAt: "2024-05-01",
    lastModified: "2024-05-25",
    tags: ["Travel", "Portugal", "Food"],
    entryCount: 12,
    photoCount: 45,
    isStarred: true
  },
  {
    id: "2",
    title: "Daily Reflections 2024",
    description: "Personal thoughts and daily experiences",
    template: "journal",
    status: "draft",
    createdAt: "2024-01-01",
    lastModified: "2024-05-26",
    tags: ["Personal", "Reflection"],
    entryCount: 89,
    photoCount: 23,
    isStarred: false
  },
  {
    id: "3",
    title: "Mountain Hiking Chronicles",
    description: "Adventures in mountain trails",
    template: "photo_story",
    status: "completed",
    createdAt: "2024-04-15",
    lastModified: "2024-05-10",
    tags: ["Hiking", "Nature"],
    entryCount: 8,
    photoCount: 67,
    isStarred: true
  }
];

interface QuickJournalSearchProps {
  className?: string;
  placeholder?: string;
  showRecent?: boolean;
  templateFilter?: 'all' | 'journal' | 'photo_story';
  onStorySelect?: (story: JournalStory) => void;
}

export function QuickJournalSearch({ 
  className = "", 
  placeholder = "Search journals...",
  showRecent = true,
  templateFilter = 'all',
  onStorySelect 
}: QuickJournalSearchProps) {
  const [query, setQuery] = useState("");
  const [isOpen, setIsOpen] = useState(false);
  const [filteredStories, setFilteredStories] = useState<JournalStory[]>([]);
  const searchRef = useRef<HTMLDivElement>(null);

  const { data: rawEntries = [] } = useQuery<any[]>({ queryKey: ['/api/bullet-journal/entries'] });

  const allStories: JournalStory[] = useMemo(() => {
    if (rawEntries.length > 0) {
      return rawEntries.map((e: any) => ({
        id: String(e.id),
        title: e.title || "Untitled Entry",
        description: e.content ? e.content.substring(0, 120) + (e.content.length > 120 ? '...' : '') : "",
        template: 'journal' as const,
        status: (e.isPublic ? 'published' : 'draft') as 'draft' | 'completed' | 'published',
        createdAt: e.createdAt ? new Date(e.createdAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        lastModified: e.updatedAt ? new Date(e.updatedAt).toISOString().split('T')[0] : new Date().toISOString().split('T')[0],
        tags: Array.isArray(e.tags) ? e.tags : (e.tags ? [e.tags] : []),
        entryCount: 1,
        photoCount: 0,
        isStarred: false
      }));
    }
    return mockJournalStories;
  }, [rawEntries]);

  const recentStories = useMemo(() =>
    [...allStories].sort((a, b) => new Date(b.lastModified).getTime() - new Date(a.lastModified).getTime()).slice(0, 5),
    [allStories]
  );

  // Filter stories based on search query and template type
  useEffect(() => {
    if (!query.trim()) {
      setFilteredStories([]);
      return;
    }

    let filtered = allStories.filter(story => 
      story.title.toLowerCase().includes(query.toLowerCase()) ||
      story.description.toLowerCase().includes(query.toLowerCase()) ||
      story.tags.some(tag => tag.toLowerCase().includes(query.toLowerCase()))
    );

    // Apply template filter
    if (templateFilter !== 'all') {
      filtered = filtered.filter(story => story.template === templateFilter);
    }

    setFilteredStories(filtered);
  }, [query, templateFilter]);

  // Handle click outside to close dropdown
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (searchRef.current && !searchRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleStoryClick = (story: JournalStory) => {
    if (onStorySelect) {
      onStorySelect(story);
    } else {
      // Route to appropriate editor based on template
      const getEditorUrl = (
        template: JournalStory['template'] | 'modern' | 'vintage' | 'magazine',
        storyId: string
      ) => {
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

      window.location.href = getEditorUrl(story.template || 'photo_story', story.id);
    }
    setIsOpen(false);
    setQuery("");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "draft": return <Edit className="w-3 h-3 text-yellow-600" />;
      case "completed": return <BookOpen className="w-3 h-3 text-green-600" />;
      case "published": return <Share2 className="w-3 h-3 text-blue-600" />;
      default: return <BookOpen className="w-3 h-3" />;
    }
  };

  const getTemplateIcon = (template: string) => {
    return template === "journal" ? 
      <BookOpen className="w-3 h-3 text-purple-600" /> : 
      <Camera className="w-3 h-3 text-orange-600" />;
  };

  return (
    <div ref={searchRef} className={`relative ${className}`}>
      <div className="relative">
        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-4 h-4" />
        <Input
          placeholder={placeholder}
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setIsOpen(true);
          }}
          onFocus={() => setIsOpen(true)}
          className="pl-10 pr-10"
        />
        {(query || isOpen) && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => window.location.href = '/journal-library'}
            className="absolute right-1 top-1/2 transform -translate-y-1/2 h-6 w-6 p-0"
            title="Open Journal Library"
          >
            <Filter className="w-3 h-3" />
          </Button>
        )}
      </div>

      {isOpen && (
        <Card className="absolute top-full left-0 right-0 mt-1 z-50 max-h-96 overflow-y-auto shadow-lg">
          <CardContent className="p-0">
            {query && filteredStories.length > 0 && (
              <div>
                <div className="px-3 py-2 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-800 border-b">
                  Search Results ({filteredStories.length})
                </div>
                {filteredStories.map((story) => (
                  <div
                    key={story.id}
                    onClick={() => handleStoryClick(story)}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                  >
                    <div className="flex items-center gap-2">
                      {getTemplateIcon(story.template)}
                      {getStatusIcon(story.status)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-medium truncate">{story.title}</h4>
                        {story.isStarred && (
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                        )}
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>{story.entryCount} entries</span>
                        <span>•</span>
                        <span>{story.photoCount} photos</span>
                        <span>•</span>
                        <span>{format(new Date(story.lastModified), 'MMM d')}</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </div>
                ))}
              </div>
            )}

            {query && filteredStories.length === 0 && (
              <div className="p-6 text-center">
                <Search className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-sm text-gray-500 mb-3">No journals found for "{query}"</p>
                <Button 
                  size="sm" 
                  onClick={() => window.location.href = '/photo-story-creation'}
                >
                  Create New Journal
                </Button>
              </div>
            )}

            {!query && showRecent && recentStories.length > 0 && (
              <div>
                <div className="px-3 py-2 text-xs font-medium text-gray-500 bg-gray-50 dark:bg-gray-800 border-b flex items-center justify-between">
                  <span>Recent Journals</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => window.location.href = '/journal-library'}
                    className="h-6 px-2 text-xs"
                  >
                    View All
                  </Button>
                </div>
                {recentStories.map((story) => (
                  <div
                    key={`recent-${story.id}`}
                    onClick={() => handleStoryClick(story)}
                    className="flex items-center gap-3 p-3 hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer border-b border-gray-100 dark:border-gray-700 last:border-b-0"
                  >
                    <Clock className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <h4 className="text-sm font-medium truncate">{story.title}</h4>
                        {story.isStarred && (
                          <Star className="w-3 h-3 fill-yellow-400 text-yellow-400 flex-shrink-0" />
                        )}
                        <div className="flex gap-1">
                          {getTemplateIcon(story.template)}
                          {getStatusIcon(story.status)}
                        </div>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <span>Modified {format(new Date(story.lastModified), 'MMM d, yyyy')}</span>
                        <span>•</span>
                        <span>{story.entryCount} entries</span>
                      </div>
                    </div>
                    <ChevronRight className="w-4 h-4 text-gray-400 flex-shrink-0" />
                  </div>
                ))}

                <div className="p-3 border-t">
                  <div className="flex gap-2">
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => window.location.href = '/photo-story-creation'}
                      className="flex-1"
                    >
                      <BookOpen className="w-3 h-3 mr-2" />
                      New Journal
                    </Button>
                    <Button 
                      size="sm" 
                      variant="outline"
                      onClick={() => window.location.href = '/journal-library'}
                      className="flex-1"
                    >
                      <Search className="w-3 h-3 mr-2" />
                      Browse All
                    </Button>
                  </div>
                </div>
              </div>
            )}

            {!query && !showRecent && (
              <div className="p-4 text-center text-sm text-gray-500">
                Start typing to search your journals...
              </div>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

// Quick search for year-based filtering
export function QuickYearFilter({ 
  onYearSelect, 
  className = "" 
}: { 
  onYearSelect: (year: string) => void;
  className?: string;
}) {
  const { data: rawEntries = [] } = useQuery<any[]>({ queryKey: ['/api/bullet-journal/entries'] });
  const stories = rawEntries.length > 0 ? rawEntries : mockJournalStories;
  const availableYears = Array.from(new Set(
    stories.map((s: any) => new Date(s.createdAt).getFullYear())
  )).sort((a: number, b: number) => b - a);

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      <Button 
        variant="outline" 
        size="sm"
        onClick={() => onYearSelect("all")}
      >
        All Years
      </Button>
      {availableYears.map(year => (
        <Button
          key={year}
          variant="outline"
          size="sm"
          onClick={() => onYearSelect(year.toString())}
        >
          {year}
        </Button>
      ))}
    </div>
  );
}

// Quick tag filter component
export function QuickTagFilter({ 
  onTagSelect, 
  className = "" 
}: { 
  onTagSelect: (tag: string) => void;
  className?: string;
}) {
  const { data: rawEntries = [] } = useQuery<any[]>({ queryKey: ['/api/bullet-journal/entries'] });
  const stories = rawEntries.length > 0 ? rawEntries : mockJournalStories;
  const popularTags = Array.from(new Set(stories.flatMap((s: any) => Array.isArray(s.tags) ? s.tags : [])))
    .slice(0, 6) as string[];

  return (
    <div className={`flex flex-wrap gap-1 ${className}`}>
      {popularTags.map(tag => (
        <Badge
          key={tag}
          variant="outline"
          className="cursor-pointer hover:bg-primary/10 transition-colors text-xs"
          onClick={() => onTagSelect(tag)}
        >
          <Tag className="w-2 h-2 mr-1" />
          {tag}
        </Badge>
      ))}
    </div>
  );
}

// Template type filter component
export function TemplateTypeFilter({ 
  selectedTemplate,
  onTemplateSelect, 
  className = "" 
}: { 
  selectedTemplate: string;
  onTemplateSelect: (template: string) => void;
  className?: string;
}) {
  const { data: rawEntries = [] } = useQuery<any[]>({ queryKey: ['/api/bullet-journal/entries'] });
  const stories = rawEntries.length > 0 ? rawEntries : mockJournalStories;
  const templateTypes = [
    { value: 'all', label: 'All Types', icon: BookOpen, count: stories.length },
    { 
      value: 'journal', 
      label: 'Journal', 
      icon: BookOpen, 
      count: stories.filter((s: any) => !s.template || s.template === 'journal').length 
    },
    { 
      value: 'photo_story', 
      label: 'Photo Story', 
      icon: Camera, 
      count: stories.filter((s: any) => s.template === 'photo_story').length 
    }
  ];

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {templateTypes.map(type => {
        const Icon = type.icon;
        return (
          <Button
            key={type.value}
            variant={selectedTemplate === type.value ? "default" : "outline"}
            size="sm"
            onClick={() => onTemplateSelect(type.value)}
            className="h-auto px-3 py-2"
          >
            <Icon className="w-3 h-3 mr-2" />
            <span className="text-xs">{type.label}</span>
            <Badge 
              variant="secondary" 
              className="ml-2 text-xs px-1.5 py-0.5 h-auto min-w-0"
            >
              {type.count}
            </Badge>
          </Button>
        );
      })}
    </div>
  );
}
