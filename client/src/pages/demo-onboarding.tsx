import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Building2, ArrowRight, CheckCircle } from "lucide-react";

// Simplified demo component that works without authentication
export default function DemoOnboarding() {
  const [demoStep, setDemoStep] = useState<'onboarding' | 'reader' | 'author' | 'publisher'>('onboarding');
  const [selectedRole, setSelectedRole] = useState<string>('');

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
      <div className="min-h-screen bg-gradient-to-br from-blue-50 to-purple-50 p-4">
        <div className="fixed top-4 right-4 z-50">
          <Badge variant="outline" className="bg-blue-600 text-white border-blue-600">
            🎭 Demo Mode: Onboarding Flow
          </Badge>
        </div>
        
        <div className="max-w-6xl mx-auto py-16">
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Welcome to Bridging Books to Living Knowledge
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Choose your role to get started with your personalized experience
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 mb-12">
            {/* Reader Card */}
            <Card className="relative cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-blue-500">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-blue-100 rounded-full w-16 h-16 flex items-center justify-center">
                  <BookOpen className="w-8 h-8 text-blue-600" />
                </div>
                <CardTitle className="text-2xl">Reader</CardTitle>
                <CardDescription>
                  For book lovers who want AI assistance and direct author access
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">AI-powered reading assistance</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Direct communication with authors</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Community discussions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Reading progress tracking</span>
                  </div>
                </div>
                <div className="text-center mb-4">
                  <span className="text-2xl font-bold text-green-600">Free</span>
                  <span className="text-gray-500"> - $9/month premium</span>
                </div>
                <Button 
                  onClick={() => handleRoleSelect('reader')}
                  className="w-full bg-blue-600 hover:bg-blue-700"
                >
                  Demo Reader Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Author Card */}
            <Card className="relative cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-green-500">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-green-100 rounded-full w-16 h-16 flex items-center justify-center">
                  <Users className="w-8 h-8 text-green-600" />
                </div>
                <CardTitle className="text-2xl">Author</CardTitle>
                <CardDescription>
                  For writers creating interactive books with reader engagement
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Interactive book creation</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Reader engagement tools</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Live sessions with readers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Analytics and insights</span>
                  </div>
                </div>
                <div className="text-center mb-4">
                  <span className="text-2xl font-bold text-green-600">$19-$49</span>
                  <span className="text-gray-500">/month</span>
                </div>
                <Button 
                  onClick={() => handleRoleSelect('author')}
                  className="w-full bg-green-600 hover:bg-green-700"
                >
                  Demo Author Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>

            {/* Publisher Card */}
            <Card className="relative cursor-pointer hover:shadow-lg transition-shadow border-2 hover:border-purple-500">
              <CardHeader className="text-center">
                <div className="mx-auto mb-4 p-3 bg-purple-100 rounded-full w-16 h-16 flex items-center justify-center">
                  <Building2 className="w-8 h-8 text-purple-600" />
                </div>
                <CardTitle className="text-2xl">Publisher</CardTitle>
                <CardDescription>
                  For organizations managing multiple authors and books
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 mb-6">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Multi-author management</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Organization-wide analytics</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">White-label solutions</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-green-500" />
                    <span className="text-sm">Revenue sharing controls</span>
                  </div>
                </div>
                <div className="text-center mb-4">
                  <span className="text-2xl font-bold text-green-600">$99-$999</span>
                  <span className="text-gray-500">/month</span>
                </div>
                <Button 
                  onClick={() => handleRoleSelect('publisher')}
                  className="w-full bg-purple-600 hover:bg-purple-700"
                >
                  Demo Publisher Dashboard <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </CardContent>
            </Card>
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
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>My Library</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Your personal book collection with AI-powered reading assistance</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Reading Progress</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Track your progress and get insights from your reading journey</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Author Connections</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Direct messaging and live sessions with your favorite authors</p>
                </CardContent>
              </Card>
            </div>
          )}
          
          {demoStep === 'author' && (
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>My Books</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Create and manage your interactive books with chapter-by-chapter editing</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Reader Engagement</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Connect with readers through discussions, Q&A sessions, and feedback</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Track reader engagement, popular chapters, and revenue insights</p>
                </CardContent>
              </Card>
            </div>
          )}
          
          {demoStep === 'publisher' && (
            <div className="grid md:grid-cols-3 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle>Author Management</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Manage multiple authors, invite new writers, and oversee book creation</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Organization Analytics</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Comprehensive insights across all authors and books in your organization</p>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle>Revenue & Billing</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600">Track subscription revenue, manage billing, and configure revenue sharing</p>
                </CardContent>
              </Card>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}