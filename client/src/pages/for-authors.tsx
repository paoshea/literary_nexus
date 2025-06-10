import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PenTool, BarChart3, Users, Upload, DollarSign, BookOpen, MessageSquare, Calendar } from "lucide-react";
import { Link } from "wouter";

export default function ForAuthors() {
  return (
    <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100 dark:from-gray-900 dark:to-gray-800 pt-14">
      <div className="max-w-6xl mx-auto px-4 py-16">
        {/* Hero Section */}
        <div className="text-center mb-16">
          <div className="flex items-center justify-center space-x-3 mb-6">
            <PenTool className="h-12 w-12 text-green-600" />
            <h1 className="text-4xl md:text-5xl font-serif font-bold text-gray-900 dark:text-white">
              For Authors
            </h1>
          </div>
          <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
            Transform your writing career with tools that help you connect directly with readers, track your success, and grow your audience.
          </p>
        </div>

        {/* Key Features */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <BookOpen className="h-8 w-8 text-blue-600" />
                <span>Claim Your Books</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Verify your authorship and claim ownership of your published works. Our blockchain-powered system ensures your intellectual property is protected and authenticated.
              </p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Blockchain-based ownership verification</li>
                <li>• Copyright protection and tracking</li>
                <li>• ISBN registration and management</li>
                <li>• Publication history documentation</li>
              </ul>
              <Link href="/verify-book">
                <Button className="mt-4 w-full">Claim Your Books</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Upload className="h-8 w-8 text-purple-600" />
                <span>Author Dashboard</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Manage your entire writing portfolio from one centralized dashboard. Upload chapters, organize books, track reader engagement, and publish content seamlessly.
              </p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Multi-format chapter uploads (DOCX, MD, TXT)</li>
                <li>• Book compilation and publishing tools</li>
                <li>• Reader engagement metrics</li>
                <li>• Content organization and management</li>
              </ul>
              <Link href="/author-dashboard">
                <Button className="mt-4 w-full">Access Dashboard</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <BarChart3 className="h-8 w-8 text-orange-600" />
                <span>Revenue Analytics</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Track your earnings, monitor sales performance, and analyze reader behavior. Get detailed insights into which books perform best and where your audience is located.
              </p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Real-time revenue tracking</li>
                <li>• Sales performance analytics</li>
                <li>• Reader demographics and behavior</li>
                <li>• Geographic distribution insights</li>
              </ul>
              <Link href="/analytics">
                <Button className="mt-4 w-full">View Analytics</Button>
              </Link>
            </CardContent>
          </Card>

          <Card className="hover:shadow-lg transition-shadow">
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Users className="h-8 w-8 text-red-600" />
                <span>Success Stories</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-gray-700 dark:text-gray-300 mb-4">
                Learn from successful authors on our platform. Discover strategies, best practices, and inspiring stories from writers who have built thriving careers using our tools.
              </p>
              <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400">
                <li>• Author success case studies</li>
                <li>• Writing and marketing strategies</li>
                <li>• Community tips and best practices</li>
                <li>• Inspiration and motivation stories</li>
              </ul>
              <Link href="/about">
                <Button className="mt-4 w-full">Read Success Stories</Button>
              </Link>
            </CardContent>
          </Card>
        </div>

        {/* Author Tools */}
        <div className="space-y-8 mb-16">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <MessageSquare className="h-8 w-8 text-blue-600" />
                <span>Reader Engagement Tools</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-2 gap-6">
                <div>
                  <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">Direct Reader Communication</h4>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">
                    Respond to reader questions, engage with your audience, and build a loyal fanbase through direct messaging and community interactions.
                  </p>
                  <Link href="/messages">
                    <Button variant="outline">Manage Messages</Button>
                  </Link>
                </div>
                <div>
                  <h4 className="font-semibold mb-3 text-gray-900 dark:text-white">Community Forums</h4>
                  <p className="text-gray-700 dark:text-gray-300 mb-3">
                    Participate in book discussions, answer reader questions, and create a community around your work.
                  </p>
                  <Link href="/community">
                    <Button variant="outline">Join Discussions</Button>
                  </Link>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center space-x-3">
                <Calendar className="h-8 w-8 text-green-600" />
                <span>Live Author Sessions</span>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid md:grid-cols-3 gap-6">
                <div>
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Schedule Live Q&As</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Host live sessions where readers can ask questions about your books and writing process.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Book Launch Events</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Organize virtual book launches and reading events to promote your latest work.
                  </p>
                </div>
                <div>
                  <h4 className="font-semibold mb-2 text-gray-900 dark:text-white">Writing Workshops</h4>
                  <p className="text-sm text-gray-600 dark:text-gray-400">
                    Share your expertise by hosting writing workshops and masterclasses for aspiring authors.
                  </p>
                </div>
              </div>
              <div className="mt-6">
                <Link href="/live-sessions">
                  <Button>Schedule Your First Session</Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Publishing Options */}
        <Card className="mb-16">
          <CardHeader>
            <CardTitle className="text-center text-2xl">Publishing Pathways</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-2 gap-8">
              <div className="p-6 border rounded-lg">
                <h3 className="text-xl font-semibold mb-4 text-center">Traditional Publishing</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Work with established publishers through our platform. Submit your manuscripts and get connected with publishing houses looking for new talent.
                </p>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
                  <li>• Publisher submission workflow</li>
                  <li>• Professional review process</li>
                  <li>• Marketing and distribution support</li>
                  <li>• Editorial guidance and support</li>
                </ul>
                <Link href="/submissions">
                  <Button variant="outline" className="w-full">Submit to Publishers</Button>
                </Link>
              </div>
              
              <div className="p-6 border-2 border-green-500 rounded-lg">
                <h3 className="text-xl font-semibold mb-4 text-center">Self-Publishing</h3>
                <p className="text-gray-700 dark:text-gray-300 mb-4">
                  Take control of your publishing journey. Use our tools to publish directly to readers while maintaining full creative control and ownership.
                </p>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
                  <li>• Complete creative control</li>
                  <li>• Direct-to-reader publishing</li>
                  <li>• Multiple format generation</li>
                  <li>• Revenue optimization tools</li>
                </ul>
                <Link href="/book-editor">
                  <Button className="w-full">Start Self-Publishing</Button>
                </Link>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Subscription Plans */}
        <Card>
          <CardHeader>
            <CardTitle className="text-center text-2xl">Author Subscription Plans</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid md:grid-cols-3 gap-8">
              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Basic Author</h3>
                <div className="text-3xl font-bold text-green-600 mb-4">$19<span className="text-sm font-normal">/month</span></div>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
                  <li>• Up to 5 books</li>
                  <li>• Basic analytics</li>
                  <li>• Reader messaging</li>
                  <li>• Community access</li>
                  <li>• Standard support</li>
                </ul>
                <Button variant="outline" className="w-full">Start Basic</Button>
              </div>
              
              <div className="text-center border-2 border-green-500 rounded-lg p-6 relative">
                <Badge className="absolute -top-3 left-1/2 transform -translate-x-1/2 bg-green-600 text-white">
                  Most Popular
                </Badge>
                <h3 className="text-xl font-semibold mb-4">Pro Author</h3>
                <div className="text-3xl font-bold text-green-600 mb-4">$49<span className="text-sm font-normal">/month</span></div>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
                  <li>• Unlimited books</li>
                  <li>• Advanced analytics</li>
                  <li>• Live session hosting</li>
                  <li>• Priority reader placement</li>
                  <li>• Revenue optimization</li>
                  <li>• Priority support</li>
                </ul>
                <Button className="w-full">Upgrade to Pro</Button>
              </div>

              <div className="text-center">
                <h3 className="text-xl font-semibold mb-4">Self-Publishing</h3>
                <div className="text-3xl font-bold text-green-600 mb-4">$29<span className="text-sm font-normal">/month</span></div>
                <ul className="space-y-2 text-sm text-gray-600 dark:text-gray-400 mb-6">
                  <li>• Publishing tools</li>
                  <li>• Format generation</li>
                  <li>• Distribution support</li>
                  <li>• Marketing tools</li>
                  <li>• ISBN management</li>
                </ul>
                <Button variant="outline" className="w-full">Start Publishing</Button>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Call to Action */}
        <div className="text-center mt-16">
          <h2 className="text-3xl font-bold mb-4 text-gray-900 dark:text-white">Ready to Transform Your Writing Career?</h2>
          <p className="text-lg text-gray-600 dark:text-gray-300 mb-8">
            Join thousands of authors who are already connecting with readers and growing their audience.
          </p>
          <div className="space-x-4">
            <Link href="/auth/register">
              <Button size="lg">Start Your Author Journey</Button>
            </Link>
            <Link href="/verify-book">
              <Button variant="outline" size="lg">Claim Your Books</Button>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}