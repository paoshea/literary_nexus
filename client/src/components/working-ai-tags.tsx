import { useState, useEffect } from 'react';
import { useAITagSuggestions, TagSuggestion } from '@/hooks/useAITagSuggestions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Lightbulb, Check, X, Info, Zap } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';

interface WorkingAITagsProps {
  contentType: 'book' | 'chapter' | 'quote' | 'photo_story';
  contentId: number;
  text: string;
  currentTags: string[];
  onTagsAccepted?: (tags: string[]) => void;
  className?: string;
  autoSaveMode?: boolean;
  userId?: string;
}

export default function WorkingAITags({
  contentType,
  contentId,
  text,
  currentTags,
  onTagsAccepted,
  className = '',
  autoSaveMode = false,
  userId = ''
}: WorkingAITagsProps) {
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([]);
  const [justAccepted, setJustAccepted] = useState(false);
  const { toast } = useToast();

  console.log('🏷️ WorkingAITags render:', {
    textLength: text.length,
    text: text.substring(0, 50) + '...',
    contentType,
    contentId
  });

  const {
    suggestions,
    isGenerating,
    isAutoSaving,
    suggestionError,
    acceptSuggestions,
    generateSuggestions,
  } = useAITagSuggestions({
    contentType,
    contentId,
    text,
    currentTags,
    autoSaveMode,
    userId
  });

  console.log('🏷️ AI Hook State:', {
    suggestionsCount: suggestions.length,
    isGenerating,
    suggestionError: !!suggestionError
  });

  const handleSuggestionToggle = (tag: string) => {
    console.log('🏷️ Toggling tag:', tag);
    setSelectedSuggestions(prev => {
      const newSelection = prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag];
      console.log('🏷️ New selection:', newSelection);
      return newSelection;
    });
  };

  const handleAcceptSelected = async () => {
    console.log('🏷️ Accept Selected clicked:', selectedSuggestions);
    if (selectedSuggestions.length > 0) {
      try {
        await acceptSuggestions(selectedSuggestions);
        onTagsAccepted?.(selectedSuggestions);
        
        // Show success notification
        toast({
          title: "Tags Added Successfully!",
          description: `Added ${selectedSuggestions.length} tag${selectedSuggestions.length > 1 ? 's' : ''}: ${selectedSuggestions.join(', ')}`,
          duration: 3000,
        });
        
        // Show brief success state
        setJustAccepted(true);
        setTimeout(() => setJustAccepted(false), 2000);
        
        setSelectedSuggestions([]);
      } catch (error) {
        toast({
          title: "Error Adding Tags",
          description: "Failed to save tags. Please try again.",
          variant: "destructive",
          duration: 3000,
        });
      }
    }
  };

  const handleAcceptAll = async () => {
    const allTags = suggestions.map(s => s.tag);
    console.log('🏷️ Accept All clicked:', allTags);
    try {
      await acceptSuggestions(allTags);
      onTagsAccepted?.(allTags);
      
      // Show success notification
      toast({
        title: "All Tags Added Successfully!",
        description: `Added ${allTags.length} tags: ${allTags.join(', ')}`,
        duration: 3000,
      });
      
      setSelectedSuggestions([]);
    } catch (error) {
      toast({
        title: "Error Adding Tags",
        description: "Failed to save tags. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    }
  };

  if (text.length < 10) {
    return (
      <Card className={`w-full border-l-4 border-l-indigo-500 ${className}`}>
        <CardHeader className="pb-3">
          <CardTitle className="flex items-center gap-2 text-sm">
            <Lightbulb className="h-4 w-4 text-indigo-500" />
            AI Tag Suggestions
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-gray-500">Start typing to get AI tag suggestions...</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={`w-full border-l-4 border-l-indigo-500 ${className}`}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-sm">
          <Lightbulb className="h-4 w-4 text-indigo-500" />
          AI Tag Suggestions
          {isGenerating && <Loader2 className="h-4 w-4 animate-spin text-indigo-500" />}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Error State */}
        {suggestionError && (
          <div className="p-3 bg-red-50 border border-red-200 rounded-md">
            <div className="flex items-center gap-2">
              <X className="h-4 w-4 text-red-500" />
              <span className="text-sm text-red-700">
                Failed to generate suggestions. Please try again.
              </span>
            </div>
          </div>
        )}

        {/* Loading State */}
        {isGenerating && (
          <div className="flex items-center gap-2 text-sm text-gray-600">
            <Loader2 className="h-4 w-4 animate-spin" />
            <span>Analyzing content for tag suggestions...</span>
          </div>
        )}

        {/* Selected Tags Debug */}
        {selectedSuggestions.length > 0 && (
          <div className="p-2 bg-blue-50 border border-blue-200 rounded text-xs">
            Selected: {selectedSuggestions.join(', ')}
          </div>
        )}

        {/* Suggestions List */}
        {suggestions.length > 0 && !isGenerating && (
          <div className="space-y-3">
            <div className="space-y-2">
              {suggestions.map((suggestion, index) => (
                <label
                  key={index}
                  className={`flex items-center justify-between p-3 rounded-md border cursor-pointer transition-colors ${
                    selectedSuggestions.includes(suggestion.tag)
                      ? 'bg-indigo-50 border-indigo-300'
                      : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <input
                      type="checkbox"
                      checked={selectedSuggestions.includes(suggestion.tag)}
                      onChange={() => {
                        console.log('🏷️ Checkbox clicked for:', suggestion.tag);
                        handleSuggestionToggle(suggestion.tag);
                      }}
                      className="h-4 w-4 rounded border-gray-300 text-indigo-600 focus:ring-indigo-500"
                    />
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={
                          suggestion.category === 'theme' ? 'default' :
                          suggestion.category === 'emotion' ? 'secondary' :
                          'outline'
                        }
                        className="text-xs"
                      >
                        {suggestion.tag}
                      </Badge>
                      <span className="text-xs text-gray-500">
                        {Math.round(suggestion.confidence)}% confident
                      </span>
                    </div>
                  </div>
                </label>
              ))}
            </div>

            {/* Action Buttons Debug */}
            <div className="text-xs text-gray-500 mb-2">
              Debug: selectedCount={selectedSuggestions.length}, isAutoSaving={isAutoSaving.toString()}, 
              disabled={(selectedSuggestions.length === 0 || isAutoSaving).toString()}
            </div>

            {/* Action Buttons */}
            <div className="flex gap-2 pt-2 border-t border-gray-200">
              <button
                type="button"
                onClick={(e) => {
                  try {
                    console.log('🏷️ NATIVE BUTTON Accept Selected clicked!');
                    console.log('🏷️ Selected suggestions:', selectedSuggestions);
                    if (e) {
                      e.preventDefault();
                      e.stopPropagation();
                    }
                    console.log('🏷️ About to call handleAcceptSelected');
                    handleAcceptSelected();
                    console.log('🏷️ handleAcceptSelected completed');
                  } catch (error) {
                    console.error('🏷️ Error in Accept Selected click:', error);
                  }
                }}
                onMouseUp={() => {
                  console.log('🏷️ Mouse up - attempting direct call');
                  try {
                    if (selectedSuggestions.length > 0 && !isAutoSaving) {
                      console.log('🏷️ Direct call to handleAcceptSelected');
                      handleAcceptSelected();
                    }
                  } catch (error) {
                    console.error('🏷️ Error in mouse up handler:', error);
                  }
                }}
                disabled={selectedSuggestions.length === 0 || isAutoSaving}
                className={`px-3 py-1 text-sm rounded disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors ${
                  justAccepted 
                    ? 'bg-green-600 text-white' 
                    : 'bg-blue-600 text-white hover:bg-blue-700'
                }`}
              >
                {isAutoSaving && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                {justAccepted && <Check className="h-3 w-3 mr-1" />}
                {justAccepted 
                  ? 'Tags Added!' 
                  : `Accept Selected (${selectedSuggestions.length})`}
              </button>
              
              <button
                type="button"
                onClick={(e) => {
                  console.log('🏷️ NATIVE BUTTON Accept All clicked!');
                  e.preventDefault();
                  e.stopPropagation();
                  handleAcceptAll();
                }}
                disabled={isAutoSaving}
                className="px-3 py-1 text-sm bg-gray-200 text-gray-800 rounded border disabled:bg-gray-100 disabled:cursor-not-allowed hover:bg-gray-300"
              >
                Accept All
              </button>
              
              <button
                type="button"
                onClick={(e) => {
                  console.log('🏷️ NATIVE BUTTON Regenerate clicked!');
                  e.preventDefault();
                  e.stopPropagation();
                  generateSuggestions();
                }}
                disabled={isGenerating}
                className="px-3 py-1 text-sm bg-transparent text-gray-600 rounded border border-gray-300 disabled:bg-gray-100 disabled:cursor-not-allowed hover:bg-gray-100"
              >
                Regenerate
              </button>
            </div>
          </div>
        )}

        {/* No suggestions state */}
        {suggestions.length === 0 && !isGenerating && !suggestionError && text.length > 10 && (
          <div className="text-center py-4">
            <Info className="h-8 w-8 text-gray-400 mx-auto mb-2" />
            <p className="text-sm text-gray-500">No suggestions available.</p>
            <Button
              variant="outline"
              onClick={generateSuggestions}
              size="sm"
              className="mt-2"
            >
              <Zap className="h-3 w-3 mr-1" />
              Generate Suggestions
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}