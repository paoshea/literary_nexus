import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { 
  Calendar as CalendarIcon, 
  Filter, 
  X, 
  Tag,
  Clock,
  Star,
  BookOpen,
  Camera,
  SortAsc,
  SortDesc
} from "lucide-react";
import { format } from "date-fns";

interface SearchFilters {
  query: string;
  tags: string[];
  status: string;
  template: string;
  year: string;
  dateRange: { start?: Date; end?: Date };
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  starredOnly: boolean;
}

interface AdvancedSearchFiltersProps {
  filters: SearchFilters;
  onFiltersChange: (filters: SearchFilters) => void;
  availableTags: string[];
  availableYears: number[];
  className?: string;
}

export function AdvancedSearchFilters({
  filters,
  onFiltersChange,
  availableTags,
  availableYears,
  className = ""
}: AdvancedSearchFiltersProps) {
  const [isExpanded, setIsExpanded] = useState(false);

  const updateFilters = (updates: Partial<SearchFilters>) => {
    onFiltersChange({ ...filters, ...updates });
  };

  const toggleTag = (tag: string) => {
    const newTags = filters.tags.includes(tag)
      ? filters.tags.filter(t => t !== tag)
      : [...filters.tags, tag];
    updateFilters({ tags: newTags });
  };

  const clearAllFilters = () => {
    onFiltersChange({
      query: "",
      tags: [],
      status: "all",
      template: "all",
      year: "all",
      dateRange: {},
      sortBy: "lastModified",
      sortOrder: "desc",
      starredOnly: false
    });
    setIsExpanded(false);
  };

  const hasActiveFilters = 
    filters.query ||
    filters.tags.length > 0 ||
    filters.status !== "all" ||
    filters.template !== "all" ||
    filters.year !== "all" ||
    filters.dateRange.start ||
    filters.starredOnly;

  return (
    <div className={`space-y-4 ${className}`}>
      {/* Quick Filter Bar */}
      <div className="flex flex-wrap gap-2 items-center">
        <Button
          variant="outline"
          size="sm"
          onClick={() => updateFilters({ starredOnly: !filters.starredOnly })}
          className={filters.starredOnly ? "bg-yellow-50 border-yellow-200" : ""}
        >
          <Star className={`w-3 h-3 mr-2 ${filters.starredOnly ? 'fill-yellow-400 text-yellow-600' : ''}`} />
          Starred
        </Button>

        <Select value={filters.template} onValueChange={(value) => updateFilters({ template: value })}>
          <SelectTrigger className="w-32">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="journal">
              <div className="flex items-center">
                <BookOpen className="w-3 h-3 mr-2" />
                Journal
              </div>
            </SelectItem>
            <SelectItem value="photo_story">
              <div className="flex items-center">
                <Camera className="w-3 h-3 mr-2" />
                Photo Story
              </div>
            </SelectItem>
          </SelectContent>
        </Select>

        <Select value={filters.year} onValueChange={(value) => updateFilters({ year: value })}>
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

        <Button
          variant="outline"
          size="sm"
          onClick={() => setIsExpanded(!isExpanded)}
          className={isExpanded ? "bg-blue-50 border-blue-200" : ""}
        >
          <Filter className="w-3 h-3 mr-2" />
          More Filters
        </Button>

        {hasActiveFilters && (
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            <X className="w-3 h-3 mr-2" />
            Clear All
          </Button>
        )}
      </div>

      {/* Expanded Filters */}
      {isExpanded && (
        <Card>
          <CardHeader className="pb-3">
            <CardTitle className="text-base">Advanced Filters</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            {/* Status Filter */}
            <div>
              <label className="text-sm font-medium mb-2 block">Status</label>
              <Select value={filters.status} onValueChange={(value) => updateFilters({ status: value })}>
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Status</SelectItem>
                  <SelectItem value="draft">Draft</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="published">Published</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {/* Date Range Filter */}
            <div>
              <label className="text-sm font-medium mb-2 block">Date Range</label>
              <div className="flex gap-2">
                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="flex-1 justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateRange.start ? format(filters.dateRange.start, "MMM d, yyyy") : "Start date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={filters.dateRange.start}
                      onSelect={(date) => updateFilters({ 
                        dateRange: { ...filters.dateRange, start: date } 
                      })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>

                <Popover>
                  <PopoverTrigger asChild>
                    <Button variant="outline" className="flex-1 justify-start text-left font-normal">
                      <CalendarIcon className="mr-2 h-4 w-4" />
                      {filters.dateRange.end ? format(filters.dateRange.end, "MMM d, yyyy") : "End date"}
                    </Button>
                  </PopoverTrigger>
                  <PopoverContent className="w-auto p-0" align="start">
                    <Calendar
                      mode="single"
                      selected={filters.dateRange.end}
                      onSelect={(date) => updateFilters({ 
                        dateRange: { ...filters.dateRange, end: date } 
                      })}
                      initialFocus
                    />
                  </PopoverContent>
                </Popover>
              </div>
              {(filters.dateRange.start || filters.dateRange.end) && (
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => updateFilters({ dateRange: {} })}
                  className="mt-2"
                >
                  Clear dates
                </Button>
              )}
            </div>

            {/* Tags Filter */}
            {availableTags.length > 0 && (
              <div>
                <label className="text-sm font-medium mb-2 block">Tags</label>
                <div className="flex flex-wrap gap-2">
                  {availableTags.map(tag => (
                    <Badge
                      key={tag}
                      variant={filters.tags.includes(tag) ? "default" : "outline"}
                      className="cursor-pointer hover:bg-primary/80 transition-colors"
                      onClick={() => toggleTag(tag)}
                    >
                      <Tag className="w-2 h-2 mr-1" />
                      {tag}
                    </Badge>
                  ))}
                </div>
                {filters.tags.length > 0 && (
                  <div className="mt-2">
                    <p className="text-xs text-gray-600 mb-1">Selected tags:</p>
                    <div className="flex flex-wrap gap-1">
                      {filters.tags.map(tag => (
                        <Badge key={tag} variant="default" className="text-xs">
                          {tag}
                          <X 
                            className="w-2 h-2 ml-1 cursor-pointer" 
                            onClick={(e) => {
                              e.stopPropagation();
                              toggleTag(tag);
                            }}
                          />
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Sort Options */}
            <div>
              <label className="text-sm font-medium mb-2 block">Sort by</label>
              <div className="flex gap-2">
                <Select value={filters.sortBy} onValueChange={(value) => updateFilters({ sortBy: value })}>
                  <SelectTrigger className="flex-1">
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
                  onClick={() => updateFilters({ 
                    sortOrder: filters.sortOrder === "asc" ? "desc" : "asc" 
                  })}
                >
                  {filters.sortOrder === "asc" ? 
                    <SortAsc className="w-4 h-4" /> : 
                    <SortDesc className="w-4 h-4" />
                  }
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Active Filters Summary */}
      {hasActiveFilters && (
        <div className="flex items-center justify-between p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
          <div className="flex items-center gap-2 text-sm">
            <Filter className="w-4 h-4" />
            <span>
              Active filters: {[
                filters.query && 'search',
                filters.tags.length > 0 && `${filters.tags.length} tags`,
                filters.status !== 'all' && 'status',
                filters.template !== 'all' && 'type',
                filters.year !== 'all' && 'year',
                filters.dateRange.start && 'date range',
                filters.starredOnly && 'starred'
              ].filter(Boolean).join(', ')}
            </span>
          </div>
          <Button variant="ghost" size="sm" onClick={clearAllFilters}>
            Clear All
          </Button>
        </div>
      )}
    </div>
  );
}

// Quick search presets for common searches
export function QuickSearchPresets({ 
  onPresetSelect,
  className = "" 
}: { 
  onPresetSelect: (filters: Partial<SearchFilters>) => void;
  className?: string;
}) {
  const presets = [
    {
      label: "Recent Journals",
      filters: { template: "journal", sortBy: "lastModified", sortOrder: "desc" as const }
    },
    {
      label: "This Year",
      filters: { year: new Date().getFullYear().toString() }
    },
    {
      label: "Starred Items",
      filters: { starredOnly: true }
    },
    {
      label: "Published Stories",
      filters: { status: "published" }
    },
    {
      label: "Photo Stories",
      filters: { template: "photo_story" }
    }
  ];

  return (
    <div className={`flex flex-wrap gap-2 ${className}`}>
      {presets.map((preset) => (
        <Button
          key={preset.label}
          variant="outline"
          size="sm"
          onClick={() => onPresetSelect(preset.filters)}
          className="text-xs"
        >
          {preset.label}
        </Button>
      ))}
    </div>
  );
}