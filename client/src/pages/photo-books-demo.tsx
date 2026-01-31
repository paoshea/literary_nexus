import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { ThemeToggle } from "@/components/theme-toggle";
import { 
  Camera, 
  BookOpen, 
  Heart, 
  Star, 
  Crown, 
  Sparkles, 
  Clock, 
  Users, 
  Zap,
  ArrowLeft,
  Play,
  Download,
  Share2,
  Image as ImageIcon,
  Palette,
  Type,
  Layout,
  Gift
} from "lucide-react";
import { Link } from "wouter";
import { useState } from "react";
import { useFoundingMemberStats } from "@/hooks/useFoundingMemberStats";

export default function PhotoBooksDemo() {
  const [selectedTemplate, setSelectedTemplate] = useState("memories");
  const { data: stats, isLoading: statsLoading } = useFoundingMemberStats();
  
  const templates = [
    {
      id: "memories",
      name: "Family Memories",
      description: "Perfect for capturing family moments and milestones",
      preview: "https://picsum.photos/seed/family/300/200",
      category: "Personal"
    },
    {
      id: "travel",
      name: "Travel Adventure",
      description: "Document your journeys with stunning layouts",
      preview: "https://picsum.photos/seed/travel/300/200",
      category: "Travel"
    },
    {
      id: "wedding",
      name: "Wedding Story",
      description: "Elegant layouts for your special day",
      preview: "https://picsum.photos/seed/wedding/300/200",
      category: "Events"
    }
  ];

  const features = [
    {
      icon: <ImageIcon className="w-6 h-6" />,
      title: "Smart Photo Organization",
      description: "AI automatically sorts and enhances your photos"
    },
    {
      icon: <Layout className="w-6 h-6" />,
      title: "Professional Layouts",
      description: "Choose from 50+ designer-crafted templates"
    },
    {
      icon: <Type className="w-6 h-6" />,
      title: "Custom Typography",
      description: "Beautiful fonts and text styling options"
    },
    {
      icon: <Palette className="w-6 h-6" />,
      title: "Color Themes",
      description: "Coordinated color palettes for visual harmony"
    }
  ];

  const foundingMemberBenefits = [
    "Unlimited Photo Books (normally $19/month)",
    "Premium templates and themes",
    "AI-powered photo enhancement",
    "Professional printing services",
    "Priority customer support",
    "Exclusive founding member badge",
    "Early access to new features"
  ];

  // Calculate dynamic values with fallbacks for loading state
  const totalMembers = stats?.combined.current || 0;
  const totalSpots = stats?.combined.total || 200;
  const remainingSpots = stats?.combined.remaining || 200;
  const progressPercentage = totalSpots > 0 ? (totalMembers / totalSpots) * 100 : 0;

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Navigation */}
      <nav className="bg-white dark:bg-gray-800 shadow-sm border-b border-gray-200 dark:border-gray-700 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center space-x-4">
              <Link href="/">
                <Button variant="ghost" size="sm">
                  <ArrowLeft className="w-4 h-4 mr-2" />
                  Back to Home
                </Button>
              </Link>
              <div className="flex items-center space-x-2">
                <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                  <Camera className="text-white text-lg" />
                </div>
                <span className="font-serif text-lg font-semibold text-gray-900 dark:text-gray-100">
                  Photo Books
                </span>
              </div>
            </div>
            
            <div className="flex items-center space-x-4">
              <ThemeToggle />
              <Button asChild>
                <Link href="/api/login">Get Started</Link>
              </Button>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative bg-gradient-to-br from-purple-50 via-white to-pink-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center space-y-8">
            {/* Founding Member Special Offer */}
            <div className="flex justify-center mb-6">
              <Badge className="bg-gradient-to-r from-amber-500 to-orange-500 text-white px-6 py-3 text-lg font-semibold animate-pulse">
                <Crown className="w-5 h-5 mr-2" />
                LIMITED TIME: First 100 Founding Members
                <Gift className="w-5 h-5 ml-2" />
              </Badge>
            </div>
            
            <h1 className="text-4xl md:text-6xl font-serif font-bold text-gray-900 dark:text-gray-100 leading-tight">
              Create Beautiful
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-purple-600 to-pink-600"> Photo Books</span>
            </h1>
            
            <p className="text-xl text-gray-600 dark:text-gray-300 max-w-3xl mx-auto leading-relaxed">
              Transform your memories into stunning photo books with AI-powered layouts, professional templates, and seamless sharing. Join our founding members for lifetime access.
            </p>

            {/* Founding Member CTA */}
            <div className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-900/20 dark:to-orange-900/20 rounded-2xl p-8 border-2 border-amber-200 dark:border-amber-700 max-w-4xl mx-auto">
              <div className="text-center space-y-6">
                <div className="flex items-center justify-center space-x-2">
                  <Crown className="w-8 h-8 text-amber-500" />
                  <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100">
                    Founding Member Lifetime Package
                  </h2>
                  <Crown className="w-8 h-8 text-amber-500" />
                </div>
                
                <div className="grid md:grid-cols-2 gap-8 items-center">
                  <div className="space-y-4">
                    <div className="text-left">
                      <h3 className="text-xl font-semibold text-gray-900 dark:text-gray-100 mb-3">
                        What You Get Forever:
                      </h3>
                      <ul className="space-y-2">
                        {foundingMemberBenefits.map((benefit, index) => (
                          <li key={index} className="flex items-center text-gray-700 dark:text-gray-300">
                            <Star className="w-5 h-5 text-amber-500 mr-3 flex-shrink-0" />
                            {benefit}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                  
                  <div className="space-y-6">
                    <div className="text-center">
                      <div className="text-4xl font-bold text-gray-900 dark:text-gray-100">
                        FREE
                      </div>
                      <div className="text-lg text-gray-500 dark:text-gray-400 line-through">
                        $228/year value
                      </div>
                      <div className="text-sm text-amber-600 dark:text-amber-400 font-medium">
                        First {totalSpots} members only
                      </div>
                    </div>
                    
                    <div className="space-y-3">
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Founding Members</span>
                        <span className="text-amber-600 dark:text-amber-400 font-medium">
                          {statsLoading ? "Loading..." : `${totalMembers} / ${totalSpots}`}
                        </span>
                      </div>
                      <Progress value={progressPercentage} className="h-3" />
                      <div className="text-xs text-gray-500 dark:text-gray-400 text-center">
                        {statsLoading ? "Loading..." : `${remainingSpots} spots remaining`}
                      </div>
                    </div>
                    
                    <Button 
                      size="lg" 
                      className="w-full bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600 text-white font-semibold py-4 text-lg"
                      asChild
                    >
                      <Link href="/api/login">
                        <Crown className="w-5 h-5 mr-2" />
                        Claim Your Founding Member Spot
                        <Sparkles className="w-5 h-5 ml-2" />
                      </Link>
                    </Button>
                    
                    <p className="text-xs text-gray-500 dark:text-gray-400 text-center">
                      No credit card required • Instant access • Lifetime guarantee
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Demo Preview Section */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              See Photo Books in Action
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Experience the magic of AI-powered photo book creation
            </p>
          </div>

          {/* Interactive Demo */}
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            <div className="space-y-6">
              <h3 className="text-2xl font-semibold text-gray-900 dark:text-gray-100">
                Choose Your Template
              </h3>
              
              <div className="grid gap-4">
                {templates.map((template) => (
                  <Card 
                    key={template.id}
                    className={`cursor-pointer transition-all ${
                      selectedTemplate === template.id 
                        ? 'ring-2 ring-purple-500 bg-purple-50 dark:bg-purple-900/20' 
                        : 'hover:shadow-md'
                    }`}
                    onClick={() => setSelectedTemplate(template.id)}
                  >
                    <CardContent className="p-4">
                      <div className="flex items-center space-x-4">
                        <div className="w-16 h-12 bg-gradient-to-br from-purple-200 to-pink-200 dark:from-purple-700 dark:to-pink-700 rounded flex items-center justify-center">
                          <ImageIcon className="w-6 h-6 text-purple-600 dark:text-purple-300" />
                        </div>
                        <div className="flex-1">
                          <h4 className="font-semibold text-gray-900 dark:text-gray-100">
                            {template.name}
                          </h4>
                          <p className="text-sm text-gray-600 dark:text-gray-400">
                            {template.description}
                          </p>
                        </div>
                        <Badge variant="secondary">
                          {template.category}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            <div className="bg-gray-100 dark:bg-gray-700 rounded-xl p-8 text-center">
              <div className="space-y-4">
                <div className="w-full h-64 bg-gradient-to-br from-purple-200 to-pink-200 dark:from-purple-600 dark:to-pink-600 rounded-lg flex items-center justify-center">
                  <div className="text-center space-y-2">
                    <ImageIcon className="w-16 h-16 text-white mx-auto" />
                    <p className="text-white font-medium">Preview: {templates.find(t => t.id === selectedTemplate)?.name}</p>
                  </div>
                </div>
                
                <div className="flex justify-center space-x-3">
                  <Button variant="outline" size="sm">
                    <Play className="w-4 h-4 mr-2" />
                    Preview
                  </Button>
                  <Button variant="outline" size="sm">
                    <Download className="w-4 h-4 mr-2" />
                    Download
                  </Button>
                  <Button variant="outline" size="sm">
                    <Share2 className="w-4 h-4 mr-2" />
                    Share
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 bg-gray-50 dark:bg-gray-900">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-4">
              Powerful Features
            </h2>
            <p className="text-lg text-gray-600 dark:text-gray-300">
              Everything you need to create professional photo books
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
            {features.map((feature, index) => (
              <Card key={index} className="text-center hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center mx-auto mb-4 text-white">
                    {feature.icon}
                  </div>
                  <CardTitle className="text-lg">{feature.title}</CardTitle>
                </CardHeader>
                <CardContent>
                  <p className="text-gray-600 dark:text-gray-400">
                    {feature.description}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof Section */}
      <section className="py-16 bg-white dark:bg-gray-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <h2 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-12">
            Loved by Early Users
          </h2>
          
          <div className="grid md:grid-cols-3 gap-8">
            {[
              {
                name: "Sarah Chen",
                role: "Founding Member #12",
                avatar: "SC",
                rating: 5,
                comment: "The AI layout suggestions are incredible! My family photos never looked better."
              },
              {
                name: "Mike Rodriguez",
                role: "Founding Member #8",
                avatar: "MR",
                rating: 5,
                comment: "So easy to use and the quality is amazing. Worth every penny!"
              },
              {
                name: "Emma Thompson",
                role: "Founding Member #19",
                avatar: "ET",
                rating: 5,
                comment: "Perfect for preserving memories. The templates are beautiful and professional."
              }
            ].map((testimonial, index) => (
              <Card key={index} className="p-6">
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <Avatar>
                      <AvatarFallback className="bg-gradient-to-br from-purple-500 to-pink-500 text-white">
                        {testimonial.avatar}
                      </AvatarFallback>
                    </Avatar>
                    <div className="text-left">
                      <p className="font-semibold text-gray-900 dark:text-gray-100">
                        {testimonial.name}
                      </p>
                      <p className="text-sm text-amber-600 dark:text-amber-400 flex items-center">
                        <Crown className="w-3 h-3 mr-1" />
                        {testimonial.role}
                      </p>
                    </div>
                  </div>
                  
                  <div className="flex justify-center space-x-1">
                    {[...Array(testimonial.rating)].map((_, i) => (
                      <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                    ))}
                  </div>
                  
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    "{testimonial.comment}"
                  </p>
                </div>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA Section */}
      <section className="py-16 bg-gradient-to-br from-purple-600 to-pink-600">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <div className="space-y-8 text-white">
            <div className="flex items-center justify-center space-x-2">
              <Clock className="w-6 h-6" />
              <span className="text-lg font-medium">Limited Time Offer</span>
            </div>
            
            <h2 className="text-4xl font-bold">
              Don't Miss Your Chance to Be a Founding Member
            </h2>
            
            <p className="text-xl opacity-90 max-w-2xl mx-auto">
              Join the first 100 founding members and get lifetime access to Photo Books, plus exclusive perks and recognition.
            </p>
            
            <div className="flex items-center justify-center space-x-4 text-lg">
              <div className="flex items-center">
                <Users className="w-5 h-5 mr-2" />
                <span>23 members joined</span>
              </div>
              <div className="w-2 h-2 bg-white rounded-full opacity-50"></div>
              <div className="flex items-center">
                <Zap className="w-5 h-5 mr-2" />
                <span>77 spots left</span>
              </div>
            </div>
            
            <Button 
              size="lg" 
              className="bg-white text-purple-600 hover:bg-gray-50 font-semibold py-4 px-8 text-lg"
              asChild
            >
              <Link href="/api/login">
                <Crown className="w-5 h-5 mr-2" />
                Secure Your Founding Member Status
                <Sparkles className="w-5 h-5 ml-2" />
              </Link>
            </Button>
            
            <p className="text-sm opacity-75">
              Join now and start creating beautiful photo books immediately
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-900 text-white py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <div className="w-8 h-8 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full flex items-center justify-center">
                <BookOpen className="text-white text-lg" />
              </div>
              <span className="font-serif text-lg font-semibold">BookBridge</span>
            </div>
            
            <div className="text-sm text-gray-400">
              © 2024 BookBridge. Transform books into living knowledge.
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}