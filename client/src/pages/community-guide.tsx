import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Users, BookOpen, MessageSquare, Heart, Crown, Star } from "lucide-react";

export default function CommunityGuide() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 dark:from-orange-950 dark:via-gray-900 dark:to-red-950 pt-24 lg:pt-16">
      <div className="max-w-6xl mx-auto p-4 sm:p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="p-3 bg-gradient-to-br from-orange-500 to-red-600 rounded-xl shadow-lg">
              <Users className="h-8 w-8 text-white" />
            </div>
            <div>
              <h1 className="text-2xl sm:text-4xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                Community Guide
              </h1>
              <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-400 mt-1">
                Complete community engagement and collaboration documentation
              </p>
            </div>
          </div>
        </div>

        {/* Overview */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-orange-600" />
              Overview
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
              BookBridge's community features create a vibrant ecosystem where readers, authors, and publishers 
              connect, collaborate, and grow together through shared literary experiences.
            </p>
          </CardContent>
        </Card>

        {/* Core Community Features */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 sm:gap-6 mb-8">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Heart className="h-5 w-5 text-red-600" />
                Collaborative Collections
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm">Family Book of Favorite Quotes</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Founding members collaborate on shared quote collections</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm">Community Quote Books</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Public collaborative quote collections</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm">Shared Reading Lists</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Community-curated book recommendations</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Users className="h-5 w-5 text-orange-600" />
                Real-Time Collaboration
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm">Live Reading Sessions</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Synchronized reading experiences with real-time discussion</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm">Author Q&A Sessions</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Direct interaction between authors and readers</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm">Book Clubs</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Organized reading groups with discussion forums</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5 text-blue-600" />
                Community Forum
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm">Discussion Threads</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Topic-based conversations about books, writing, and publishing</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm">Reading Groups</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Organized book club discussions</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm">Author Spotlights</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Featured author interactions and AMAs</p>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="h-5 w-5 text-green-600" />
                Social Features
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div>
                <h4 className="font-semibold text-sm">Reading Progress Sharing</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Share milestones and achievements</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm">Quote Reactions</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Emoji reactions and comments on shared quotes</p>
              </div>
              <div>
                <h4 className="font-semibold text-sm">Author Following</h4>
                <p className="text-sm text-gray-600 dark:text-gray-400">Connect with favorite authors for updates</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Access Levels */}
        <Card className="mb-8">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-purple-600" />
              Access Levels
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              <div className="space-y-3">
                <Badge variant="outline" className="bg-gray-100 dark:bg-gray-800">Free Tier</Badge>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• View public collaborative collections</li>
                  <li>• Participate in forum discussions (read-only)</li>
                  <li>• Access public quote books</li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <Badge variant="outline" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-100">
                  Reader Tier ($4.99/month)
                </Badge>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Full forum participation</li>
                  <li>• Create and join book clubs</li>
                  <li>• Share reading progress</li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <Badge variant="outline" className="bg-emerald-100 text-emerald-800 dark:bg-emerald-900 dark:text-emerald-100">
                  Author Tier ($12.99/month)
                </Badge>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Host live Q&A sessions</li>
                  <li>• Create collaborative quote books</li>
                  <li>• Author spotlight features</li>
                </ul>
              </div>
              
              <div className="space-y-3">
                <Badge variant="outline" className="bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-100">
                  Self-Publishing Author ($19.99/month)
                </Badge>
                <ul className="text-sm space-y-1 text-gray-600 dark:text-gray-400">
                  <li>• Advanced collaboration tools</li>
                  <li>• Community marketing features</li>
                  <li>• Reader engagement analytics</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Getting Started */}
        <Card>
          <CardHeader>
            <CardTitle>Getting Started with Community Features</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              <div className="text-center p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                <Users className="h-8 w-8 text-orange-600 mx-auto mb-2" />
                <h4 className="font-semibold text-sm mb-2">Join the Community</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Start by exploring collaborative collections and participating in forum discussions
                </p>
              </div>
              
              <div className="text-center p-4 bg-red-50 dark:bg-red-900/20 rounded-lg">
                <Heart className="h-8 w-8 text-red-600 mx-auto mb-2" />
                <h4 className="font-semibold text-sm mb-2">Share Your Passion</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Add quotes to collaborative collections and share your reading journey
                </p>
              </div>
              
              <div className="text-center p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                <MessageSquare className="h-8 w-8 text-blue-600 mx-auto mb-2" />
                <h4 className="font-semibold text-sm mb-2">Connect & Collaborate</h4>
                <p className="text-xs text-gray-600 dark:text-gray-400">
                  Join book clubs, participate in live sessions, and connect with authors
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}