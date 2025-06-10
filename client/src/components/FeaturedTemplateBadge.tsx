import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Quote, Users, Sparkles, ArrowRight } from "lucide-react";
import { Link } from "wouter";

interface FeaturedTemplateBadgeProps {
  onInteraction?: () => void;
}

export function FeaturedTemplateBadge({ onInteraction }: FeaturedTemplateBadgeProps) {
  const [isHovered, setIsHovered] = useState(false);

  const handleClick = () => {
    onInteraction?.();
    // Track analytics event
    if (typeof window !== 'undefined' && (window as any).gtag) {
      (window as any).gtag('event', 'featured_template_click', {
        template_name: 'collaborative_quote_book',
        location: 'homepage_hero'
      });
    }
  };

  return (
    <Card 
      className="relative overflow-hidden bg-gradient-to-br from-amber-50 to-yellow-100 dark:from-amber-900/20 dark:to-yellow-900/20 border-amber-200 dark:border-amber-800 transition-all duration-300 hover:shadow-lg hover:scale-[1.02]"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div className="absolute top-3 right-3">
        <Badge 
          variant="secondary" 
          className="bg-emerald-500 text-white font-semibold text-xs px-2 py-1 animate-pulse"
        >
          ✨ Featuring Now
        </Badge>
      </div>
      
      <CardContent className="p-6">
        <div className="flex items-start gap-4">
          <div className="flex-shrink-0">
            <div className="w-12 h-12 bg-amber-200 dark:bg-amber-800 rounded-lg flex items-center justify-center">
              <Quote className="w-6 h-6 text-amber-700 dark:text-amber-300" />
            </div>
          </div>
          
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 dark:text-gray-100 mb-2">
              Collaborative Quote Book
            </h3>
            <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
              Group your favorite quotes into our interactive book. Perfect for families, teams, or classrooms to collect and reflect on meaningful quotes together.
            </p>
            
            <div className="flex items-center gap-4 mb-4 text-xs text-gray-500 dark:text-gray-400">
              <div className="flex items-center gap-1">
                <Users className="w-3 h-3" />
                <span>Multi-user</span>
              </div>
              <div className="flex items-center gap-1">
                <Sparkles className="w-3 h-3" />
                <span>AI-powered</span>
              </div>
            </div>
            
            <Link to="/collaborative-quote-book" onClick={handleClick}>
              <Button 
                className="bg-emerald-600 hover:bg-emerald-700 text-white font-medium transition-all duration-200 group"
                size="sm"
              >
                Try It Now
                <ArrowRight className={`w-4 h-4 ml-2 transition-transform duration-200 ${isHovered ? 'translate-x-1' : ''}`} />
              </Button>
            </Link>
          </div>
        </div>
        
        {/* Subtle background decoration */}
        <div className="absolute -bottom-2 -right-2 w-16 h-16 bg-amber-200/30 dark:bg-amber-800/30 rounded-full blur-xl" />
        <div className="absolute -top-2 -left-2 w-12 h-12 bg-yellow-200/30 dark:bg-yellow-800/30 rounded-full blur-lg" />
      </CardContent>
    </Card>
  );
}