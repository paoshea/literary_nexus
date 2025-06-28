import { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { 
  BarChart3, 
  TrendingUp, 
  BookOpen, 
  Users, 
  Calendar, 
  Smartphone,
  Crown,
  Database,
  Activity,
  Zap,
  Tag,
  Brain
} from "lucide-react";

export default function FeaturingNowNew() {
  const { user, isAuthenticated } = useAuth();
  
  // Convert to guest page with CTA for non-authenticated users
  if (!user) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
        <div className="container mx-auto px-4 py-8">
          <div className="max-w-4xl mx-auto text-center py-12">
            <Crown className="h-16 w-16 text-blue-600 mx-auto mb-6" />
            <h1 className="text-4xl font-bold text-gray-900 dark:text-white mb-4">
              Current Platform Highlights
            </h1>
            <p className="text-xl text-gray-600 dark:text-gray-300 mb-8 max-w-3xl mx-auto">
              Discover BookBridge's powerful features including AI-powered tagging, 
              real-time analytics, collaborative writing tools, and enterprise-grade 
              publishing capabilities. Experience the future of digital content creation.
            </p>
            <div className="grid gap-6 md:grid-cols-2 mb-8">
              <Card className="border-2 border-blue-300 bg-blue-50 dark:bg-blue-900/20">
                <CardHeader>
                  <Brain className="h-8 w-8 text-blue-600 mb-2" />
                  <CardTitle>AI Tag Intelligence</CardTitle>
                  <CardDescription>Smart content organization with AI suggestions</CardDescription>
                </CardHeader>
              </Card>
              <Card className="border-2 border-green-300 bg-green-50 dark:bg-green-900/20">
                <CardHeader>
                  <BarChart3 className="h-8 w-8 text-green-600 mb-2" />
                  <CardTitle>Real-Time Analytics</CardTitle>
                  <CardDescription>Live insights and engagement tracking</CardDescription>
                </CardHeader>
              </Card>
            </div>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link href="/enhanced-features-demo">
                <Button size="lg" className="bg-blue-600 hover:bg-blue-700">
                  <Activity className="h-4 w-4 mr-2" />
                  Try Demo
                </Button>
              </Link>
              <Link href="/register">
                <Button size="lg" variant="outline">
                  <Users className="h-4 w-4 mr-2" />
                  Join Platform
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800">
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          
          {/* NEW FEATURE ANNOUNCEMENT */}
          <div className="bg-emerald-500 text-white p-6 rounded-lg mb-8 text-center">
            <h1 className="text-2xl font-bold mb-2">
              AI Tag Intelligence System Just Launched
            </h1>
            <p className="text-lg">
              Revolutionary AI-powered content tagging with smart suggestions, recommendations, and auto-organization
            </p>
          </div>

          {/* ENTERPRISE FEATURES SECTION */}
          <div className="mb-12">
            <h2 className="text-3xl font-bold text-center mb-8 text-gray-900 dark:text-white">
              🚀 New Enterprise Features
            </h2>
            
            <div className="grid gap-8 md:grid-cols-2">
              {/* Custom Reporting Dashboard */}
              <Card className="border-4 border-blue-300 bg-blue-50 dark:bg-blue-900">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-xl flex items-center gap-3">
                      <BarChart3 className="h-6 w-6 text-blue-600" />
                      Custom Reporting Dashboard
                    </CardTitle>
                    <Badge className="bg-emerald-500 text-white text-sm px-3 py-1">
                      NEW
                    </Badge>
                  </div>
                  <CardDescription className="text-base mt-3">
                    Visual report builder with drag-and-drop widgets, collaborative analytics, and white-label branding for enterprise clients
                  </CardDescription>
                  <div className="bg-blue-100 dark:bg-blue-800 rounded-lg p-3 mt-4">
                    <p className="text-sm font-semibold text-blue-800 dark:text-blue-200">
                      Requires: Publisher ($49.99/month)
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link href="/custom-reporting-dashboard">
                    <Button className="w-full bg-blue-600 hover:bg-blue-700">
                      Access Dashboard
                    </Button>
                  </Link>
                </CardContent>
              </Card>

              {/* Predictive Analytics Module */}
              <Card className="border-4 border-purple-300 bg-purple-50 dark:bg-purple-900">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-xl flex items-center gap-3">
                      <TrendingUp className="h-6 w-6 text-purple-600" />
                      Predictive Analytics Module
                    </CardTitle>
                    <Badge className="bg-purple-500 text-white text-sm px-3 py-1">
                      AI-Powered
                    </Badge>
                  </div>
                  <CardDescription className="text-base mt-3">
                    AI-powered sales forecasting, reader behavior analysis, content performance prediction, and market trend insights
                  </CardDescription>
                  <div className="bg-purple-100 dark:bg-purple-800 rounded-lg p-3 mt-4">
                    <p className="text-sm font-semibold text-purple-800 dark:text-purple-200">
                      Requires: Publisher ($49.99/month)
                    </p>
                  </div>
                </CardHeader>
                <CardContent>
                  <Link href="/predictive-analytics">
                    <Button className="w-full bg-purple-600 hover:bg-purple-700">
                      View Analytics
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            </div>
          </div>

          {/* CORE PLATFORM FEATURES */}
          <div className="mb-12">
            <h2 className="text-2xl font-bold text-center mb-8 text-gray-900 dark:text-white">
              Core Platform Features
            </h2>
            
            <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {/* Real-Time Analytics */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Activity className="h-5 w-5 text-green-500" />
                      Real-Time Analytics Engine
                    </CardTitle>
                    <Badge className="bg-green-100 text-green-800">LIVE</Badge>
                  </div>
                  <CardDescription>
                    Live dashboard updates with WebSocket-powered analytics for Platform Owner, Author, and Reader metrics
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Advanced Data Export */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <Database className="h-5 w-5 text-blue-500" />
                      Advanced Data Export System
                    </CardTitle>
                    <Badge className="bg-emerald-100 text-emerald-800">NEW</Badge>
                  </div>
                  <CardDescription>
                    Multi-format exports (PDF, Excel, CSV), automated scheduling, and business intelligence API integration
                  </CardDescription>
                </CardHeader>
              </Card>

              {/* Book Creation Suite */}
              <Card className="hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <CardTitle className="text-lg flex items-center gap-2">
                      <BookOpen className="h-5 w-5 text-blue-500" />
                      Complete Book Creation Suite
                    </CardTitle>
                    <Badge className="bg-green-100 text-green-800">LIVE</Badge>
                  </div>
                  <CardDescription>
                    Full-featured book editor with collaborative editing, photo story books, and AI-powered writing assistance
                  </CardDescription>
                </CardHeader>
              </Card>
            </div>
          </div>

          {/* SUBSCRIPTION TIERS */}
          <div className="bg-gray-50 dark:bg-gray-800 rounded-lg p-8">
            <h2 className="text-2xl font-bold text-center mb-6 text-gray-900 dark:text-white">
              Subscription Tiers
            </h2>
            <div className="grid gap-4 md:grid-cols-5 text-center">
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="font-bold">Free</h3>
                <p className="text-2xl font-bold text-green-600">$0</p>
                <p className="text-sm">Basic features</p>
              </div>
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="font-bold">Reader</h3>
                <p className="text-2xl font-bold text-blue-600">$4.99</p>
                <p className="text-sm">Enhanced reading</p>
              </div>
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="font-bold">Author</h3>
                <p className="text-2xl font-bold text-purple-600">$12.99</p>
                <p className="text-sm">Writing tools</p>
              </div>
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg">
                <h3 className="font-bold">Self-Publisher</h3>
                <p className="text-2xl font-bold text-orange-600">$24.99</p>
                <p className="text-sm">Publishing tools</p>
              </div>
              <div className="bg-white dark:bg-gray-700 p-4 rounded-lg border-4 border-gold-300">
                <h3 className="font-bold">Publisher</h3>
                <p className="text-2xl font-bold text-red-600">$49.99</p>
                <p className="text-sm font-bold">Enterprise Features</p>
              </div>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
}