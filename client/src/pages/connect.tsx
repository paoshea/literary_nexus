import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { MessageCircle, Users, Search, Heart, Zap } from 'lucide-react';
import { Link } from 'wouter';

export default function Connect() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 pt-16 lg:pt-0">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-serif font-bold text-neutral-900 dark:text-white mb-2 flex items-center gap-3">
            <MessageCircle className="w-8 h-8 text-purple-600" />
            Connect
          </h1>
          <p className="text-gray-600 dark:text-gray-400">Direct messaging with authors, readers, and publishers in the BookBridge community</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Discover People */}
          <Card className="bg-gradient-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 border-blue-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-blue-500 rounded-lg flex items-center justify-center mb-4">
                <Search className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-blue-900 dark:text-blue-100">Discover</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-blue-700 dark:text-blue-300 mb-4">Find and connect with authors, readers, and publishers based on shared interests</p>
              <Button variant="outline" className="w-full border-blue-300 text-blue-700 hover:bg-blue-50">
                Browse Community
              </Button>
            </CardContent>
          </Card>

          {/* Direct Messages */}
          <Card className="bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-900/20 dark:to-purple-800/20 border-purple-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-purple-500 rounded-lg flex items-center justify-center mb-4">
                <MessageCircle className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-purple-900 dark:text-purple-100">Messages</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-purple-700 dark:text-purple-300 mb-4">Private conversations with progressive identity revelation system</p>
              <Link href="/messages">
                <Button variant="outline" className="w-full border-purple-300 text-purple-700 hover:bg-purple-50">
                  Open Messages
                </Button>
              </Link>
            </CardContent>
          </Card>

          {/* Community Groups */}
          <Card className="bg-gradient-to-br from-green-50 to-green-100 dark:from-green-900/20 dark:to-green-800/20 border-green-200 hover:shadow-lg transition-shadow">
            <CardHeader>
              <div className="w-12 h-12 bg-green-500 rounded-lg flex items-center justify-center mb-4">
                <Users className="w-6 h-6 text-white" />
              </div>
              <CardTitle className="text-green-900 dark:text-green-100">Groups</CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-green-700 dark:text-green-300 mb-4">Join book clubs and writing groups to connect with like-minded people</p>
              <Link href="/book-clubs">
                <Button variant="outline" className="w-full border-green-300 text-green-700 hover:bg-green-50">
                  Join Groups
                </Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Platform Features */}
        <div className="mt-12">
          <h2 className="text-2xl font-semibold text-neutral-900 dark:text-white mb-6 flex items-center gap-2">
            <Zap className="w-6 h-6 text-amber-600" />
            Explore Features
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Link href="/book-clubs">
              <Card className="bg-gradient-to-br from-amber-50 to-orange-100 dark:from-amber-900/20 dark:to-orange-800/20 border-amber-200 cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-amber-500 rounded-lg flex items-center justify-center">
                      <Heart className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-amber-900 dark:text-amber-100">Book Clubs</h3>
                      <p className="text-sm text-amber-700 dark:text-amber-300">Join reading communities and discuss your favorite books with like-minded readers</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>

            <Link href="/collaboration-hub">
              <Card className="bg-gradient-to-br from-indigo-50 to-indigo-100 dark:from-indigo-900/20 dark:to-indigo-800/20 border-indigo-200 cursor-pointer hover:shadow-lg transition-shadow">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4">
                    <div className="w-12 h-12 bg-indigo-500 rounded-lg flex items-center justify-center">
                      <Users className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-indigo-900 dark:text-indigo-100">Collaborative Writing</h3>
                      <p className="text-sm text-indigo-700 dark:text-indigo-300">Real-time collaboration tools for co-authoring and peer feedback</p>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </div>
        </div>

        {/* Feature Description */}
        <div className="mt-12">
          <Card className="bg-white/50 dark:bg-gray-800/50 backdrop-blur-sm">
            <CardContent className="p-8">
              <h3 className="text-xl font-semibold text-neutral-900 dark:text-white mb-4">About Connect</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 text-sm text-gray-600 dark:text-gray-400">
                <div>
                  <h4 className="font-medium text-neutral-900 dark:text-white mb-2">Progressive Identity</h4>
                  <p>Start as strangers, become connected through shared interests, and build friendships over time</p>
                </div>
                <div>
                  <h4 className="font-medium text-neutral-900 dark:text-white mb-2">Literary Focus</h4>
                  <p>Connect through books, quotes, writing styles, and reading preferences rather than traditional social metrics</p>
                </div>
                <div>
                  <h4 className="font-medium text-neutral-900 dark:text-white mb-2">Real-Time Communication</h4>
                  <p>WebSocket-based messaging for instant communication while maintaining privacy and safety</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}