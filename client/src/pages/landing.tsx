import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ThemeToggle } from "@/components/theme-toggle";
import { CheckCircle, BookOpen, MessageCircle, Users, GraduationCap, DollarSign, TrendingUp, BarChart3, Play, Building2, Camera, Sparkles, Crown, Quote, ArrowRight } from "lucide-react";
import { Link } from "wouter";
import { useFoundingMemberStats } from "@/hooks/useFoundingMemberStats";

export default function Landing() {
  const { data: stats, isLoading: statsLoading } = useFoundingMemberStats();
  
  const handleLogin = () => {
    window.location.href = "/auth/login";
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full flex items-center justify-center">
                  <BookOpen className="text-white text-lg" />
                </div>
                <span className="font-serif text-lg sm:text-xl font-semibold text-gray-900 dark:text-gray-100">
                  <span className="hidden sm:inline">BookBridge</span>
                  <span className="sm:hidden">BookBridge</span>
                </span>
              </div>
            </div>
            
            <div className="hidden lg:flex items-center space-x-6">
              <a href="#how-it-works" className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors">How It Works</a>
              <a href="#for-authors" className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors">For Authors</a>
              <a href="#for-readers" className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors">For Readers</a>
              <a href="#pricing" className="text-gray-600 dark:text-gray-300 hover:text-primary transition-colors">Pricing</a>
              <ThemeToggle />
            </div>
            
            <div className="flex items-center space-x-2 sm:space-x-4">
              <div className="lg:hidden">
                <ThemeToggle />
              </div>
              <Button variant="ghost" size="sm" className="hidden sm:inline-flex" asChild>
                <a href="/auth/login">Sign In</a>
              </Button>
              <Button size="sm" asChild>
                <a href="/auth/register">
                  <span className="hidden sm:inline">Get Started</span>
                  <span className="sm:hidden">Start</span>
                </a>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-12 sm:py-16 lg:py-20">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            <div className="space-y-6 sm:space-y-8 text-center lg:text-left">
              <div className="space-y-4">
                {/* Founding Member Badge */}
                <div className="flex flex-wrap justify-center lg:justify-start gap-3 mb-4">
                  {stats && (
                    <Badge className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 text-amber-700 px-3 py-2 text-sm font-medium">
                      <Crown className="w-4 h-4 mr-2" />
                      {statsLoading ? "Loading..." : `${stats.combined.remaining} founding spots left`}
                    </Badge>
                  )}
                </div>
                
                <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-serif font-bold text-gray-900 dark:text-gray-100 leading-tight">
                  Transform Books into 
                  <span className="text-primary"> Living Knowledge</span>
                </h1>
                <p className="text-lg sm:text-xl text-gray-600 dark:text-gray-300 leading-relaxed max-w-2xl mx-auto lg:mx-0">
                  Connect directly with authors, join vibrant communities, and turn every book you own into an interactive learning experience with AI-powered assistance.
                </p>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 justify-center lg:justify-start">
                <Button size="lg" className="w-full sm:w-auto" onClick={() => window.location.href = "/auth/login"}>
                  <span className="hidden sm:inline">Login to Get Started</span>
                  <span className="sm:hidden">Login</span>
                </Button>
              </div>
              
              {/* Demo Access Section */}
              <div className="space-y-4">
                <div className="text-center lg:text-left">
                  <p className="text-sm font-medium text-gray-600 dark:text-gray-400 mb-3">
                    Try our platform as:
                  </p>
                </div>
                
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* Reader Demo */}
                  <Button 
                    variant="outline" 
                    size="lg" 
                    asChild 
                    className="group relative overflow-hidden border-blue-200 dark:border-blue-800 hover:border-blue-400 dark:hover:border-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950 transition-all duration-300"
                  >
                    <a href="/demo/reader" className="flex items-center justify-center gap-2">
                      <BookOpen className="w-4 h-4 text-blue-600 dark:text-blue-400 group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-blue-700 dark:text-blue-300 font-medium">Reader Demo</span>
                      <ArrowRight className="w-3 h-3 text-blue-500 group-hover:translate-x-1 transition-transform duration-300" />
                    </a>
                  </Button>

                  {/* Author Demo */}
                  <Button 
                    variant="outline" 
                    size="lg" 
                    asChild 
                    className="group relative overflow-hidden border-emerald-200 dark:border-emerald-800 hover:border-emerald-400 dark:hover:border-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950 transition-all duration-300"
                  >
                    <a href="/demo/author" className="flex items-center justify-center gap-2">
                      <GraduationCap className="w-4 h-4 text-emerald-600 dark:text-emerald-400 group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-emerald-700 dark:text-emerald-300 font-medium">Author Demo</span>
                      <ArrowRight className="w-3 h-3 text-emerald-500 group-hover:translate-x-1 transition-transform duration-300" />
                    </a>
                  </Button>

                  {/* Publisher Demo */}
                  <Button 
                    variant="outline" 
                    size="lg" 
                    asChild 
                    className="group relative overflow-hidden border-purple-200 dark:border-purple-800 hover:border-purple-400 dark:hover:border-purple-600 hover:bg-purple-50 dark:hover:bg-purple-950 transition-all duration-300"
                  >
                    <a href="/demo/publisher" className="flex items-center justify-center gap-2">
                      <Building2 className="w-4 h-4 text-purple-600 dark:text-purple-400 group-hover:scale-110 transition-transform duration-300" />
                      <span className="text-purple-700 dark:text-purple-300 font-medium">Publisher Demo</span>
                      <ArrowRight className="w-3 h-3 text-purple-500 group-hover:translate-x-1 transition-transform duration-300" />
                    </a>
                  </Button>
                </div>
                
                {/* Special Feature Callout */}
                <div className="flex items-center justify-center lg:justify-start">
                  <Button variant="ghost" size="sm" asChild className="group">
                    <a href="/demo/quote-book" className="flex items-center gap-2 text-amber-600 dark:text-amber-400 hover:text-amber-700 dark:hover:text-amber-300 transition-colors duration-300">
                      <Quote className="w-4 h-4 group-hover:scale-110 transition-transform duration-300" />
                      <span className="font-medium">NEW: Collaborative Quote Books</span>
                      <Sparkles className="w-3 h-3 animate-pulse" />
                    </a>
                  </Button>
                </div>
              </div>
              
              <div className="flex items-center space-x-6 text-sm text-gray-500">
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Free book verification</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>AI-powered assistance</span>
                </div>
                <div className="flex items-center space-x-2">
                  <CheckCircle className="w-4 h-4 text-green-500" />
                  <span>Direct author access</span>
                </div>
              </div>
            </div>
            
            <div className="relative">
              <div className="grid grid-cols-2 gap-4 transform rotate-3">
                <div className="space-y-4">
                  <Card className="bg-gradient-to-br from-blue-900 to-blue-700 text-white transform -rotate-2 hover:rotate-0 transition-transform">
                    <CardContent className="p-6">
                      <Badge variant="secondary" className="mb-2">Business Classic</Badge>
                      <h3 className="font-serif text-lg font-bold mb-1">The Intelligent Investor</h3>
                      <p className="text-sm opacity-80">Benjamin Graham</p>
                      <div className="mt-4 flex items-center text-xs">
                        <Users className="w-3 h-3 mr-1" />
                        <span>2.3k readers</span>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-gradient-to-br from-purple-600 to-pink-500 text-white transform rotate-1 hover:rotate-0 transition-transform">
                    <CardContent className="p-6">
                      <Badge variant="secondary" className="mb-2">Personal Growth</Badge>
                      <h3 className="font-serif text-lg font-bold mb-1">Atomic Habits</h3>
                      <p className="text-sm opacity-80">James Clear</p>
                      <div className="mt-4 flex items-center text-xs">
                        <Users className="w-3 h-3 mr-1" />
                        <span>5.7k readers</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="space-y-4 mt-8">
                  <Card className="bg-gradient-to-br from-green-600 to-teal-500 text-white transform rotate-2 hover:rotate-0 transition-transform">
                    <CardContent className="p-6">
                      <Badge variant="secondary" className="mb-2">Technology</Badge>
                      <h3 className="font-serif text-lg font-bold mb-1">The Lean Startup</h3>
                      <p className="text-sm opacity-80">Eric Ries</p>
                      <div className="mt-4 flex items-center text-xs">
                        <Users className="w-3 h-3 mr-1" />
                        <span>1.9k readers</span>
                      </div>
                    </CardContent>
                  </Card>
                  
                  <Card className="bg-gradient-to-br from-orange-500 to-red-500 text-white transform -rotate-1 hover:rotate-0 transition-transform">
                    <CardContent className="p-6">
                      <Badge variant="secondary" className="mb-2">Creativity</Badge>
                      <h3 className="font-serif text-lg font-bold mb-1">Big Magic</h3>
                      <p className="text-sm opacity-80">Elizabeth Gilbert</p>
                      <div className="mt-4 flex items-center text-xs">
                        <Users className="w-3 h-3 mr-1" />
                        <span>3.1k readers</span>
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>



      {/* How It Works */}
      <section id="how-it-works" className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-neutral-900 mb-4">How It Works</h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">Transform your reading experience in three simple steps</p>
          </div>
          
          <div className="grid md:grid-cols-3 gap-8">
            <div className="text-center group">
              <div className="bg-blue-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-primary group-hover:scale-110 transition-all">
                <BookOpen className="w-8 h-8 text-primary group-hover:text-white" />
              </div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-4">1. Verify Your Book</h3>
              <p className="text-gray-600 mb-6">Scan ISBN, upload receipt, or link your digital purchase. We support all major book formats and retailers globally.</p>
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>ISBN Barcode Scan</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Purchase Receipt Upload</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      <span>Digital Library Link</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="text-center group">
              <div className="bg-purple-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-secondary group-hover:scale-110 transition-all">
                <MessageCircle className="w-8 h-8 text-secondary group-hover:text-white" />
              </div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-4">2. Connect & Chat</h3>
              <p className="text-gray-600 mb-6">Get instant answers from AI trained on the author's knowledge, or message the author directly for personalized guidance.</p>
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-3">
                    <div className="bg-white rounded-lg p-3 shadow-sm border">
                      <div className="flex items-start space-x-2">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-white text-xs">AI</span>
                        </div>
                        <div className="flex-1">
                          <div className="text-xs text-gray-500 mb-1">AI Assistant</div>
                          <div className="text-sm">In Chapter 5, the author emphasizes diversification. Here's how to apply it...</div>
                        </div>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 text-center">+ Direct author messaging available</div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <div className="text-center group">
              <div className="bg-amber-100 w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 group-hover:bg-amber-500 group-hover:scale-110 transition-all">
                <GraduationCap className="w-8 h-8 text-amber-600 group-hover:text-white" />
              </div>
              <h3 className="text-xl font-semibold text-neutral-900 mb-4">3. Learn & Apply</h3>
              <p className="text-gray-600 mb-6">Join live sessions, participate in community discussions, and track your progress as you apply the book's concepts.</p>
              <Card>
                <CardContent className="p-4">
                  <div className="space-y-2 text-sm">
                    <div className="flex items-center justify-between">
                      <span>Reading Progress</span>
                      <span className="text-primary font-semibold">78%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div className="bg-primary h-2 rounded-full" style={{ width: "78%" }}></div>
                    </div>
                    <div className="flex items-center justify-between text-xs text-gray-500">
                      <span>Next: Live Q&A - Jan 15</span>
                      <span>12 concepts applied</span>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* For Authors */}
      <section id="for-authors" className="py-20 bg-gradient-to-br from-purple-50 to-blue-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-8">
              <div className="space-y-4">
                <h2 className="text-3xl md:text-4xl font-serif font-bold text-neutral-900">Amplify Your Impact as an Author</h2>
                <p className="text-xl text-gray-600">Turn your published books into thriving communities. Connect with readers worldwide and create sustainable revenue streams.</p>
              </div>
              
              <div className="space-y-6">
                <div className="flex items-start space-x-4">
                  <div className="bg-primary w-12 h-12 rounded-lg flex items-center justify-center">
                    <DollarSign className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">Monetize Your Expertise</h3>
                    <p className="text-gray-600">Earn 60% of all engagement revenue from your books. Get paid for messages, consultations, and premium content.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="bg-secondary w-12 h-12 rounded-lg flex items-center justify-center">
                    <Users className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">Scale Your Reach</h3>
                    <p className="text-gray-600">AI assistant handles routine questions while you focus on high-value interactions. Reach thousands without burnout.</p>
                  </div>
                </div>
                
                <div className="flex items-start space-x-4">
                  <div className="bg-amber-500 w-12 h-12 rounded-lg flex items-center justify-center">
                    <TrendingUp className="w-6 h-6 text-white" />
                  </div>
                  <div>
                    <h3 className="text-lg font-semibold text-neutral-900 mb-2">Track Your Impact</h3>
                    <p className="text-gray-600">See how readers apply your concepts with detailed analytics. Measure your real-world influence beyond book sales.</p>
                  </div>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-4">
                <Button asChild>
                  <a href="/demo/author">Try Author Dashboard</a>
                </Button>
                <Button variant="outline" asChild>
                  <a href="/demo/publisher">Publisher Demo</a>
                </Button>
              </div>
            </div>
            
            <div className="relative">
              <Card className="shadow-2xl">
                <CardContent className="p-6 space-y-6">
                  <div className="flex items-center justify-between">
                    <h3 className="text-lg font-semibold text-neutral-900">Author Dashboard</h3>
                    <div className="flex items-center space-x-2 text-green-600">
                      <TrendingUp className="w-4 h-4" />
                      <span className="text-sm font-semibold">+23% this month</span>
                    </div>
                  </div>
                  
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-blue-50 rounded-lg p-4">
                      <div className="text-primary text-2xl font-bold">$3,247</div>
                      <div className="text-sm text-gray-600">Monthly Revenue</div>
                    </div>
                    <div className="bg-purple-50 rounded-lg p-4">
                      <div className="text-secondary text-2xl font-bold">1,432</div>
                      <div className="text-sm text-gray-600">Active Readers</div>
                    </div>
                  </div>
                  
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600">Recent Messages</span>
                      <span className="text-primary">View All</span>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="bg-gray-50 rounded-lg p-3 flex items-start space-x-3">
                        <div className="w-8 h-8 bg-primary rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-semibold">JS</span>
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">John Smith</div>
                          <div className="text-xs text-gray-600">Question about Chapter 7's investment strategy...</div>
                          <div className="text-xs text-amber-600 font-semibold mt-1">$25 Premium Message</div>
                        </div>
                      </div>
                      
                      <div className="bg-gray-50 rounded-lg p-3 flex items-start space-x-3">
                        <div className="w-8 h-8 bg-secondary rounded-full flex items-center justify-center">
                          <span className="text-white text-xs font-semibold">MJ</span>
                        </div>
                        <div className="flex-1">
                          <div className="text-sm font-medium">Maria Johnson</div>
                          <div className="text-xs text-gray-600">Loved your live session on risk management...</div>
                          <div className="text-xs text-gray-500 mt-1">Free Community Post</div>
                        </div>
                      </div>
                    </div>
                  </div>
                  
                  <div className="border-t pt-4">
                    <div className="text-sm text-gray-600 mb-2">Upcoming Live Session</div>
                    <div className="bg-amber-50 rounded-lg p-3">
                      <div className="text-sm font-semibold text-neutral-900">Advanced Portfolio Strategies</div>
                      <div className="text-xs text-gray-600">January 20, 2024 • 3:00 PM EST</div>
                      <div className="text-xs text-amber-600 mt-1">47 registered attendees</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </section>

      {/* Now Featuring */}
      <section className="py-16 bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-800 dark:via-gray-900 dark:to-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <div className="flex justify-center mb-6">
              <Link href="/photo-books-demo">
                <Badge className="bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-3 text-lg font-medium animate-pulse hover:from-purple-600 hover:to-pink-600 transition-all cursor-pointer">
                  <Sparkles className="w-5 h-5 mr-3" />
                  Now Featuring: Photo Books
                  <Camera className="w-5 h-5 ml-3" />
                </Badge>
              </Link>
            </div>
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-neutral-900 dark:text-gray-100 mb-4">
              Create Multimedia Story Experiences
            </h2>
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
              Combine photos, text, and interactive elements to create immersive story books that engage readers like never before.
            </p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="bg-purple-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Camera className="w-6 h-6 text-purple-600" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">Visual Storytelling</h3>
                <p className="text-gray-600">Blend high-quality images with compelling narratives to create stories that captivate and inspire.</p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="bg-blue-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <Users className="w-6 h-6 text-blue-600" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">Collaborative Creation</h3>
                <p className="text-gray-600">Work together with other creators to build shared photo story collections and group narratives.</p>
              </CardContent>
            </Card>
            
            <Card className="hover:shadow-lg transition-shadow">
              <CardContent className="p-6">
                <div className="bg-green-100 w-12 h-12 rounded-lg flex items-center justify-center mb-4">
                  <BookOpen className="w-6 h-6 text-green-600" />
                </div>
                <h3 className="text-lg font-semibold text-neutral-900 mb-2">Interactive Elements</h3>
                <p className="text-gray-600">Add clickable hotspots, embedded videos, and interactive components to enhance reader engagement.</p>
              </CardContent>
            </Card>
          </div>
          
          <div className="text-center mt-12">
            <Button size="lg" asChild>
              <Link href="/photo-story-creation">
                <Camera className="w-5 h-5 mr-2" />
                Start Creating Photo Stories
              </Link>
            </Button>
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-serif font-bold text-neutral-900 mb-4">Choose Your Learning Level</h2>
            <p className="text-xl text-gray-600">Start free and upgrade as you dive deeper into your favorite books</p>
          </div>
          
          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {/* Free Tier */}
            <Card className="border-2 border-gray-200 relative">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-neutral-900 mb-2">Book Verified</h3>
                  <div className="text-3xl font-bold text-neutral-900 mb-1">Free</div>
                  <div className="text-gray-600">Forever</div>
                </div>
                
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">5 AI questions/month</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Community forum access</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Basic progress tracking</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Recorded broadcast library</span>
                  </li>
                </ul>
                
                <Button variant="outline" className="w-full" onClick={handleLogin}>
                  Start Free
                </Button>
              </CardContent>
            </Card>
            
            {/* Premium Tier */}
            <Card className="border-2 border-primary relative">
              <div className="absolute -top-3 left-1/2 transform -translate-x-1/2">
                <Badge className="bg-primary text-white">Most Popular</Badge>
              </div>
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-neutral-900 mb-2">Author Connected</h3>
                  <div className="text-3xl font-bold text-neutral-900 mb-1">$19.99</div>
                  <div className="text-gray-600">per month</div>
                </div>
                
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Unlimited AI questions</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">3 author messages/month</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Live broadcast priority</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Advanced analytics</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Template library access</span>
                  </li>
                </ul>
                
                <Button className="w-full" onClick={handleLogin}>
                  Get Started
                </Button>
              </CardContent>
            </Card>
            
            {/* VIP Tier */}
            <Card className="border-2 border-secondary relative">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-neutral-900 mb-2">Inner Circle</h3>
                  <div className="text-3xl font-bold text-neutral-900 mb-1">$99.99</div>
                  <div className="text-gray-600">per month</div>
                </div>
                
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Video calls with authors</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Private community access</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">First access to new content</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Personal learning plans</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">1-on-1 guidance sessions</span>
                  </li>
                </ul>
                
                <Button variant="secondary" className="w-full" onClick={handleLogin}>
                  Join Inner Circle
                </Button>
              </CardContent>
            </Card>
            
            {/* Enterprise Tier */}
            <Card className="border-2 border-amber-500 relative">
              <CardContent className="p-6">
                <div className="text-center mb-6">
                  <h3 className="text-xl font-semibold text-neutral-900 mb-2">Enterprise</h3>
                  <div className="text-3xl font-bold text-neutral-900 mb-1">Custom</div>
                  <div className="text-gray-600">pricing</div>
                </div>
                
                <ul className="space-y-3 mb-8">
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Bulk team licenses</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Custom author sessions</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">White-label options</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Advanced reporting</span>
                  </li>
                  <li className="flex items-center space-x-3">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Priority support</span>
                  </li>
                </ul>
                
                <Button variant="outline" className="w-full border-amber-500 text-amber-600 hover:bg-amber-50" onClick={handleLogin}>
                  Contact Sales
                </Button>
              </CardContent>
            </Card>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-20 bg-gradient-to-r from-primary to-secondary">
        <div className="max-w-4xl mx-auto text-center px-4 sm:px-6 lg:px-8">
          <h2 className="text-3xl md:text-4xl font-serif font-bold text-white mb-4">
            Ready to Transform Your Reading?
          </h2>
          <p className="text-xl text-blue-100 mb-8">
            Join thousands of readers and hundreds of authors who are already experiencing books in a whole new way.
          </p>
          
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Button size="lg" variant="secondary" onClick={handleLogin}>
              Start Reading Smarter
            </Button>
            <Button size="lg" variant="outline" className="border-white text-white hover:bg-white hover:text-primary" onClick={handleLogin}>
              Claim Your Books
            </Button>
          </div>
          
          <div className="mt-8 flex items-center justify-center space-x-8 text-blue-100 text-sm">
            <div className="flex items-center space-x-2">
              <CheckCircle className="w-4 h-4" />
              <span>Secure Book Verification</span>
            </div>
            <div className="flex items-center space-x-2">
              <MessageCircle className="w-4 h-4" />
              <span>24/7 AI Assistance</span>
            </div>
            <div className="flex items-center space-x-2">
              <Users className="w-4 h-4" />
              <span>Global Community</span>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-neutral-900 text-white py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid md:grid-cols-4 gap-8">
            <div className="space-y-4">
              <div className="flex items-center space-x-2">
                <BookOpen className="text-primary text-xl" />
                <span className="font-serif text-xl font-semibold">BookBridge</span>
              </div>
              <p className="text-gray-400 text-sm">
                Transforming static books into dynamic, interactive learning experiences that connect readers with authors worldwide.
              </p>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">
                <a href="/for-readers" className="hover:text-white">For Readers</a>
              </h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/for-readers#verify-books" className="hover:text-white">Verify Books</a></li>
                <li><a href="/for-readers#browse-authors" className="hover:text-white">Browse Authors</a></li>
                <li><a href="/for-readers#join-communities" className="hover:text-white">Join Communities</a></li>
                <li><a href="/for-readers#live-sessions" className="hover:text-white">Live Sessions</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">
                <a href="/for-authors" className="hover:text-white">For Authors</a>
              </h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/for-authors#claim-books" className="hover:text-white">Claim Your Books</a></li>
                <li><a href="/for-authors#author-dashboard" className="hover:text-white">Author Dashboard</a></li>
                <li><a href="/for-authors#revenue-analytics" className="hover:text-white">Revenue Analytics</a></li>
                <li><a href="/for-authors#success-stories" className="hover:text-white">Success Stories</a></li>
              </ul>
            </div>
            
            <div>
              <h3 className="font-semibold mb-4">Company</h3>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="/about" className="hover:text-white">About Us</a></li>
                <li><a href="/privacy" className="hover:text-white">Privacy Policy</a></li>
                <li><a href="/terms" className="hover:text-white">Terms of Service</a></li>
                <li><a href="/contact" className="hover:text-white">Contact Us</a></li>
              </ul>
            </div>
          </div>
          
          <div className="border-t border-gray-700 mt-12 pt-8 flex flex-col md:flex-row justify-between items-center">
            <p className="text-gray-400 text-sm">© 2024 BookBridge. All rights reserved.</p>
            <div className="flex items-center space-x-6 text-sm text-gray-400 mt-4 md:mt-0">
              <span>🌍 Available in 25+ languages</span>
              <span>📚 2000+ authors</span>
              <span>👥 500k+ readers</span>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
