import { useState } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Link } from 'wouter';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Skeleton } from '@/components/ui/skeleton';
import { Search, Star, Eye, ShoppingCart, Sparkles, FileText, Wand2, Workflow, Layers, TrendingUp, Clock, Filter } from 'lucide-react';

type ContentType = 'prompt' | 'template' | 'persona' | 'workflow' | 'bundle' | 'summary' | 'analysis' | 'study_guide';
type AccessModel = 'one_time' | 'subscription' | 'credit' | 'free_preview';

interface ContentItem {
  id: number;
  creatorId: number;
  title: string;
  slug: string;
  summary: string;
  contentType: ContentType;
  accessModel: AccessModel;
  basePrice: string;
  creditCost: number;
  averageRating: string | null;
  reviewCount: number;
  viewCount: number;
  purchaseCount: number;
  coverImageUrl: string | null;
  isFeatured: boolean;
}

interface Creator {
  id: number;
  displayName: string;
  isVerified: boolean;
}

interface Category {
  id: number;
  name: string;
  slug: string;
  description: string | null;
  iconName: string | null;
  itemCount: number;
}

const CONTENT_TYPES = [
  { value: 'prompt', label: 'Prompts', icon: Sparkles },
  { value: 'template', label: 'Templates', icon: FileText },
  { value: 'persona', label: 'Personas', icon: Wand2 },
  { value: 'workflow', label: 'Workflows', icon: Workflow },
  { value: 'bundle', label: 'Bundles', icon: Layers },
  { value: 'summary', label: 'Summaries', icon: FileText },
  { value: 'analysis', label: 'Analyses', icon: Sparkles },
  { value: 'study_guide', label: 'Study Guides', icon: FileText },
] as const;

const SORT_OPTIONS = [
  { value: 'popular', label: 'Most Popular' },
  { value: 'newest', label: 'Newest' },
  { value: 'rating', label: 'Highest Rated' },
  { value: 'price_low', label: 'Price: Low to High' },
  { value: 'price_high', label: 'Price: High to Low' },
] as const;

export default function MarketplaceStorefront() {
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedType, setSelectedType] = useState<string>('all');
  const [sortBy, setSortBy] = useState<string>('popular');
  const [activeTab, setActiveTab] = useState('featured');

  const buildQueryParams = () => {
    const params = new URLSearchParams();
    if (searchQuery) params.set('query', searchQuery);
    if (selectedType !== 'all') params.set('contentType', selectedType);
    params.set('sortBy', sortBy);
    params.set('limit', '20');
    return params.toString();
  };

  const { data: searchResults, isLoading: searchLoading } = useQuery<{ items: ContentItem[]; total?: number }>({
    queryKey: ['/api/marketplace/items', searchQuery, selectedType, sortBy],
    enabled: activeTab === 'browse',
  });

  const { data: featuredData, isLoading: featuredLoading } = useQuery<{ items: ContentItem[] }>({
    queryKey: ['/api/marketplace/items/featured'],
    enabled: activeTab === 'featured',
  });

  const { data: popularData, isLoading: popularLoading } = useQuery<{ items: ContentItem[] }>({
    queryKey: ['/api/marketplace/items/popular'],
    enabled: activeTab === 'featured',
  });

  const { data: recentData, isLoading: recentLoading } = useQuery<{ items: ContentItem[] }>({
    queryKey: ['/api/marketplace/items/recent'],
    enabled: activeTab === 'featured',
  });

  const { data: categoriesData } = useQuery<{ categories: Category[] }>({
    queryKey: ['/api/marketplace/categories'],
  });

  const categories = categoriesData?.categories ?? [];
  const featuredItems = featuredData?.items ?? [];
  const popularItems = popularData?.items ?? [];
  const recentItems = recentData?.items ?? [];
  const searchItems = searchResults?.items ?? [];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900" data-testid="marketplace-storefront">
      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent py-12 px-4">
        <div className="container mx-auto">
          <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
            AI Content Marketplace
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mb-8">
            Discover AI prompts, templates, personas, and workflows created by our community of writers and creators.
          </p>
          
          <div className="flex flex-col md:flex-row gap-4 max-w-3xl">
            <div className="relative flex-1">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                type="text"
                placeholder="Search prompts, templates, personas..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-10 h-12"
                data-testid="input-search"
              />
            </div>
            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="w-full md:w-48 h-12" data-testid="select-type">
                <SelectValue placeholder="All Types" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Types</SelectItem>
                {CONTENT_TYPES.map((type) => (
                  <SelectItem key={type.value} value={type.value}>
                    <div className="flex items-center gap-2">
                      <type.icon className="w-4 h-4" />
                      {type.label}
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button 
              onClick={() => setActiveTab('browse')} 
              className="h-12"
              data-testid="button-search"
            >
              <Search className="w-4 h-4 mr-2" />
              Search
            </Button>
          </div>
        </div>
      </div>

      <div className="container mx-auto py-8 px-4">
        <Tabs value={activeTab} onValueChange={setActiveTab}>
          <div className="flex items-center justify-between mb-6">
            <TabsList>
              <TabsTrigger value="featured" data-testid="tab-featured">
                <Star className="w-4 h-4 mr-2" />
                Featured
              </TabsTrigger>
              <TabsTrigger value="browse" data-testid="tab-browse">
                <Filter className="w-4 h-4 mr-2" />
                Browse All
              </TabsTrigger>
            </TabsList>
            
            {activeTab === 'browse' && (
              <Select value={sortBy} onValueChange={setSortBy}>
                <SelectTrigger className="w-48" data-testid="select-sort">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {SORT_OPTIONS.map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>

          <TabsContent value="featured" className="space-y-12">
            <section>
              <div className="flex items-center gap-2 mb-6">
                <Star className="w-5 h-5 text-yellow-500" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Featured</h2>
              </div>
              {featuredLoading ? (
                <ItemGridSkeleton count={4} />
              ) : featuredItems.length > 0 ? (
                <ItemGrid items={featuredItems} />
              ) : (
                <EmptyState message="No featured items yet" />
              )}
            </section>

            <section>
              <div className="flex items-center gap-2 mb-6">
                <TrendingUp className="w-5 h-5 text-green-500" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Trending</h2>
              </div>
              {popularLoading ? (
                <ItemGridSkeleton count={4} />
              ) : popularItems.length > 0 ? (
                <ItemGrid items={popularItems} />
              ) : (
                <EmptyState message="No trending items yet" />
              )}
            </section>

            <section>
              <div className="flex items-center gap-2 mb-6">
                <Clock className="w-5 h-5 text-blue-500" />
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Recently Added</h2>
              </div>
              {recentLoading ? (
                <ItemGridSkeleton count={4} />
              ) : recentItems.length > 0 ? (
                <ItemGrid items={recentItems} />
              ) : (
                <EmptyState message="No recent items yet" />
              )}
            </section>

            {categories.length > 0 && (
              <section>
                <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Browse by Category</h2>
                <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-4">
                  {categories.map((category) => (
                    <Card 
                      key={category.id} 
                      className="hover:shadow-md transition-shadow cursor-pointer"
                      data-testid={`category-${category.slug}`}
                    >
                      <CardContent className="p-4 text-center">
                        <p className="font-medium text-gray-900 dark:text-white">{category.name}</p>
                        <p className="text-sm text-gray-500">{category.itemCount} items</p>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </section>
            )}
          </TabsContent>

          <TabsContent value="browse">
            {searchLoading ? (
              <ItemGridSkeleton count={12} />
            ) : searchItems.length > 0 ? (
              <>
                <p className="text-sm text-gray-500 mb-4">
                  {searchResults?.total || searchItems.length} results found
                </p>
                <ItemGrid items={searchItems} />
              </>
            ) : (
              <EmptyState message="No items found matching your search" />
            )}
          </TabsContent>
        </Tabs>
      </div>

      <div className="bg-gradient-to-r from-primary/10 via-primary/5 to-transparent py-12 px-4 mt-12">
        <div className="container mx-auto text-center">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">
            Become a Creator
          </h2>
          <p className="text-gray-600 dark:text-gray-400 mb-6 max-w-xl mx-auto">
            Share your AI prompts, templates, and workflows with the BookBridge community. 
            Earn 70% of every sale.
          </p>
          <Link href="/marketplace/creator">
            <Button size="lg" data-testid="button-become-creator">
              Start Creating
            </Button>
          </Link>
        </div>
      </div>
    </div>
  );
}

function ItemGrid({ items }: { items: ContentItem[] }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {items.map((item) => (
        <ItemCard key={item.id} item={item} />
      ))}
    </div>
  );
}

function ItemCard({ item }: { item: ContentItem }) {
  const getContentTypeIcon = (type: ContentType) => {
    const config = CONTENT_TYPES.find(t => t.value === type);
    return config?.icon || Sparkles;
  };

  const Icon = getContentTypeIcon(item.contentType);
  const price = item.accessModel === 'credit' 
    ? `${item.creditCost} credits` 
    : item.accessModel === 'free_preview' 
      ? 'Free' 
      : `$${parseFloat(item.basePrice).toFixed(2)}`;

  return (
    <Link href={`/marketplace/item/${item.slug}`}>
      <Card 
        className="h-full hover:shadow-lg transition-shadow cursor-pointer group"
        data-testid={`item-card-${item.id}`}
      >
        <div className="aspect-video bg-gradient-to-br from-primary/20 to-primary/5 flex items-center justify-center">
          {item.coverImageUrl ? (
            <img 
              src={item.coverImageUrl} 
              alt={item.title}
              className="w-full h-full object-cover"
            />
          ) : (
            <Icon className="w-12 h-12 text-primary/40 group-hover:scale-110 transition-transform" />
          )}
        </div>
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between mb-1">
            <Badge variant="secondary" className="text-xs">
              {item.contentType}
            </Badge>
            {item.isFeatured && (
              <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
            )}
          </div>
          <CardTitle className="text-lg line-clamp-1 group-hover:text-primary transition-colors">
            {item.title}
          </CardTitle>
          <CardDescription className="line-clamp-2">
            {item.summary}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3 text-sm text-gray-500">
              {item.averageRating && (
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 text-yellow-500 fill-yellow-500" />
                  {parseFloat(item.averageRating).toFixed(1)}
                </span>
              )}
              <span className="flex items-center gap-1">
                <Eye className="w-4 h-4" />
                {item.viewCount}
              </span>
              <span className="flex items-center gap-1">
                <ShoppingCart className="w-4 h-4" />
                {item.purchaseCount}
              </span>
            </div>
            <span className="font-semibold text-primary">{price}</span>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}

function ItemGridSkeleton({ count }: { count: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <Card key={i}>
          <Skeleton className="aspect-video" />
          <CardHeader className="pb-2">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-5 w-full mb-2" />
            <Skeleton className="h-4 w-3/4" />
          </CardHeader>
          <CardContent>
            <div className="flex justify-between">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-16" />
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

function EmptyState({ message }: { message: string }) {
  return (
    <div className="text-center py-12" data-testid="empty-state">
      <ShoppingCart className="w-12 h-12 mx-auto text-gray-400 mb-4" />
      <p className="text-gray-500">{message}</p>
    </div>
  );
}
