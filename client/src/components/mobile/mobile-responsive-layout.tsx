import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { 
  Search, 
  Filter, 
  Grid, 
  List, 
  SortAsc, 
  SortDesc,
  MoreHorizontal,
  ChevronDown,
  Eye,
  Heart,
  MessageCircle,
  Share,
  Bookmark,
  Download
} from 'lucide-react';

interface MobileResponsiveLayoutProps {
  children: React.ReactNode;
  title?: string;
  searchable?: boolean;
  filterable?: boolean;
  viewModes?: Array<'grid' | 'list' | 'card'>;
  onSearch?: (query: string) => void;
  onFilter?: (filters: any) => void;
  onViewModeChange?: (mode: string) => void;
}

export function MobileResponsiveLayout({
  children,
  title,
  searchable = false,
  filterable = false,
  viewModes = ['grid', 'list'],
  onSearch,
  onFilter,
  onViewModeChange
}: MobileResponsiveLayoutProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [viewMode, setViewMode] = useState<string>(viewModes[0]);
  const [showFilters, setShowFilters] = useState(false);

  const handleSearch = (query: string) => {
    setSearchQuery(query);
    onSearch?.(query);
  };

  const handleViewModeChange = (mode: string) => {
    setViewMode(mode);
    onViewModeChange?.(mode);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header Section */}
      {(title || searchable || filterable || viewModes.length > 1) && (
        <div className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
          <div className="p-4 space-y-3">
            {/* Title */}
            {title && (
              <h1 className="text-2xl font-bold tracking-tight">{title}</h1>
            )}
            
            {/* Search and Controls */}
            {(searchable || filterable || viewModes.length > 1) && (
              <div className="flex items-center space-x-2">
                {/* Search */}
                {searchable && (
                  <div className="flex-1 relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      placeholder="Search..."
                      value={searchQuery}
                      onChange={(e) => handleSearch(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                )}
                
                {/* Filter Button */}
                {filterable && (
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowFilters(!showFilters)}
                  >
                    <Filter className="h-4 w-4" />
                  </Button>
                )}
                
                {/* View Mode Toggle */}
                {viewModes.length > 1 && (
                  <div className="flex rounded-md border">
                    {viewModes.map((mode) => (
                      <Button
                        key={mode}
                        variant={viewMode === mode ? "default" : "ghost"}
                        size="sm"
                        className="px-3"
                        onClick={() => handleViewModeChange(mode)}
                      >
                        {mode === 'grid' && <Grid className="h-4 w-4" />}
                        {mode === 'list' && <List className="h-4 w-4" />}
                        {mode === 'card' && <MoreHorizontal className="h-4 w-4" />}
                      </Button>
                    ))}
                  </div>
                )}
              </div>
            )}
            
            {/* Filter Panel */}
            {showFilters && (
              <Card>
                <CardContent className="p-3">
                  <MobileFilterPanel onFilter={onFilter} />
                </CardContent>
              </Card>
            )}
          </div>
        </div>
      )}
      
      {/* Main Content */}
      <div className="p-4">
        {children}
      </div>
    </div>
  );
}

// Mobile-optimized Book Card
export function MobileBookCard({ 
  book, 
  onRead, 
  onLike, 
  onBookmark, 
  onShare, 
  onDownload,
  viewMode = 'card'
}: {
  book: any;
  onRead: () => void;
  onLike: () => void;
  onBookmark: () => void;
  onShare: () => void;
  onDownload: () => void;
  viewMode?: 'card' | 'list' | 'grid';
}) {
  if (viewMode === 'list') {
    return (
      <Card className="mb-3">
        <CardContent className="p-3">
          <div className="flex items-center space-x-3">
            {/* Book Cover */}
            <div className="w-12 h-16 bg-muted rounded flex-shrink-0 flex items-center justify-center">
              {book.cover ? (
                <img 
                  src={book.cover} 
                  alt={book.title}
                  className="w-full h-full object-cover rounded"
                />
              ) : (
                <div className="text-xs text-muted-foreground text-center">
                  No Cover
                </div>
              )}
            </div>
            
            {/* Book Info */}
            <div className="flex-1 min-w-0">
              <h3 className="font-medium truncate">{book.title}</h3>
              <p className="text-sm text-muted-foreground truncate">
                {book.author || 'Unknown Author'}
              </p>
              <div className="flex items-center space-x-3 mt-1">
                <Badge variant="secondary" className="text-xs">
                  {book.genre || 'Fiction'}
                </Badge>
                <span className="text-xs text-muted-foreground">
                  {book.readingProgress || 0}% read
                </span>
              </div>
            </div>
            
            {/* Action Button */}
            <Button size="sm" onClick={onRead}>
              Read
            </Button>
          </div>
        </CardContent>
      </Card>
    );
  }

  if (viewMode === 'grid') {
    return (
      <div className="space-y-2">
        {/* Book Cover */}
        <div className="aspect-[3/4] bg-muted rounded-lg flex items-center justify-center overflow-hidden">
          {book.cover ? (
            <img 
              src={book.cover} 
              alt={book.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <div className="text-xs text-muted-foreground text-center p-2">
              No Cover
            </div>
          )}
        </div>
        
        {/* Book Info */}
        <div className="space-y-1">
          <h3 className="font-medium text-sm line-clamp-2">{book.title}</h3>
          <p className="text-xs text-muted-foreground truncate">
            {book.author || 'Unknown Author'}
          </p>
          <Button size="sm" className="w-full" onClick={onRead}>
            Read
          </Button>
        </div>
      </div>
    );
  }

  // Default card view
  return (
    <Card className="mb-4 overflow-hidden">
      <div className="aspect-[16/9] bg-muted relative">
        {book.cover ? (
          <img 
            src={book.cover} 
            alt={book.title}
            className="w-full h-full object-cover"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center">
            <div className="text-muted-foreground text-center">
              <div className="text-lg mb-2">📖</div>
              <div className="text-sm">No Cover</div>
            </div>
          </div>
        )}
        
        {/* Overlay Actions */}
        <div className="absolute top-2 right-2 flex space-x-1">
          <Button
            size="sm"
            variant="secondary"
            className="h-8 w-8 p-0"
            onClick={onDownload}
          >
            <Download className="h-3 w-3" />
          </Button>
          <Button
            size="sm"
            variant="secondary"
            className="h-8 w-8 p-0"
            onClick={onBookmark}
          >
            <Bookmark className="h-3 w-3" />
          </Button>
        </div>
        
        {/* Progress Overlay */}
        {book.readingProgress > 0 && (
          <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/50 to-transparent p-2">
            <div className="bg-white/20 rounded-full h-1 overflow-hidden">
              <div 
                className="bg-white h-full transition-all duration-300"
                style={{ width: `${book.readingProgress}%` }}
              />
            </div>
          </div>
        )}
      </div>
      
      <CardContent className="p-3">
        <div className="space-y-2">
          <div>
            <h3 className="font-medium line-clamp-2">{book.title}</h3>
            <p className="text-sm text-muted-foreground">
              {book.author || 'Unknown Author'}
            </p>
          </div>
          
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <Badge variant="secondary" className="text-xs">
                {book.genre || 'Fiction'}
              </Badge>
              {book.readingProgress > 0 && (
                <span className="text-xs text-muted-foreground">
                  {book.readingProgress}% read
                </span>
              )}
            </div>
            
            <div className="flex items-center space-x-1">
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0"
                onClick={onLike}
              >
                <Heart className="h-3 w-3" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                className="h-8 w-8 p-0"
                onClick={onShare}
              >
                <Share className="h-3 w-3" />
              </Button>
            </div>
          </div>
          
          <Button className="w-full" onClick={onRead}>
            {book.readingProgress > 0 ? 'Continue Reading' : 'Start Reading'}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

// Mobile Filter Panel
function MobileFilterPanel({ onFilter }: { onFilter?: (filters: any) => void }) {
  const [filters, setFilters] = useState({
    genre: '',
    author: '',
    status: '',
    rating: ''
  });

  const genres = ['Fiction', 'Non-Fiction', 'Mystery', 'Romance', 'Sci-Fi', 'Fantasy'];
  const statuses = ['Unread', 'Reading', 'Completed'];
  const ratings = ['5 Stars', '4+ Stars', '3+ Stars'];

  const handleFilterChange = (key: string, value: string) => {
    const newFilters = { ...filters, [key]: value };
    setFilters(newFilters);
    onFilter?.(newFilters);
  };

  return (
    <div className="space-y-3">
      <Tabs defaultValue="genre" className="w-full">
        <TabsList className="grid w-full grid-cols-4">
          <TabsTrigger value="genre">Genre</TabsTrigger>
          <TabsTrigger value="author">Author</TabsTrigger>
          <TabsTrigger value="status">Status</TabsTrigger>
          <TabsTrigger value="rating">Rating</TabsTrigger>
        </TabsList>
        
        <TabsContent value="genre" className="mt-3">
          <div className="grid grid-cols-2 gap-2">
            {genres.map((genre) => (
              <Button
                key={genre}
                variant={filters.genre === genre ? "default" : "outline"}
                size="sm"
                className="justify-start"
                onClick={() => handleFilterChange('genre', 
                  filters.genre === genre ? '' : genre
                )}
              >
                {genre}
              </Button>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="status" className="mt-3">
          <div className="grid grid-cols-1 gap-2">
            {statuses.map((status) => (
              <Button
                key={status}
                variant={filters.status === status ? "default" : "outline"}
                size="sm"
                className="justify-start"
                onClick={() => handleFilterChange('status', 
                  filters.status === status ? '' : status
                )}
              >
                {status}
              </Button>
            ))}
          </div>
        </TabsContent>
        
        <TabsContent value="rating" className="mt-3">
          <div className="grid grid-cols-1 gap-2">
            {ratings.map((rating) => (
              <Button
                key={rating}
                variant={filters.rating === rating ? "default" : "outline"}
                size="sm"
                className="justify-start"
                onClick={() => handleFilterChange('rating', 
                  filters.rating === rating ? '' : rating
                )}
              >
                {rating}
              </Button>
            ))}
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}

// Mobile Grid Layout
export function MobileGrid({ 
  children, 
  columns = 2, 
  gap = 4,
  className = "" 
}: {
  children: React.ReactNode;
  columns?: number;
  gap?: number;
  className?: string;
}) {
  return (
    <div 
      className={`grid gap-${gap} ${className}`}
      style={{
        gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`
      }}
    >
      {children}
    </div>
  );
}