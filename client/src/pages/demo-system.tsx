import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { 
  BookOpen, 
  Users, 
  TrendingUp, 
  MessageSquare, 
  PenTool, 
  BarChart3,
  Sparkles,
  Globe,
  Target,
  Eye,
  Home,
  ArrowRight,
  UserPlus,
  Play
} from 'lucide-react';
import { Link } from 'wouter';

interface DemoFeature {
  id: string;
  title: string;
  description: string;
  icon: React.ComponentType<any>;
  path: string;
  category: 'writing' | 'analytics' | 'community' | 'ai' | 'collaboration';
  hasRichData: boolean;
  mockDataDescription: string;
}

const demoFeatures: DemoFeature[] = [
  {
    id: 'blog-analytics',
    title: 'Blog Analytics Dashboard', 
    description: 'Comprehensive analytics with Portugal Travel Journal data, geographic insights, and engagement metrics',
    icon: BarChart3,
    path: '/blog-analytics',
    category: 'analytics',
    hasRichData: true,
    mockDataDescription: '1,247 views, geographic data from 5 countries, referrer analysis'
  },
  {
    id: 'demo-onboarding',
    title: 'Role-Based Dashboard Demo',
    description: 'Interactive onboarding experience with Reader, Author, and Publisher dashboard simulations',
    icon: Users,
    path: '/demo-onboarding', 
    category: 'community',
    hasRichData: true,
    mockDataDescription: 'Reader: 12 books in library, Author: 3 published works, Publisher: revenue tracking'
  },
  {
    id: 'enhanced-features',
    title: 'Enhanced Features Showcase',
    description: 'Glassmorphic design system demo with payment processing and community platform features',
    icon: Sparkles,
    path: '/enhanced-features-demo',
    category: 'community',
    hasRichData: true,
    mockDataDescription: 'Feature overview, payment processing demo, community platform showcase'
  },
  {
    id: 'ai-tag-suggestions',
    title: 'AI Tag Suggestions Demo',
    description: 'Real-time AI-powered content analysis with live tag recommendations across content types',
    icon: PenTool,
    path: '/ai-tag-suggestions-demo',
    category: 'ai',
    hasRichData: true,
    mockDataDescription: 'Live content analysis, confidence scoring, category-based suggestions'
  },
  {
    id: 'chapter-collaboration',
    title: 'Multi-Author Collaboration',
    description: 'Chapter-based collaboration system with "The Art of Multi-Author Collaboration" demo book',
    icon: Users,
    path: '/chapter-collaboration',
    category: 'collaboration', 
    hasRichData: true,
    mockDataDescription: '8 chapters, 6 collaborators, real-time editing states and assignments'
  },
  {
    id: 'community-forum',
    title: 'Community Forum Demo',
    description: 'Active community discussions with writing tips, questions, and showcase posts',
    icon: MessageSquare,
    path: '/community-forum',
    category: 'community',
    hasRichData: true,
    mockDataDescription: 'Writing tips discussions, author showcases, community Q&A with engagement metrics'
  },
  {
    id: 'tag-recommendations',
    title: 'Tag Recommendation System',
    description: 'Advanced tag recommendation system with content type selection and real-time suggestions',
    icon: Target,
    path: '/tag-recommendation-demo',
    category: 'ai',
    hasRichData: true,
    mockDataDescription: 'Book/Chapter/Quote analysis, confidence scoring, category-based recommendations'
  },
  {
    id: 'offline-writing',
    title: 'Offline Writing System',
    description: 'Complete offline writing capabilities with autosave and cloud sync for uninterrupted creativity',
    icon: PenTool,
    path: '/offline-writing-demo',
    category: 'writing',
    hasRichData: true,
    mockDataDescription: 'Hotel power outage scenario, airplane mode writing, automatic cloud sync'
  },
  {
    id: 'offline-reading',
    title: 'Offline Reading Experience',
    description: 'Download books for offline reading with progress tracking and seamless sync when online',
    icon: BookOpen,
    path: '/offline-reading-demo',
    category: 'writing',
    hasRichData: true,
    mockDataDescription: 'Flight reading scenario, commute reading, camping trips with progress tracking'
  }
];

const categories = [
  { id: 'all', label: 'All Features', icon: Globe },
  { id: 'writing', label: 'Writing Tools', icon: PenTool },
  { id: 'analytics', label: 'Analytics', icon: BarChart3 },
  { id: 'community', label: 'Community', icon: Users },
  { id: 'ai', label: 'AI Features', icon: Sparkles },
  { id: 'collaboration', label: 'Collaboration', icon: MessageSquare }
];

export default function DemoSystem() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');

  const filteredFeatures = selectedCategory === 'all' 
    ? demoFeatures 
    : demoFeatures.filter(feature => feature.category === selectedCategory);

  const getCategoryColor = (category: string) => {
    const colors = {
      writing: 'bg-blue-50 text-blue-700 border-blue-200',
      analytics: 'bg-green-50 text-green-700 border-green-200', 
      community: 'bg-purple-50 text-purple-700 border-purple-200',
      ai: 'bg-amber-50 text-amber-700 border-amber-200',
      collaboration: 'bg-rose-50 text-rose-700 border-rose-200'
    };
    return colors[category as keyof typeof colors] || 'bg-gray-50 text-gray-700 border-gray-200';
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900">
      {/* Header */}
      <div className="bg-white/10 backdrop-blur-sm border-b border-white/20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-white">
                BookBridge Demo System
              </h1>
              <p className="mt-2 text-blue-200">
                Explore platform features with rich mock data and interactive demonstrations
              </p>
            </div>
            <div className="flex items-center gap-3">
              <Badge variant="secondary" className="flex items-center gap-1">
                <Eye className="h-3 w-3" />
                Demo Mode
              </Badge>
              <Link href="/">
                <Button variant="outline" size="sm" className="flex items-center gap-1 border-white/20 text-blue-200 hover:text-blue-100 hover:border-white/30 bg-white/5 hover:bg-white/10">
                  <Home className="h-3 w-3" />
                  Home
                </Button>
              </Link>
              <Link href="/auth/register">
                <Button className="flex items-center gap-1 bg-blue-600 hover:bg-blue-700 text-white">
                  <UserPlus className="h-3 w-3" />
                  Sign Up Free
                </Button>
              </Link>
              <Link href="/auth/login">
                <Button variant="outline" size="sm" className="flex items-center gap-1 border-white/20 text-blue-200 hover:text-blue-100 hover:border-white/30 bg-white/5 hover:bg-white/10">
                  <ArrowRight className="h-3 w-3" />
                  Login
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Demo-mode disclosure banner — this page is intentionally a guided tour
             of platform UI using illustrative mock data so unauthenticated visitors
             can preview features. Real functionality lives at the linked routes
             once a user signs in. */}
        <div className="mb-6 rounded-lg border border-amber-400/30 bg-amber-500/10 backdrop-blur-sm p-4 flex items-start gap-3">
          <Eye className="h-5 w-5 text-amber-300 mt-0.5 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-amber-100 font-semibold text-sm">
              You're previewing the demo gallery
            </p>
            <p className="text-amber-200/80 text-sm mt-1">
              Every preview below is rendered with illustrative sample data so you can explore the UI without signing in. To work with your own books, analytics, and collaborators,{" "}
              <Link href="/auth/register" className="underline hover:text-amber-100">
                create a free account
              </Link>
              {" "}or{" "}
              <Link href="/auth/login" className="underline hover:text-amber-100">
                log in
              </Link>
              .
            </p>
          </div>
        </div>

        {/* Category Navigation */}
        <Tabs value={selectedCategory} onValueChange={setSelectedCategory} className="space-y-6">
          <div className="flex items-center justify-between">
            <TabsList className="grid grid-cols-3 lg:grid-cols-6 gap-1 bg-white/10 backdrop-blur-sm border border-white/20 p-1 rounded-lg shadow-sm">
              {categories.map((category) => (
                <TabsTrigger
                  key={category.id}
                  value={category.id}
                  className="flex items-center gap-2 px-3 py-2 text-sm font-medium"
                >
                  <category.icon className="h-4 w-4" />
                  <span className="hidden sm:inline">{category.label}</span>
                </TabsTrigger>
              ))}
            </TabsList>
            
            <div className="flex items-center gap-2">
              <Button
                variant={viewMode === 'grid' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('grid')}
              >
                Grid
              </Button>
              <Button
                variant={viewMode === 'list' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('list')}
              >
                List
              </Button>
            </div>
          </div>

          {/* Features Display */}
          <TabsContent value={selectedCategory} className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h2 className="text-xl font-semibold text-gray-900 dark:text-white">
                  {categories.find(c => c.id === selectedCategory)?.label || 'All Features'}
                </h2>
                <p className="text-gray-600 dark:text-gray-400">
                  {filteredFeatures.length} demo{filteredFeatures.length !== 1 ? 's' : ''} available
                </p>
              </div>
              <Badge variant="outline" className="flex items-center gap-1">
                <Target className="h-3 w-3" />
                Rich Mock Data
              </Badge>
            </div>

            {viewMode === 'grid' ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredFeatures.map((feature) => (
                  <Card key={feature.id} className="group bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-200 cursor-pointer">
                    <CardHeader className="space-y-3">
                      <div className="flex items-start justify-between">
                        <div className="p-2 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20">
                          <feature.icon className="h-6 w-6 text-blue-200" />
                        </div>
                        <Badge className="bg-blue-500/20 text-blue-200 border-blue-400/30">
                          {feature.category}
                        </Badge>
                      </div>
                      <div>
                        <CardTitle className="text-lg text-white group-hover:text-blue-200 transition-colors">
                          {feature.title}
                        </CardTitle>
                        <CardDescription className="mt-2 text-blue-200">
                          {feature.description}
                        </CardDescription>
                      </div>
                    </CardHeader>
                    <CardContent className="space-y-4">
                      <div className="p-3 bg-white/5 backdrop-blur-sm border border-white/10 rounded-lg">
                        <p className="text-sm font-medium text-blue-200 mb-1">
                          Mock Data Preview:
                        </p>
                        <p className="text-xs text-blue-300">
                          {feature.mockDataDescription}
                        </p>
                      </div>
                      <div className="flex gap-2">
                        <Link href={feature.path} className="flex-1">
                          <Button variant="outline" className="w-full border-white/20 text-blue-200 hover:text-blue-100 hover:border-white/30 bg-white/5 hover:bg-white/10">
                            <Play className="h-4 w-4 mr-2" />
                            Try Demo
                          </Button>
                        </Link>
                        <Link href="/auth/register">
                          <Button className="bg-blue-600 hover:bg-blue-700 text-white px-4">
                            Sign Up
                          </Button>
                        </Link>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            ) : (
              <div className="space-y-4">
                {filteredFeatures.map((feature) => (
                  <Card key={feature.id} className="group bg-white/10 backdrop-blur-sm border-white/20 hover:bg-white/15 transition-all duration-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-4">
                          <div className="p-3 rounded-lg bg-white/10 backdrop-blur-sm border border-white/20">
                            <feature.icon className="h-6 w-6 text-blue-200" />
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-3 mb-1">
                              <h3 className="text-lg font-semibold text-white group-hover:text-blue-200 transition-colors">
                                {feature.title}
                              </h3>
                              <Badge className="bg-blue-500/20 text-blue-200 border-blue-400/30">
                                {feature.category}
                              </Badge>
                            </div>
                            <p className="text-blue-200 mb-2">
                              {feature.description}
                            </p>
                            <p className="text-sm text-blue-300">
                              <span className="font-medium">Mock Data:</span> {feature.mockDataDescription}
                            </p>
                          </div>
                        </div>
                        <div className="flex gap-2">
                          <Link href={feature.path}>
                            <Button variant="outline" className="flex items-center gap-2 border-white/20 text-blue-200 hover:text-blue-100 hover:border-white/30 bg-white/5 hover:bg-white/10">
                              <Play className="h-4 w-4" />
                              Try Demo
                            </Button>
                          </Link>
                          <Link href="/auth/register">
                            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                              Sign Up
                            </Button>
                          </Link>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* Stats Footer */}
        <div className="mt-12 grid grid-cols-2 md:grid-cols-4 gap-4">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{demoFeatures.length}</div>
            <div className="text-sm text-gray-500">Demo Features</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">100%</div>
            <div className="text-sm text-gray-500">Rich Mock Data</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{categories.length - 1}</div>
            <div className="text-sm text-gray-500">Categories</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-amber-600">Live</div>
            <div className="text-sm text-gray-500">Interactive</div>
          </div>
        </div>
      </div>
    </div>
  );
}