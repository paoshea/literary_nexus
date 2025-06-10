import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Lightbulb, Target, Heart, Code } from "lucide-react";

export default function About() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 pt-14">
      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <BookOpen className="h-12 w-12 text-blue-600" />
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 dark:text-white">
              About BookBridge
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Transforming static books into dynamic, interactive learning experiences that connect readers with authors worldwide.
          </p>
        </div>

        {/* Mission Section */}
        <Card className="mb-16">
          <CardHeader>
            <CardTitle className="flex items-center space-x-3 text-2xl">
              <Target className="h-8 w-8 text-blue-600" />
              <span>Our Mission</span>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-lg text-gray-700 dark:text-gray-300 leading-relaxed">
              We believe books should be living, breathing experiences that evolve with their readers. Our platform bridges the gap between authors and readers, creating meaningful connections and transforming how knowledge is shared and consumed in the digital age.
            </p>
          </CardContent>
        </Card>

        {/* Leadership Team */}
        <div className="mb-16">
          <h2 className="text-3xl font-serif font-bold text-center mb-12 text-gray-900 dark:text-white">
            Leadership Team
          </h2>
          
          <div className="grid md:grid-cols-2 gap-8">
            {/* Phil O'Shea */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">PO</span>
                  </div>
                  <div>
                    <CardTitle className="text-xl">Phil O'Shea</CardTitle>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="default">Founder</Badge>
                      <Badge variant="secondary">CEO</Badge>
                      <Badge variant="outline">Software Visionary</Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Phil is the visionary founder and CEO of BookBridge, bringing decades of experience in software innovation and digital transformation. As an avid reader himself, Phil recognized the untapped potential in creating deeper connections between authors and their audiences.
                </p>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <Heart className="h-4 w-4" />
                  <span>Avid Reader & Book Enthusiast</span>
                </div>
              </CardContent>
            </Card>

            {/* Aidan O'Shea */}
            <Card className="hover:shadow-lg transition-shadow">
              <CardHeader>
                <div className="flex items-center space-x-4">
                  <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                    <span className="text-2xl font-bold text-white">AO</span>
                  </div>
                  <div>
                    <CardTitle className="text-xl">Aidan O'Shea</CardTitle>
                    <div className="flex flex-wrap gap-2 mt-2">
                      <Badge variant="default">CTO</Badge>
                      <Badge variant="secondary">Chief Business Strategist</Badge>
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Aidan serves as Chief Technology Officer and Chief Business Strategist, combining technical excellence with strategic business insight. His expertise in scalable architecture and market strategy drives BookBridge's technological innovation and business growth.
                </p>
                <div className="flex items-center space-x-2 text-sm text-gray-600 dark:text-gray-400">
                  <Code className="h-4 w-4" />
                  <span>Technology & Strategy Leader</span>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Company Values */}
        <div className="grid md:grid-cols-3 gap-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <BookOpen className="h-6 w-6 text-blue-600" />
                <span>Innovation</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300">
                We continuously push the boundaries of what's possible in digital publishing and reader engagement.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Users className="h-6 w-6 text-green-600" />
                <span>Connection</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300">
                Building meaningful relationships between authors and readers is at the heart of everything we do.
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Lightbulb className="h-6 w-6 text-yellow-600" />
                <span>Knowledge</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300">
                We believe knowledge should be accessible, interactive, and transformative for everyone.
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Platform Statistics */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Platform Impact</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-3xl font-bold text-blue-600 mb-2">2,000+</div>
                <div className="text-gray-600 dark:text-gray-400">Authors</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-green-600 mb-2">500k+</div>
                <div className="text-gray-600 dark:text-gray-400">Readers</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-purple-600 mb-2">50k+</div>
                <div className="text-gray-600 dark:text-gray-400">Books</div>
              </div>
              <div>
                <div className="text-3xl font-bold text-orange-600 mb-2">25+</div>
                <div className="text-gray-600 dark:text-gray-400">Languages</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}