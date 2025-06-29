import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Building2, ArrowRight, CheckCircle, Home, Quote, Sparkles, MessageCircle } from "lucide-react";

// Simplified demo component that works without authentication
export default function DemoOnboarding() {
  const [location] = useLocation();
  const [demoStep, setDemoStep] = useState<'onboarding' | 'reader' | 'author' | 'publisher'>('onboarding');
  const [selectedRole, setSelectedRole] = useState<string>('');

  useEffect(() => {
    // Check if there's a role in the URL path
    const roleFromUrl = location.split('/').pop();
    if (roleFromUrl && ['reader', 'author', 'publisher'].includes(roleFromUrl)) {
      setSelectedRole(roleFromUrl);
      setDemoStep(roleFromUrl as any);
    }
  }, [location]);

  const handleRoleSelect = (role: string) => {
    setSelectedRole(role);
    setDemoStep(role as any);
  };

  const resetDemo = () => {
    setDemoStep('onboarding');
    setSelectedRole('');
  };

  if (demoStep === 'onboarding') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 p-4 relative">
        {/* Glassmorphic Background Layer */}
        <div className="fixed inset-0 bg-gradient-to-br from-blue-800/30 to-indigo-800/30 backdrop-blur-sm pointer-events-none" />
        
        <div className="fixed top-4 right-4 z-50 flex gap-2">
          <Badge variant="outline" className="glass-card bg-blue-600/90 text-white border-blue-400/50 backdrop-blur-md shadow-lg">
            🎭 Demo Mode: Onboarding Flow
          </Badge>
          <Button 
            onClick={() => window.location.href = '/'}
            variant="outline"
            size="sm"
            className="glass-button flex items-center gap-1 bg-white/20 backdrop-blur-md border-white/30 hover:bg-white/30"
          >
            <Home className="w-3 h-3" />
            Home
          </Button>
        </div>
        
        <div className="max-w-6xl mx-auto py-16 relative z-10">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-white mb-4">
              Welcome to BookBridge
            </h1>
            <p className="text-xl text-blue-200 mb-8">
              Choose your role to get started with your personalized experience
            </p>
          </div>

          {/* Featured New Feature */}
          <div className="bg-white/10 backdrop-blur-sm border border-white/20 rounded-2xl p-8 shadow-lg relative overflow-hidden mb-12">
            <div className="absolute top-4 right-4">
              <div className="bg-gradient-to-r from-blue-400 to-indigo-500 text-white text-xs font-bold px-3 py-1 rounded-full shadow-lg animate-pulse">
                ✨ NEW FEATURE LAUNCH
              </div>
            </div>
            
            <div className="text-center">
              <div className="inline-flex items-center gap-2 bg-blue-500/20 text-blue-200 border border-blue-400/30 px-4 py-2 rounded-full text-sm font-semibold mb-4">
                <Quote className="w-4 h-4" />
                Collaborative Quote Collections
              </div>
              
              <h2 className="text-3xl font-bold text-white mb-4">
                Transform Quote Collection & Sharing
              </h2>
              
              <p className="text-lg text-blue-200 mb-6 max-w-2xl mx-auto">
                Build collaborative books with friends, family, or colleagues - perfect for inspiration, learning, or team building.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center items-center mb-6">
                <Button 
                  size="lg" 
                  className="bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
                  onClick={() => window.location.href = '/demo/quote-book'}
                >
                  Try Quote Book Demo
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
                
                <p className="text-sm text-blue-300">
                  No signup required to explore
                </p>
              </div>
              
              <div className="flex flex-wrap justify-center gap-6 text-sm text-blue-200">
                <div className="flex items-center gap-2">
                  <Users className="w-4 h-4 text-blue-300" />
                  <span>Multi-user collaboration</span>
                </div>
                <div className="flex items-center gap-2">
                  <MessageCircle className="w-4 h-4 text-blue-300" />
                  <span>Comment & discuss quotes</span>
                </div>
                <div className="flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-blue-300" />
                  <span>AI-powered insights</span>
                </div>
              </div>
            </div>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Reader Card */}
            <Card className="bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/15 transition-all duration-200 cursor-pointer">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full w-16 h-16 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-blue-200" />
                </div>
                <CardTitle className="text-2xl text-white">Reader</CardTitle>
                <CardDescription className="text-blue-200">
                  For book lovers who want AI assistance and direct author access
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">AI-powered reading assistance</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Direct communication with authors</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Community discussions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Reading progress tracking</span>
                  </div>
                </div>
                <div className="text-center mb-4">
                  <span className="text-lg font-semibold text-blue-200">Experience the Reader Dashboard</span>
                </div>
                <Button 
                  onClick={() => handleRoleSelect('reader')}
                  className="w-full bg-blue-500/20 text-blue-200 border border-blue-400/30 hover:bg-blue-500/30 hover:text-blue-100"
                >
                  Demo Reader Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Author Card */}
            <Card className="bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/15 transition-all duration-200 cursor-pointer">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full w-16 h-16 flex items-center justify-center">
                  <Users className="w-8 h-8 text-blue-200" />
                </div>
                <CardTitle className="text-2xl text-white">Author</CardTitle>
                <CardDescription className="text-blue-200">
                  For writers creating interactive books with reader engagement
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Interactive book creation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Reader engagement tools</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Live sessions with readers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Analytics and insights</span>
                  </div>
                </div>
                <div className="text-center mb-4">
                  <span className="text-lg font-semibold text-blue-200">Explore Author Tools</span>
                </div>
                <Button 
                  onClick={() => handleRoleSelect('author')}
                  className="w-full bg-blue-500/20 text-blue-200 border border-blue-400/30 hover:bg-blue-500/30 hover:text-blue-100"
                >
                  Demo Author Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Publisher Card */}
            <Card className="bg-white/10 backdrop-blur-sm border border-white/20 hover:bg-white/15 transition-all duration-200 cursor-pointer">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-white/10 backdrop-blur-sm border border-white/20 rounded-full w-16 h-16 flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-blue-200" />
                </div>
                <CardTitle className="text-2xl text-white">Publisher</CardTitle>
                <CardDescription className="text-blue-200">
                  For organizations managing multiple authors and books
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Multi-author management</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Organization-wide analytics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">White-label solutions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-blue-300" />
                    <span className="text-sm text-blue-200">Revenue sharing controls</span>
                  </div>
                </div>
                <div className="text-center mb-4">
                  <span className="text-lg font-semibold text-blue-200">Discover Publisher Features</span>
                </div>
                <Button 
                  onClick={() => handleRoleSelect('publisher')}
                  className="w-full bg-blue-500/20 text-blue-200 border border-blue-400/30 hover:bg-blue-500/30 hover:text-blue-100"
                >
                  Demo Publisher Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
          </div>
          
          {/* Additional Demo Options */}
          <div className="mt-16 text-center">
            <div className="bg-white/5 backdrop-blur-sm border border-white/10 rounded-2xl p-8">
              <h3 className="text-2xl font-bold text-white mb-4">
                Want to explore more features?
              </h3>
              <p className="text-blue-200 mb-6">
                Access our comprehensive demo system with 9+ interactive features showcasing the full platform capabilities
              </p>
              <Button 
                onClick={() => window.location.href = '/demo-system'}
                className="bg-gradient-to-r from-indigo-500 to-purple-600 hover:from-indigo-600 hover:to-purple-700 text-white font-semibold px-8 py-3 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Sparkles className="w-5 h-5 mr-2" />
                Explore Full Demo System
                <ArrowRight className="w-5 h-5 ml-2" />
              </Button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // Simplified dashboard demos
  return (
    <div className="min-h-screen bg-gray-50">
      <div className="fixed top-4 right-4 z-50 flex gap-2">
        <Badge className="bg-green-600 text-white">
          🎭 Demo Mode: {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Dashboard
        </Badge>
        <Button 
          onClick={() => window.location.href = '/'}
          variant="outline"
          size="sm"
          className="flex items-center gap-1"
        >
          <Home className="w-3 h-3" />
          Home
        </Button>
        <Button 
          onClick={resetDemo}
          variant="outline"
          size="sm"
        >
          ← Back to Onboarding
        </Button>
      </div>
      
      <div className="p-8 pt-20">
        <div className="max-w-6xl mx-auto">
          <h1 className="text-3xl font-bold mb-8">
            {selectedRole.charAt(0).toUpperCase() + selectedRole.slice(1)} Dashboard
          </h1>
          
          {demoStep === 'reader' && (
            <div className="space-y-6">
              {/* Stats Overview */}
              <div className="grid md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-blue-600">12</div>
                    <div className="text-sm text-gray-600">Books in Library</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-green-600">8</div>
                    <div className="text-sm text-gray-600">Books Completed</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-purple-600">156</div>
                    <div className="text-sm text-gray-600">Hours Read</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-orange-600">5</div>
                    <div className="text-sm text-gray-600">Authors Connected</div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Currently Reading */}
                <Card>
                  <CardHeader>
                    <CardTitle>Currently Reading</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="w-12 h-16 bg-blue-100 rounded flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-blue-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">The Science of Learning</h4>
                        <p className="text-sm text-gray-600">by Dr. Sarah Chen</p>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div className="bg-blue-600 h-2 rounded-full" style={{ width: '68%' }}></div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Chapter 8 of 12 (68%)</div>
                      </div>
                    </div>
                    <div className="flex items-center gap-3 p-3 border rounded-lg">
                      <div className="w-12 h-16 bg-green-100 rounded flex items-center justify-center">
                        <BookOpen className="w-6 h-6 text-green-600" />
                      </div>
                      <div className="flex-1">
                        <h4 className="font-semibold">Digital Transformation</h4>
                        <p className="text-sm text-gray-600">by Mike Johnson</p>
                        <div className="w-full bg-gray-200 rounded-full h-2 mt-2">
                          <div className="bg-green-600 h-2 rounded-full" style={{ width: '23%' }}></div>
                        </div>
                        <div className="text-xs text-gray-500 mt-1">Chapter 3 of 15 (23%)</div>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* AI Chat Assistant */}
                <Card>
                  <CardHeader>
                    <CardTitle>AI Reading Assistant</CardTitle>
                    <CardDescription>Get instant help with concepts and questions</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="bg-gray-50 rounded-lg p-4 mb-4 max-h-48 overflow-y-auto">
                      <div className="space-y-3">
                        <div className="bg-white rounded-lg p-3 shadow-sm">
                          <p className="text-sm"><strong>You:</strong> Can you explain the concept of neuroplasticity from Chapter 7?</p>
                        </div>
                        <div className="bg-blue-50 rounded-lg p-3">
                          <p className="text-sm"><strong>AI:</strong> Neuroplasticity refers to the brain's ability to reorganize and form new neural connections. In Chapter 7, Dr. Chen explains how this enables learning at any age...</p>
                        </div>
                      </div>
                    </div>
                    <Button className="w-full" variant="outline">
                      Ask a Question
                    </Button>
                  </CardContent>
                </Card>
              </div>

              {/* Author Messages */}
              <Card>
                <CardHeader>
                  <CardTitle>Recent Author Messages</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-start gap-3 p-3 border-l-4 border-blue-500 bg-blue-50 rounded-r-lg">
                      <div className="w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        SC
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-sm">Dr. Sarah Chen</div>
                        <p className="text-sm text-gray-700">Thanks for your thoughtful question about memory consolidation! I've scheduled a live Q&A session this Friday at 3 PM to dive deeper into this topic.</p>
                        <div className="text-xs text-gray-500 mt-1">2 hours ago</div>
                      </div>
                    </div>
                    <div className="flex items-start gap-3 p-3 border-l-4 border-green-500 bg-green-50 rounded-r-lg">
                      <div className="w-8 h-8 bg-green-600 rounded-full flex items-center justify-center text-white text-sm font-semibold">
                        MJ
                      </div>
                      <div className="flex-1">
                        <div className="font-semibold text-sm">Mike Johnson</div>
                        <p className="text-sm text-gray-700">I noticed you're making great progress! The case study in Chapter 5 builds on what you're learning now.</p>
                        <div className="text-xs text-gray-500 mt-1">1 day ago</div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Demo System Integration */}
              <Card className="bg-gradient-to-r from-blue-50 to-indigo-50 border-2 border-blue-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-blue-900 mb-2">Explore More Features</h3>
                      <p className="text-blue-700">Access our comprehensive demo system with 9+ interactive features including analytics, AI tools, and collaboration features.</p>
                    </div>
                    <Button 
                      onClick={() => window.location.href = '/demo-system'}
                      className="bg-blue-600 hover:bg-blue-700 text-white"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Full Demo System
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          {demoStep === 'author' && (
            <div className="space-y-6">
              {/* Stats Overview */}
              <div className="grid md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-blue-600">3</div>
                    <div className="text-sm text-gray-600">Published Books</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-green-600">847</div>
                    <div className="text-sm text-gray-600">Active Readers</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-purple-600">$2,340</div>
                    <div className="text-sm text-gray-600">Monthly Revenue</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-orange-600">94%</div>
                    <div className="text-sm text-gray-600">Reader Satisfaction</div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Book Management */}
                <Card>
                  <CardHeader>
                    <CardTitle>My Books</CardTitle>
                    <Button size="sm" className="ml-auto">Create New Book</Button>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">The Science of Learning</h4>
                        <Badge className="bg-green-100 text-green-800">Published</Badge>
                      </div>
                      <div className="text-sm text-gray-600 mb-2">12 chapters • 89,450 words</div>
                      <div className="flex gap-2 text-sm">
                        <span className="text-blue-600">456 readers</span>
                        <span className="text-gray-400">•</span>
                        <span className="text-green-600">4.8⭐ rating</span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button size="sm" variant="outline">Edit</Button>
                        <Button size="sm" variant="outline">Analytics</Button>
                      </div>
                    </div>
                    
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">Digital Transformation Guide</h4>
                        <Badge className="bg-yellow-100 text-yellow-800">Draft</Badge>
                      </div>
                      <div className="text-sm text-gray-600 mb-2">8 of 15 chapters • 34,200 words</div>
                      <div className="w-full bg-gray-200 rounded-full h-2 mb-3">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '53%' }}></div>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">Continue Writing</Button>
                        <Button size="sm" variant="outline">Preview</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Reader Messages */}
                <Card>
                  <CardHeader>
                    <CardTitle>Recent Reader Questions</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="border-l-4 border-blue-500 bg-blue-50 rounded-r-lg p-3">
                      <div className="font-semibold text-sm">Emily R.</div>
                      <p className="text-sm text-gray-700 mb-2">"Could you clarify the difference between declarative and procedural memory mentioned in Chapter 6?"</p>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">Reply</Button>
                        <Button size="sm" variant="outline">Schedule Call</Button>
                      </div>
                    </div>
                    
                    <div className="border-l-4 border-green-500 bg-green-50 rounded-r-lg p-3">
                      <div className="font-semibold text-sm">Marcus T.</div>
                      <p className="text-sm text-gray-700 mb-2">"The practical exercises in Chapter 4 are amazing! Any plans for a follow-up book?"</p>
                      <div className="flex gap-2">
                        <Button size="sm" variant="outline">Reply</Button>
                        <Button size="sm" variant="outline">Add to FAQ</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Live Sessions */}
              <Card>
                <CardHeader>
                  <CardTitle>Upcoming Live Sessions</CardTitle>
                  <Button size="sm" className="ml-auto">Schedule New Session</Button>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-2 gap-4">
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">Memory & Learning Q&A</h4>
                        <Badge>Friday 3 PM</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">Deep dive into neuroplasticity concepts from Chapter 7</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">23 attendees registered</span>
                        <Button size="sm">Manage</Button>
                      </div>
                    </div>
                    
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">Book Writing Workshop</h4>
                        <Badge variant="outline">Next Tuesday 2 PM</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">Share insights on the writing process for aspiring authors</p>
                      <div className="flex justify-between items-center">
                        <span className="text-sm text-gray-500">45 attendees registered</span>
                        <Button size="sm">Manage</Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              {/* Demo System Integration */}
              <Card className="bg-gradient-to-r from-green-50 to-blue-50 border-2 border-green-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-green-900 mb-2">Explore More Features</h3>
                      <p className="text-green-700">Access our comprehensive demo system with 9+ interactive features including analytics, AI tools, and collaboration features.</p>
                    </div>
                    <Button 
                      onClick={() => window.location.href = '/demo-system'}
                      className="bg-green-600 hover:bg-green-700 text-white"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Full Demo System
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
          
          {demoStep === 'publisher' && (
            <div className="space-y-6">
              {/* Stats Overview */}
              <div className="grid md:grid-cols-4 gap-4">
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-blue-600">15</div>
                    <div className="text-sm text-gray-600">Active Authors</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-green-600">43</div>
                    <div className="text-sm text-gray-600">Published Books</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-purple-600">$28,450</div>
                    <div className="text-sm text-gray-600">Monthly Revenue</div>
                  </CardContent>
                </Card>
                <Card>
                  <CardContent className="p-4">
                    <div className="text-2xl font-bold text-orange-600">12,847</div>
                    <div className="text-sm text-gray-600">Total Readers</div>
                  </CardContent>
                </Card>
              </div>

              <div className="grid md:grid-cols-2 gap-6">
                {/* Author Management */}
                <Card>
                  <CardHeader>
                    <CardTitle>Author Management</CardTitle>
                    <Button size="sm" className="ml-auto">Invite Author</Button>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center text-white font-semibold">
                          SC
                        </div>
                        <div>
                          <div className="font-semibold">Dr. Sarah Chen</div>
                          <div className="text-sm text-gray-600">3 books • 847 readers</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Badge className="bg-green-100 text-green-800">Top Performer</Badge>
                        <Button size="sm" variant="outline">Manage</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-green-600 rounded-full flex items-center justify-center text-white font-semibold">
                          MJ
                        </div>
                        <div>
                          <div className="font-semibold">Mike Johnson</div>
                          <div className="text-sm text-gray-600">2 books • 456 readers</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Badge className="bg-blue-100 text-blue-800">Active</Badge>
                        <Button size="sm" variant="outline">Manage</Button>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between p-3 border rounded-lg">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 bg-purple-600 rounded-full flex items-center justify-center text-white font-semibold">
                          AR
                        </div>
                        <div>
                          <div className="font-semibold">Anna Rodriguez</div>
                          <div className="text-sm text-gray-600">1 book • 234 readers</div>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Badge className="bg-yellow-100 text-yellow-800">Writing</Badge>
                        <Button size="sm" variant="outline">Manage</Button>
                      </div>
                    </div>
                  </CardContent>
                </Card>

                {/* Revenue Analytics */}
                <Card>
                  <CardHeader>
                    <CardTitle>Revenue Analytics</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="text-center p-3 bg-green-50 rounded-lg">
                        <div className="text-2xl font-bold text-green-600">$28,450</div>
                        <div className="text-sm text-gray-600">This Month</div>
                        <div className="text-xs text-green-600">+12% from last month</div>
                      </div>
                      <div className="text-center p-3 bg-blue-50 rounded-lg">
                        <div className="text-2xl font-bold text-blue-600">$315,640</div>
                        <div className="text-sm text-gray-600">This Year</div>
                        <div className="text-xs text-blue-600">+28% from last year</div>
                      </div>
                    </div>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Dr. Sarah Chen</span>
                        <span className="text-sm font-semibold">$12,340</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-blue-600 h-2 rounded-full" style={{ width: '43%' }}></div>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-sm">Mike Johnson</span>
                        <span className="text-sm font-semibold">$8,950</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-green-600 h-2 rounded-full" style={{ width: '31%' }}></div>
                      </div>
                      
                      <div className="flex justify-between">
                        <span className="text-sm">Anna Rodriguez</span>
                        <span className="text-sm font-semibold">$4,560</span>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <div className="bg-purple-600 h-2 rounded-full" style={{ width: '16%' }}></div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>

              {/* Book Portfolio */}
              <Card>
                <CardHeader>
                  <CardTitle>Book Portfolio</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid md:grid-cols-3 gap-4">
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">The Science of Learning</h4>
                        <Badge className="bg-green-100 text-green-800">Bestseller</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">by Dr. Sarah Chen</p>
                      <div className="flex gap-4 text-sm">
                        <span className="text-blue-600">456 readers</span>
                        <span className="text-green-600">$8,340 revenue</span>
                      </div>
                    </div>
                    
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">Digital Transformation</h4>
                        <Badge className="bg-blue-100 text-blue-800">Popular</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">by Mike Johnson</p>
                      <div className="flex gap-4 text-sm">
                        <span className="text-blue-600">234 readers</span>
                        <span className="text-green-600">$4,950 revenue</span>
                      </div>
                    </div>
                    
                    <div className="border rounded-lg p-4">
                      <div className="flex justify-between items-start mb-2">
                        <h4 className="font-semibold">Creative Writing Workshop</h4>
                        <Badge className="bg-purple-100 text-purple-800">New</Badge>
                      </div>
                      <p className="text-sm text-gray-600 mb-2">by Anna Rodriguez</p>
                      <div className="flex gap-4 text-sm">
                        <span className="text-blue-600">123 readers</span>
                        <span className="text-green-600">$2,560 revenue</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Organization Settings */}
              <div className="grid md:grid-cols-2 gap-6">
                <Card>
                  <CardHeader>
                    <CardTitle>Organization Settings</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold">Revenue Sharing</div>
                        <div className="text-sm text-gray-600">Authors keep 70% of revenue</div>
                      </div>
                      <Button size="sm" variant="outline">Configure</Button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold">Subscription Plan</div>
                        <div className="text-sm text-gray-600">Enterprise - $499/month</div>
                      </div>
                      <Button size="sm" variant="outline">Upgrade</Button>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <div className="font-semibold">Custom Branding</div>
                        <div className="text-sm text-gray-600">White-label enabled</div>
                      </div>
                      <Button size="sm" variant="outline">Customize</Button>
                    </div>
                  </CardContent>
                </Card>

                <Card>
                  <CardHeader>
                    <CardTitle>Recent Activity</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="text-sm">
                      <span className="font-semibold">Dr. Sarah Chen</span> published Chapter 9 of "Advanced Learning Techniques"
                      <div className="text-xs text-gray-500">2 hours ago</div>
                    </div>
                    
                    <div className="text-sm">
                      <span className="font-semibold">Mike Johnson</span> started a live session with 45 attendees
                      <div className="text-xs text-gray-500">4 hours ago</div>
                    </div>
                    
                    <div className="text-sm">
                      <span className="font-semibold">Anna Rodriguez</span> invited 3 new beta readers
                      <div className="text-xs text-gray-500">1 day ago</div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              {/* Demo System Integration */}
              <Card className="bg-gradient-to-r from-purple-50 to-indigo-50 border-2 border-purple-200">
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 className="text-lg font-semibold text-purple-900 mb-2">Explore More Features</h3>
                      <p className="text-purple-700">Access our comprehensive demo system with 9+ interactive features including analytics, AI tools, and collaboration features.</p>
                    </div>
                    <Button 
                      onClick={() => window.location.href = '/demo-system'}
                      className="bg-purple-600 hover:bg-purple-700 text-white"
                    >
                      <Sparkles className="w-4 h-4 mr-2" />
                      Full Demo System
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}