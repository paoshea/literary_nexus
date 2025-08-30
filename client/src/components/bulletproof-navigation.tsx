import { useState } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/useAuth";
import { useQuery } from "@tanstack/react-query";

import { NotificationBell, NotificationToast } from "@/components/notification-center";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

import {
  BookOpen, Menu, X, Search, Plus, TrendingUp, Users, 
  BarChart3, MessageSquare, Settings, Crown, Compass,
  User, LogOut, Home, PenTool, Building2, Calendar,
  Heart, Target, Zap, Trophy, Activity, BookMarked,
  FileText, Globe, Headphones, Award, Star, Camera,
  Sparkles, Palette
} from "lucide-react";

// BULLETPROOF NAVIGATION - All sections always visible
const NAVIGATION_SECTIONS = [
  {
    id: 'reading',
    title: 'Reading',
    icon: BookOpen,
    items: [
      { href: '/books', label: 'My Books', icon: BookOpen, description: 'Personal reading library' },
      { href: '/book-clubs', label: 'Book Clubs', icon: Users, description: 'Join reading communities' },
      { href: '/mobile-reader', label: 'Mobile Reader', icon: BookMarked, description: 'Optimized reading experience' },
      { href: '/tag-recommendations', label: 'Tag Discovery', icon: Sparkles, description: 'Find relevant tags for your content' }
    ]
  },
  {
    id: 'writing',
    title: 'Writing',
    icon: PenTool,
    items: [
      { href: '/author-books', label: 'Create & Edit Books', icon: PenTool, description: 'Write and manage your books' },
      { href: '/multimedia-tools', label: 'Media Tools', icon: Settings, description: 'Professional media processing' },
      { href: '/author-writing-progress', label: 'Writing Progress', icon: Target, description: 'Track goals, milestones & notifications' },
      { href: '/author-gamification', label: 'Writing Goals', icon: Target, description: 'Track writing progress and achievements' },
      { href: '/tag-recommendations', label: 'Tag Recommendations', icon: Sparkles, description: 'Personalized tag discovery for your content' }
    ]
  },
  {
    id: 'publishing',
    title: 'Publishing',
    icon: Building2,
    items: [
      { href: '/self-publishing-marketplace', label: 'Self-Publishing Marketplace', icon: Globe, description: 'Publish and sell your books' },
      { href: '/organization-dashboard', label: 'Organization Management', icon: Building2, description: 'Comprehensive organization management - teams, workflows, enterprise features' }
    ]
  },
  {
    id: 'analytics',
    title: 'Analytics',
    icon: BarChart3,
    items: [
      { href: '/achievements', label: 'Achievements', icon: Trophy, description: 'Unlock milestones and track progress' },
      { href: '/reading-stats', label: 'Reading Stats', icon: Activity, description: 'Personal reading analytics' },
      { href: '/prediction-reports', label: 'Reports', icon: FileText, description: 'Detailed prediction analytics and methodology' },
      { href: '/writing-analytics', label: 'Writing Analytics', icon: TrendingUp, description: 'Writing performance metrics' },
      { href: '/collaboration-analytics', label: 'Collaboration Analytics', icon: Users, description: 'Community engagement metrics' }
    ]
  },
  {
    id: 'community',
    title: 'Community',
    icon: Users,
    items: [
      { href: '/collaboration-hub', label: 'Collaboration Hub', icon: Users, description: 'Connect with other writers and readers' },
      { href: '/quote-books', label: 'Collaborative Collections', icon: Heart, description: 'Shared quote collections' },
      { href: '/community-forum', label: 'Forum', icon: MessageSquare, description: 'Community discussions' },
      { href: '/live-sessions', label: 'Live Sessions', icon: Headphones, description: 'Real-time community events' }
    ]
  },
  {
    id: 'discover',
    title: 'Discover',
    icon: Compass,
    items: [
      { href: '/featuring-now', label: 'Featuring Now', icon: Star, description: 'Current highlights and featured content' },
      { href: '/coming-soon', label: 'Coming Soon', icon: Zap, description: 'Upcoming features and releases' }
    ]
  },
  {
    id: 'account',
    title: 'Account',
    icon: User,
    items: [
      { href: '/profile', label: 'Profile', icon: User, description: 'Account settings and preferences' },
      { href: '/theme-settings', label: 'Theme Customization', icon: Palette, description: 'Personalized themes and colors' },
      { href: '/platform-settings', label: 'Platform Settings', icon: Settings, description: 'Platform configuration' },
      { href: '/platform-owner-analytics', label: 'Platform Analytics', icon: BarChart3, description: 'Platform-wide analytics' },
      { href: '/api-key-testing', label: 'API Key Testing', icon: Activity, description: 'Test AI provider API keys and quotas' },
      { href: '/founding-members', label: 'Founding Members', icon: Crown, description: 'Founding member management' }
    ]
  }
];

export function BulletproofNavigation() {
  const { user, isAuthenticated } = useAuth();
  const [location] = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  const handleLogout = async () => {
    try {
      window.location.href = "/api/logout";
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const isHomePage = location === "/";
  
  if (!isAuthenticated) {
    return null;
  }

  console.log('🔧 BulletproofNavigation: All sections permanently visible');

  return (
    <>
      {/* Desktop Sidebar - Hidden on Home page */}
      <div className={`${isHomePage ? 'hidden' : 'hidden lg:flex lg:w-80 lg:flex-col lg:fixed lg:inset-y-0 lg:z-40'}`}>
        <div className="flex flex-col flex-grow pt-5 bg-white border-r border-gray-200 overflow-y-auto">
          {/* Header */}
          <div className="flex items-center flex-shrink-0 px-6">
            <Link href="/" className="flex items-center">
              <BookOpen className="w-8 h-8 text-blue-600 mr-3" />
              <span className="text-xl font-bold text-gray-900">BookBridge</span>
            </Link>
          </div>

          {/* Quick Actions Bar */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-100">
            <div className="flex items-center space-x-2">
              <Button variant="ghost" size="sm">
                <Search className="w-4 h-4" />
              </Button>
              <NotificationBell />
            </div>
            <Button variant="ghost" size="sm" className="text-xs">
              <Menu className="w-4 h-4 mr-1" />
              All Visible
            </Button>
          </div>

          {/* Navigation Sections - Always Expanded */}
          <nav className="mt-6 flex-1">
            <div className="px-3">
              {NAVIGATION_SECTIONS.map((section) => {
                const SectionIcon = section.icon;
                
                return (
                  <div key={section.id} className="mb-8">
                    {/* Section Header - Always Expanded */}
                    <div className="flex items-center justify-between px-3 mb-3">
                      <div className="flex items-center">
                        <SectionIcon className="w-5 h-5 text-gray-500 mr-2" />
                        <span className="text-sm font-semibold text-gray-900 uppercase tracking-wider">
                          {section.title}
                        </span>
                      </div>
                    </div>

                    {/* Section Items - Always Visible */}
                    <div className="space-y-1">
                      {section.items.map((item) => {
                        const ItemIcon = item.icon;
                        const isActive = location === item.href || 
                          (item.href !== '/' && location.startsWith(item.href));
                        
                        return (
                          <Link
                            key={item.href}
                            href={item.href}
                            className={`group flex items-center px-3 py-2 text-sm font-medium rounded-md transition-colors ${
                              isActive
                                ? 'bg-blue-50 text-blue-700 border-r-2 border-blue-700'
                                : 'text-gray-700 hover:text-gray-900 hover:bg-gray-50'
                            }`}
                          >
                            <ItemIcon className={`flex-shrink-0 -ml-1 mr-3 h-5 w-5 ${
                              isActive ? 'text-blue-500' : 'text-gray-400 group-hover:text-gray-500'
                            }`} />
                            <span className="truncate">{item.label}</span>
                          </Link>
                        );
                      })}
                    </div>
                  </div>
                );
              })}
            </div>
          </nav>

          {/* User Info */}
          <div className="flex-shrink-0 border-t border-gray-200 p-4">
            <div className="flex items-center">
              <Avatar className="h-8 w-8">
                <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || 'User'} />
                <AvatarFallback className="bg-blue-100 text-blue-600">
                  {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                </AvatarFallback>
              </Avatar>
              <div className="ml-3 flex-1">
                <p className="text-sm font-medium text-gray-700">
                  {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email}
                </p>
                <div className="flex items-center space-x-2">
                  {user?.isFoundingAuthor && (
                    <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800">
                      <Crown className="w-3 h-3 mr-1" />
                      Founding #{user.foundingMemberNumber}
                    </Badge>
                  )}
                </div>
              </div>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLogout}
                className="ml-2 p-1"
              >
                <LogOut className="w-4 h-4" />
              </Button>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile Navigation */}
      <div className={`${isHomePage ? 'hidden' : 'lg:hidden'}`}>
        {/* Mobile Header */}
        <div className="bg-white border-b border-gray-200 px-4 py-2 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <BookOpen className="w-6 h-6 text-blue-600 mr-2" />
            <span className="text-lg font-bold text-gray-900">BookBridge</span>
          </Link>
          <div className="flex items-center space-x-2">
            <NotificationBell />
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            >
              {isMobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
          </div>
        </div>

        {/* Mobile Menu Overlay - Always Show All Sections */}
        {isMobileMenuOpen && (
          <div className="fixed inset-0 z-50 lg:hidden">
            <div className="fixed inset-0 bg-black bg-opacity-25" onClick={() => setIsMobileMenuOpen(false)} />
            <div className="fixed top-0 right-0 bottom-0 w-full max-w-xs bg-white shadow-xl overflow-y-auto">
              <div className="p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-lg font-semibold text-gray-900">Menu</h2>
                  <Button variant="ghost" size="sm" onClick={() => setIsMobileMenuOpen(false)}>
                    <X className="w-5 h-5" />
                  </Button>
                </div>

                {/* Mobile Navigation Items - All Visible */}
                <nav className="space-y-6">
                  {NAVIGATION_SECTIONS.map((section) => {
                    const SectionIcon = section.icon;
                    
                    return (
                      <div key={section.id}>
                        <div className="flex items-center mb-3">
                          <SectionIcon className="w-5 h-5 text-gray-500 mr-2" />
                          <span className="text-sm font-semibold text-gray-900 uppercase tracking-wider">
                            {section.title}
                          </span>
                        </div>
                        
                        <div className="ml-7 space-y-2">
                          {section.items.map((item) => {
                            const ItemIcon = item.icon;
                            const isActive = location === item.href;
                            
                            return (
                              <Link
                                key={item.href}
                                href={item.href}
                                onClick={() => setIsMobileMenuOpen(false)}
                                className={`flex items-center py-2 text-sm ${
                                  isActive
                                    ? 'text-blue-700 font-medium'
                                    : 'text-gray-700'
                                }`}
                              >
                                <ItemIcon className="w-4 h-4 mr-3 text-gray-400" />
                                {item.label}
                              </Link>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })}
                </nav>

                {/* Mobile User Info */}
                <div className="mt-8 pt-6 border-t border-gray-200">
                  <div className="flex items-center mb-4">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={user?.profileImageUrl || undefined} alt={user?.firstName || 'User'} />
                      <AvatarFallback className="bg-blue-100 text-blue-600">
                        {user?.firstName?.charAt(0) || user?.email?.charAt(0) || 'U'}
                      </AvatarFallback>
                    </Avatar>
                    <div className="ml-3">
                      <p className="text-sm font-medium text-gray-900">
                        {user?.firstName ? `${user.firstName} ${user.lastName || ''}`.trim() : user?.email}
                      </p>
                      {user?.isFoundingAuthor && (
                        <Badge variant="secondary" className="text-xs bg-yellow-100 text-yellow-800 mt-1">
                          <Crown className="w-3 h-3 mr-1" />
                          Founding #{user.foundingMemberNumber}
                        </Badge>
                      )}
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    onClick={handleLogout}
                    className="w-full justify-center"
                  >
                    <LogOut className="w-4 h-4 mr-2" />
                    Sign Out
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <NotificationToast />
    </>
  );
}