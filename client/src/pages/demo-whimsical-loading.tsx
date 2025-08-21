import { useState } from "react";
import { WhimsicalLoading, InlineWhimsicalLoader } from "@/components/whimsical-loading";
import { InteractiveButton } from "@/components/micro-interactions";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function DemoWhimsicalLoading() {
  const [currentDemo, setCurrentDemo] = useState<'books' | 'writing' | 'reading' | 'thinking' | 'magic'>('books');
  const [isLoading, setIsLoading] = useState(false);

  const handleDemoChange = (type: 'books' | 'writing' | 'reading' | 'thinking' | 'magic') => {
    setCurrentDemo(type);
  };

  const simulateLoading = () => {
    setIsLoading(true);
    setTimeout(() => {
      setIsLoading(false);
    }, 3000);
  };

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900 gradient-bg-literary p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-serif font-bold text-gray-900 dark:text-gray-100 mb-4">
            Whimsical Loading States Demo
          </h1>
          <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl mx-auto">
            Experience how we transform friction into delight with playful loading animations 
            that make waiting enjoyable and reinforce our literary brand.
          </p>
          
          <div className="flex justify-center mt-8">
            <Badge variant="secondary" className="px-4 py-2">
              Accessibility + Delight Package Feature #4
            </Badge>
          </div>
        </div>

        {/* Demo Controls */}
        <div className="grid md:grid-cols-2 gap-8 mb-12">
          {/* Loading Type Selector */}
          <Card className="glass-card micro-lift">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5" />
                Choose Loading Theme
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 gap-3">
                {[
                  { type: 'books' as const, label: 'Books & Library', desc: 'Book organization' },
                  { type: 'writing' as const, label: 'Writing & Creation', desc: 'Content generation' },
                  { type: 'reading' as const, label: 'Reading Experience', desc: 'Story immersion' },
                  { type: 'thinking' as const, label: 'AI Processing', desc: 'Intelligence at work' },
                  { type: 'magic' as const, label: 'Platform Magic', desc: 'System operations' }
                ].map((option) => (
                  <InteractiveButton
                    key={option.type}
                    variant={currentDemo === option.type ? "default" : "outline"}
                    className={`p-4 h-auto text-left interactive-button ${
                      currentDemo === option.type ? 'micro-glow' : 'micro-scale'
                    }`}
                    onClick={() => handleDemoChange(option.type)}
                  >
                    <div>
                      <div className="font-medium text-sm">{option.label}</div>
                      <div className="text-xs opacity-70 mt-1">{option.desc}</div>
                    </div>
                  </InteractiveButton>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Interactive Demo */}
          <Card className="glass-card micro-lift">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <RefreshCw className="w-5 h-5" />
                Interactive Demo
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-sm text-gray-600 dark:text-gray-300 mb-4">
                Click the button below to see the loading animation in action:
              </p>
              <InteractiveButton
                className="w-full bg-gradient-to-r from-blue-600 to-purple-600 text-white micro-bounce interactive-button"
                onClick={simulateLoading}
                disabled={isLoading}
              >
                {isLoading ? (
                  <div className="flex items-center gap-2">
                    <InlineWhimsicalLoader size={16} color="white" />
                    Loading...
                  </div>
                ) : (
                  "Simulate Loading Process"
                )}
              </InteractiveButton>
              
              {isLoading && (
                <div className="mt-4 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    ✨ Loading simulation active! Notice how the button provides inline feedback 
                    while maintaining visual harmony.
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Main Loading Display */}
        <Card className="glass-card border-2 border-blue-200/30 dark:border-blue-700/30">
          <CardContent className="p-8">
            <div className="flex justify-center">
              <WhimsicalLoading 
                type={currentDemo}
                size="large"
              />
            </div>
          </CardContent>
        </Card>

        {/* Feature Highlights */}
        <div className="grid md:grid-cols-3 gap-6 mt-12">
          {[
            {
              title: "Brand Consistency",
              description: "Every loading animation reinforces our literary theme with books, quills, and magical elements."
            },
            {
              title: "Contextual Messages",
              description: "Loading text changes based on what the user is doing - organizing books, writing, or reading."
            },
            {
              title: "Delightful Interactions",
              description: "Transforms waiting time into moments of joy with playful animations and encouraging messages."
            }
          ].map((feature, index) => (
            <Card key={index} className="glass-card micro-scale">
              <CardContent className="p-6">
                <h3 className="font-semibold text-lg mb-2 text-gray-900 dark:text-gray-100">
                  {feature.title}
                </h3>
                <p className="text-gray-600 dark:text-gray-300 text-sm">
                  {feature.description}
                </p>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Technical Implementation */}
        <Card className="glass-card mt-8">
          <CardHeader>
            <CardTitle>Technical Implementation</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <strong className="text-gray-900 dark:text-gray-100">Accessibility Features:</strong>
                <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-300 space-y-1">
                  <li>Respects `prefers-reduced-motion` system setting</li>
                  <li>Semantic loading states for screen readers</li>
                  <li>High contrast mode compatibility</li>
                  <li>Keyboard navigation support</li>
                </ul>
              </div>
              
              <div>
                <strong className="text-gray-900 dark:text-gray-100">Performance Optimizations:</strong>
                <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-300 space-y-1">
                  <li>GPU-accelerated animations with `will-change`</li>
                  <li>Optimized for 60fps on mobile devices</li>
                  <li>Memory-efficient particle systems</li>
                  <li>Automatic cleanup of animation resources</li>
                </ul>
              </div>

              <div>
                <strong className="text-gray-900 dark:text-gray-100">Brand Integration:</strong>
                <ul className="list-disc list-inside mt-2 text-gray-600 dark:text-gray-300 space-y-1">
                  <li>Literary-themed iconography throughout</li>
                  <li>Consistent color palette with theme system</li>
                  <li>Contextual messaging based on user action</li>
                  <li>Subtle gradient effects that match brand aesthetic</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Back to Main App */}
        <div className="text-center mt-12">
          <Button asChild className="bg-gray-900 dark:bg-gray-100 text-white dark:text-gray-900">
            <a href="/">← Back to BookBridge Platform</a>
          </Button>
        </div>
      </div>
    </div>
  );
}