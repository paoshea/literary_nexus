import { useState, useEffect } from "react";
import { Search, ChevronRight, CheckCircle, Clock, AlertCircle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export function GlassmorphicShowcase() {
  const [currentStep, setCurrentStep] = useState(1);
  const [searchTerm, setSearchTerm] = useState("");
  const [showResults, setShowResults] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  // Simulate loading completion
  useEffect(() => {
    const timer = setTimeout(() => setIsLoading(false), 2000);
    return () => clearTimeout(timer);
  }, []);

  // Intersection observer simulation
  useEffect(() => {
    const timer = setTimeout(() => setIsVisible(true), 500);
    return () => clearTimeout(timer);
  }, []);

  const wizardSteps = [
    { id: 1, title: "Setup", description: "Configure your preferences" },
    { id: 2, title: "Content", description: "Add your content" },
    { id: 3, title: "Review", description: "Review and finalize" },
    { id: 4, title: "Complete", description: "Finish setup" }
  ];

  const searchResults = [
    { id: 1, title: "Pride and Prejudice", author: "Jane Austen", type: "Classic Literature" },
    { id: 2, title: "The Great Gatsby", author: "F. Scott Fitzgerald", type: "American Literature" },
    { id: 3, title: "To Kill a Mockingbird", author: "Harper Lee", type: "Modern Classic" }
  ];

  const handleSearch = (value: string) => {
    setSearchTerm(value);
    setShowResults(value.length > 0);
  };

  return (
    <div className="min-h-screen bg-literary p-6 space-y-8">
      <div className="max-w-6xl mx-auto space-y-12">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="font-display text-4xl font-bold text-primary-amber">
            Glassmorphic Design System
          </h1>
          <p className="font-body text-lg text-gray-600 dark:text-gray-300">
            Specialized functionality showcase with advanced glass effects
          </p>
        </div>

        {/* Progressive Data Loading */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-semibold text-primary-amber">
            Progressive Data Loading
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {isLoading ? (
              <>
                <div className="glass-skeleton glass-skeleton-card" />
                <div className="glass-skeleton glass-skeleton-card" />
                <div className="glass-skeleton glass-skeleton-card" />
              </>
            ) : (
              <>
                <div className="glass-widget p-6 rounded-xl glass-system-optimized">
                  <h3 className="font-display text-xl font-semibold mb-3 text-amber-800">
                    Analytics Overview
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-body text-sm">Total Users</span>
                      <span className="font-body font-semibold">1,247</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-body text-sm">Books Published</span>
                      <span className="font-body font-semibold">156</span>
                    </div>
                  </div>
                </div>
                <div className="glass-widget p-6 rounded-xl glass-system-optimized">
                  <h3 className="font-display text-xl font-semibold mb-3 text-amber-800">
                    Recent Activity
                  </h3>
                  <div className="space-y-2">
                    <div className="font-body text-sm">New book published</div>
                    <div className="font-body text-sm">User registration</div>
                    <div className="font-body text-sm">Chapter completed</div>
                  </div>
                </div>
                <div className="glass-widget p-6 rounded-xl glass-system-optimized">
                  <h3 className="font-display text-xl font-semibold mb-3 text-amber-800">
                    Performance
                  </h3>
                  <div className="space-y-2">
                    <div className="flex justify-between">
                      <span className="font-body text-sm">Response Time</span>
                      <span className="font-body font-semibold">120ms</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="font-body text-sm">Uptime</span>
                      <span className="font-body font-semibold">99.9%</span>
                    </div>
                  </div>
                </div>
              </>
            )}
          </div>
        </section>

        {/* Enhanced Search Interface */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-semibold text-primary-amber">
            Enhanced Search Interface
          </h2>
          <div className="max-w-2xl mx-auto">
            <div className="glass-search-container">
              <div className="relative">
                <Input
                  type="text"
                  placeholder="Search for books, authors, or topics..."
                  value={searchTerm}
                  onChange={(e) => handleSearch(e.target.value)}
                  className="glass-search-input"
                />
                <Search className="absolute right-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              </div>
              {showResults && (
                <div className="glass-search-results">
                  {searchResults.map((result) => (
                    <div key={result.id} className="glass-search-item">
                      <div className="font-body font-medium text-gray-900">{result.title}</div>
                      <div className="font-body text-sm text-gray-600">by {result.author}</div>
                      <div className="font-body text-xs text-amber-600">{result.type}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Multi-step Wizard */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-semibold text-primary-amber">
            Multi-step Wizard
          </h2>
          <div className="max-w-4xl mx-auto">
            <div className="glass-wizard-container p-8">
              <div className="glass-wizard-progress">
                {wizardSteps.map((step, index) => (
                  <div
                    key={step.id}
                    className={`glass-wizard-step ${
                      step.id < currentStep ? 'completed' : 
                      step.id === currentStep ? 'active' : 'pending'
                    }`}
                  >
                    <div className="glass-wizard-step-circle">
                      {step.id < currentStep ? (
                        <CheckCircle className="h-5 w-5" />
                      ) : step.id === currentStep ? (
                        <Clock className="h-5 w-5" />
                      ) : (
                        step.id
                      )}
                    </div>
                    <div className="text-center">
                      <div className="font-body font-medium text-sm">{step.title}</div>
                      <div className="font-body text-xs text-gray-600">{step.description}</div>
                    </div>
                    {index < wizardSteps.length - 1 && (
                      <div className="glass-wizard-connector" />
                    )}
                  </div>
                ))}
              </div>
              
              <div className="text-center space-y-4">
                <h3 className="font-display text-xl font-semibold text-amber-800">
                  Step {currentStep}: {wizardSteps[currentStep - 1]?.title}
                </h3>
                <p className="font-body text-gray-600">
                  {wizardSteps[currentStep - 1]?.description}
                </p>
                <div className="flex justify-center gap-4">
                  <Button
                    variant="outline"
                    onClick={() => setCurrentStep(Math.max(1, currentStep - 1))}
                    disabled={currentStep === 1}
                    className="glass-button"
                  >
                    Previous
                  </Button>
                  <Button
                    onClick={() => setCurrentStep(Math.min(4, currentStep + 1))}
                    disabled={currentStep === 4}
                    className="glass-button bg-amber-100/80 hover:bg-amber-200/80"
                  >
                    Next
                    <ChevronRight className="ml-2 h-4 w-4" />
                  </Button>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Dynamic Blur Effects */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-semibold text-primary-amber">
            Dynamic Blur Effects
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="glass-widget glass-dynamic-blur-light p-6 rounded-xl">
              <h3 className="font-display text-lg font-semibold mb-2 text-amber-800">
                Light Blur
              </h3>
              <p className="font-body text-sm text-gray-600">
                Subtle transparency for background content
              </p>
            </div>
            <div className="glass-widget glass-dynamic-blur-medium p-6 rounded-xl">
              <h3 className="font-display text-lg font-semibold mb-2 text-amber-800">
                Medium Blur
              </h3>
              <p className="font-body text-sm text-gray-600">
                Balanced focus with elegant backdrop effect
              </p>
            </div>
            <div className="glass-widget glass-dynamic-blur-heavy p-6 rounded-xl">
              <h3 className="font-display text-lg font-semibold mb-2 text-amber-800">
                Heavy Blur
              </h3>
              <p className="font-body text-sm text-gray-600">
                Maximum focus with strong background separation
              </p>
            </div>
          </div>
        </section>

        {/* Intersection Observer Animation */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-semibold text-primary-amber">
            Viewport-based Animations
          </h2>
          <div className={`glass-intersection-fade ${isVisible ? 'visible' : ''} max-w-2xl mx-auto`}>
            <div className="glass-widget glass-particles p-8 rounded-xl text-center relative">
              <h3 className="font-display text-xl font-semibold mb-4 text-amber-800">
                Animated on Scroll
              </h3>
              <p className="font-body text-gray-600">
                This card appears with smooth animation when it enters the viewport,
                demonstrating the intersection observer functionality with particle effects.
              </p>
            </div>
          </div>
        </section>

        {/* Performance Features */}
        <section className="space-y-6">
          <h2 className="font-display text-2xl font-semibold text-primary-amber">
            Performance Optimization
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="glass-widget glass-memory-optimized p-6 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="h-6 w-6 text-green-600" />
                <h3 className="font-display text-lg font-semibold text-amber-800">
                  Memory Optimized
                </h3>
              </div>
              <ul className="font-body text-sm text-gray-600 space-y-2">
                <li>• Content visibility optimization</li>
                <li>• Layout containment</li>
                <li>• Efficient paint operations</li>
                <li>• GPU acceleration</li>
              </ul>
            </div>
            <div className="glass-widget p-6 rounded-xl">
              <div className="flex items-center gap-3 mb-4">
                <AlertCircle className="h-6 w-6 text-amber-600" />
                <h3 className="font-display text-lg font-semibold text-amber-800">
                  Accessibility Ready
                </h3>
              </div>
              <ul className="font-body text-sm text-gray-600 space-y-2">
                <li>• Reduced motion support</li>
                <li>• WCAG 2.1 AA compliance</li>
                <li>• 44px touch targets</li>
                <li>• Enhanced contrast ratios</li>
              </ul>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}