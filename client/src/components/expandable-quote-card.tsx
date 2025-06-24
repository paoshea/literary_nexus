import { useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { ChevronDown, ChevronUp } from "lucide-react";

interface ExpandableQuoteCardProps {
  quote: {
    id: string | number;
    quoteText: string;
    author: string;
    theme?: string;
    source?: string;
    reflection?: string;
    contributor?: {
      id: string;
      name: string;
      profileImageUrl?: string;
    };
    createdAt: string;
  };
  className?: string;
  themeColors?: {
    bg: string;
    border: string;
    hover: string;
  };
  children?: React.ReactNode; // For additional content like reactions
}

export function ExpandableQuoteCard({ 
  quote, 
  className = "", 
  themeColors,
  children 
}: ExpandableQuoteCardProps) {
  const [isExpanded, setIsExpanded] = useState(false);
  
  // Check if content needs expansion
  const quoteNeedsExpansion = quote.quoteText.length > 200;
  const reflectionNeedsExpansion = quote.reflection && quote.reflection.length > 150;
  const needsExpansion = quoteNeedsExpansion || reflectionNeedsExpansion;

  const defaultThemeColors = {
    bg: "bg-white",
    border: "border-gray-200",
    hover: "hover:border-gray-300"
  };

  const colors = themeColors || defaultThemeColors;

  return (
    <Card 
      className={`transition-all duration-200 ${colors.bg} ${colors.border} ${colors.hover} ${
        isExpanded ? 'shadow-lg' : 'hover:shadow-lg'
      } ${className}`}
    >
      <CardContent className="pt-4 sm:pt-6 p-4 sm:p-6">
        <blockquote 
          className={`text-base sm:text-lg font-medium mb-3 sm:mb-4 leading-relaxed ${
            isExpanded || !quoteNeedsExpansion ? '' : 'line-clamp-4'
          }`}
        >
          "{quote.quoteText}"
        </blockquote>
        
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 mb-3">
          <p className="text-sm font-medium text-gray-700">
            — {quote.author}
          </p>
          {quote.theme && (
            <Badge variant="secondary" className="text-xs self-start sm:self-center">
              {quote.theme}
            </Badge>
          )}
        </div>

        {quote.source && (
          <p className={`text-xs sm:text-sm text-gray-500 mb-3 ${
            isExpanded ? '' : 'line-clamp-2'
          }`}>
            Source: {quote.source}
          </p>
        )}

        {quote.reflection && (
          <div className="bg-gray-50 rounded-lg p-2 sm:p-3 mb-3 sm:mb-4">
            <h4 className="text-xs font-medium text-gray-600 mb-1 flex items-center gap-1">
              <span className="w-3 h-3 rounded-full bg-blue-100 flex items-center justify-center">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
              </span>
              Personal Reflection
            </h4>
            <p className={`text-xs sm:text-sm text-gray-700 italic ${
              isExpanded || !reflectionNeedsExpansion ? '' : 'line-clamp-3'
            }`}>
              {quote.reflection}
            </p>
          </div>
        )}

        {quote.contributor && (
          <div className="flex items-center gap-2 mb-3">
            <Avatar className="w-5 h-5 sm:w-6 sm:h-6">
              <AvatarImage src={quote.contributor.profileImageUrl} />
              <AvatarFallback className="text-xs">
                {quote.contributor.name.charAt(0)}
              </AvatarFallback>
            </Avatar>
            <span className="text-xs text-gray-500 truncate">
              {quote.contributor.name}
            </span>
          </div>
        )}

        {/* Expand/Collapse Button */}
        {needsExpansion && (
          <Button
            variant="ghost"
            size="sm"
            onClick={() => setIsExpanded(!isExpanded)}
            className="w-full mt-2 h-8 text-xs text-gray-600 hover:text-gray-900 hover:bg-gray-100"
          >
            {isExpanded ? (
              <>
                <ChevronUp className="w-3 h-3 mr-1" />
                Show Less
              </>
            ) : (
              <>
                <ChevronDown className="w-3 h-3 mr-1" />
                Read More
              </>
            )}
          </Button>
        )}

        {/* Additional content like reactions */}
        {children && (
          <div className="mt-3">
            {children}
          </div>
        )}
      </CardContent>
    </Card>
  );
}