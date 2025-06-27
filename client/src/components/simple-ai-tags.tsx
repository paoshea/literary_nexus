import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Lightbulb } from 'lucide-react';

interface SimpleAITagsProps {
  text: string;
  onTagsAccepted?: (tags: string[]) => void;
}

export default function SimpleAITags({ text, onTagsAccepted }: SimpleAITagsProps) {
  const [isGenerating, setIsGenerating] = useState(false);
  const [suggestions, setSuggestions] = useState<string[]>([]);

  useEffect(() => {
    if (text.length > 10) {
      setIsGenerating(true);
      // Simulate AI processing
      setTimeout(() => {
        setSuggestions(['motivation', 'wisdom', 'success']);
        setIsGenerating(false);
      }, 2000);
    }
  }, [text]);

  return (
    <Card className="w-full border-l-4 border-l-indigo-500">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Lightbulb className="h-4 w-4 text-indigo-500" />
          AI Tag Suggestions
        </CardTitle>
      </CardHeader>
      <CardContent>
        {isGenerating ? (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Analyzing content...</span>
          </div>
        ) : suggestions.length > 0 ? (
          <div className="space-y-3">
            <div className="flex flex-wrap gap-2">
              {suggestions.map((tag, index) => (
                <Button
                  key={index}
                  variant="outline"
                  size="sm"
                  onClick={() => onTagsAccepted?.(suggestions)}
                  className="text-xs"
                >
                  {tag}
                </Button>
              ))}
            </div>
            <Button
              onClick={() => onTagsAccepted?.(suggestions)}
              size="sm"
              className="w-full"
            >
              Accept All Tags
            </Button>
          </div>
        ) : (
          <p className="text-sm text-gray-500">Start typing to get AI tag suggestions...</p>
        )}
      </CardContent>
    </Card>
  );
}