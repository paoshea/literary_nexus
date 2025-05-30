import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Search, MessageSquare, Users, TrendingUp, Clock, Star, BookOpen } from "lucide-react";

export default function CommunityForum() {
  const [searchTerm, setSearchTerm] = useState("");

  // Mock data - in real implementation, this would come from your API
  const forumCategories = [
    {
      id: 1,
      name: "General Discussion",
      description: "Talk about books, reading, and the BookBridge platform",
      postCount: 1247,
      memberCount: 892,
      latestPost: {
        title: "Welcome new members!",
        author: "BookBridge Team",
        timestamp: "2 hours ago"
      }
    },
    {
      id: 2,
      name: "Author Support",
      description: "Get help with publishing, writing tips, and author tools",
      postCount: 623,
      memberCount: 234,
      latestPost: {
        title: "Tips for engaging with readers",
        author: "Sarah Johnson",
        timestamp: "4 hours ago"
      }
    },
    {
      id: 3,
      name: "Book Recommendations",
      description: "Share and discover your next great read",
      postCount: 2156,
      memberCount: 1543,
      latestPost: {
        title: "Best sci-fi books of 2024",
        author: "Michael Chen",
        timestamp: "1 hour ago"
      }
    },
    {
      id: 4,
      name: "Technical Support",
      description: "Get help with platform features and report issues",
      postCount: 445,
      memberCount: 567,
      latestPost: {
        title: "How to upload DOCX files",
        author: "Support Team",
        timestamp: "30 minutes ago"
      }
    }
  ];

  const trendingTopics = [
    {
      id: 1,
      title: "How to build a loyal reader base",
      author: "Emma Wilson",
      replies: 23,
      views: 342,
      category: "Author Support",
      timestamp: "3 hours ago"
    },
    {
      id: 2,
      title: "Best fantasy novels for beginners",
      author: "David Park",
      replies: 45,
      views: 892,
      category: "Book Recommendations",
      timestamp: "6 hours ago"
    },
    {
      id: 3,
      title: "New chapter upload feature feedback",
      author: "Lisa Rodriguez",
      replies: 12,
      views: 156,
      category: "Technical Support",
      timestamp: "1 day ago"
    }
  ];

  const recentPosts = [
    {
      id: 1,
      title: "Tips for writing compelling dialogue",
      content: "I've been struggling with making my character conversations feel natural. Any advice from experienced authors?",
      author: "Alex Thompson",
      avatar: null,
      category: "Author Support",
      replies: 8,
      likes: 15,
      timestamp: "2 hours ago"
    },
    {
      id: 2,
      title: "Looking for beta readers for my mystery novel",
      content: "I've finished my first mystery novel and would love some feedback before publication. It's about 80k words...",
      author: "Jennifer Lee",
      avatar: null,
      category: "Author Support",
      replies: 5,
      likes: 12,
      timestamp: "4 hours ago"
    },
    {
      id: 3,
      title: "Favorite reading spots and why",
      content: "Where do you love to read? I'm always looking for new cozy spots to dive into a good book.",
      author: "Mark Davis",
      avatar: null,
      category: "General Discussion",
      replies: 18,
      likes: 31,
      timestamp: "6 hours ago"
    }
  ];

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      <div className="max-w-7xl mx-auto px-4 py-16">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center space-x-3 mb-4">
            <Users className="h-10 w-10 text-blue-600" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white">Community Forum</h1>
          </div>
          <p className="text-lg text-gray-600 dark:text-gray-300">
            Connect with readers, authors, and book enthusiasts from around the world
          </p>
        </div>

        {/* Search and Actions */}
        <div className="flex flex-col md:flex-row gap-4 mb-8">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
            <Input
              placeholder="Search topics, posts, or users..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="pl-10"
            />
          </div>
          <Button>
            <MessageSquare className="h-4 w-4 mr-2" />
            New Post
          </Button>
        </div>

        <Tabs defaultValue="categories" className="space-y-8">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="categories">Categories</TabsTrigger>
            <TabsTrigger value="trending">Trending</TabsTrigger>
            <TabsTrigger value="recent">Recent Posts</TabsTrigger>
            <TabsTrigger value="my-posts">My Posts</TabsTrigger>
          </TabsList>

          {/* Categories */}
          <TabsContent value="categories">
            <div className="grid md:grid-cols-2 gap-6">
              {forumCategories.map((category) => (
                <Card key={category.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{category.name}</span>
                      <Badge variant="secondary">{category.postCount} posts</Badge>
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-600 dark:text-gray-400 mb-4">
                      {category.description}
                    </p>
                    <div className="flex items-center justify-between text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-4">
                        <span className="flex items-center">
                          <Users className="h-4 w-4 mr-1" />
                          {category.memberCount}
                        </span>
                      </div>
                      <div>
                        Latest: {category.latestPost.timestamp}
                      </div>
                    </div>
                    <div className="mt-3 p-3 bg-gray-50 dark:bg-gray-800 rounded-lg">
                      <p className="text-sm font-medium">{category.latestPost.title}</p>
                      <p className="text-xs text-gray-500 dark:text-gray-400">
                        by {category.latestPost.author}
                      </p>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Trending */}
          <TabsContent value="trending">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center space-x-3">
                  <TrendingUp className="h-6 w-6 text-orange-600" />
                  <span>Trending Topics</span>
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  {trendingTopics.map((topic, index) => (
                    <div key={topic.id} className="flex items-start space-x-4 p-4 border rounded-lg hover:bg-gray-50 dark:hover:bg-gray-800 cursor-pointer">
                      <div className="flex-shrink-0 w-8 h-8 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-bold">
                        {index + 1}
                      </div>
                      <div className="flex-1">
                        <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                          {topic.title}
                        </h3>
                        <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
                          <span>by {topic.author}</span>
                          <span>{topic.replies} replies</span>
                          <span>{topic.views} views</span>
                          <Badge variant="outline" className="text-xs">
                            {topic.category}
                          </Badge>
                        </div>
                      </div>
                      <div className="text-xs text-gray-500 dark:text-gray-400">
                        {topic.timestamp}
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Recent Posts */}
          <TabsContent value="recent">
            <div className="space-y-6">
              {recentPosts.map((post) => (
                <Card key={post.id} className="hover:shadow-lg transition-shadow cursor-pointer">
                  <CardHeader>
                    <div className="flex items-start justify-between">
                      <div className="flex items-start space-x-3">
                        <Avatar>
                          <AvatarImage src={post.avatar || undefined} />
                          <AvatarFallback>
                            {post.author.split(' ').map(n => n[0]).join('')}
                          </AvatarFallback>
                        </Avatar>
                        <div>
                          <CardTitle className="text-lg">{post.title}</CardTitle>
                          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
                            <span>by {post.author}</span>
                            <span>•</span>
                            <span>{post.timestamp}</span>
                            <Badge variant="outline" className="text-xs">
                              {post.category}
                            </Badge>
                          </div>
                        </div>
                      </div>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-700 dark:text-gray-300 mb-4">
                      {post.content}
                    </p>
                    <div className="flex items-center space-x-6 text-sm text-gray-500 dark:text-gray-400">
                      <div className="flex items-center space-x-1">
                        <MessageSquare className="h-4 w-4" />
                        <span>{post.replies} replies</span>
                      </div>
                      <div className="flex items-center space-x-1">
                        <Star className="h-4 w-4" />
                        <span>{post.likes} likes</span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* My Posts */}
          <TabsContent value="my-posts">
            <Card>
              <CardContent className="text-center py-12">
                <BookOpen className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                  No posts yet
                </h3>
                <p className="text-gray-600 dark:text-gray-400 mb-6">
                  Start engaging with the community by creating your first post.
                </p>
                <Button>
                  <MessageSquare className="h-4 w-4 mr-2" />
                  Create Your First Post
                </Button>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Community Stats */}
        <Card className="mt-12">
          <CardHeader>
            <CardTitle>Community Stats</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
              <div>
                <div className="text-2xl font-bold text-blue-600 mb-1">2,847</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Members</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-green-600 mb-1">4,471</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Total Posts</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-purple-600 mb-1">156</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">Active Today</div>
              </div>
              <div>
                <div className="text-2xl font-bold text-orange-600 mb-1">23</div>
                <div className="text-sm text-gray-600 dark:text-gray-400">New This Week</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}