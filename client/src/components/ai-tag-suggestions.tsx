import { useState, useEffect } from 'react';
import { useAITagSuggestions, TagSuggestion } from '@/hooks/useAITagSuggestions';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Loader2, Lightbulb, Check, X, Info, Zap, Clock } from 'lucide-react';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';

interface AITagSuggestionsProps {
  contentType: 'book' | 'chapter' | 'quote' | 'photo_story';
  contentId: number;
  text: string;
  currentTags: string[];
  onTagsAccepted?: (tags: string[]) => void;
  className?: string;
  autoSaveMode?: boolean;
  onAutoSaveModeChange?: (enabled: boolean) => void;
}

function AITagSuggestions({
  contentType,
  contentId,
  text,
  currentTags,
  onTagsAccepted,
  className = '',
  autoSaveMode = false,
  onAutoSaveModeChange
}: AITagSuggestionsProps) {
  const [selectedSuggestions, setSelectedSuggestions] = useState<string[]>([]);
  const [showAnalysisDetails, setShowAnalysisDetails] = useState(false);

  const {
    suggestions,
    analysisDepth,
    processingTime,
    isGenerating,
    isAutoSaving,
    suggestionError,
    autoSaveError,
    autoSaveSuccess,
    currentPhase,
    nextUpdateThreshold,
    stats,
    acceptSuggestions,
    autoSaveTags,
    generateSuggestions,
    clearError
  } = useAITagSuggestions({
    contentType,
    contentId,
    text,
    currentTags,
    enabled: true,
    autoSaveMode
  });

  // Debug logging for AI tag suggestions
  useEffect(() => {
    console.log('🎯 AI Tag Suggestions Component Render:', {
      contentType,
      textLength: text.length,
      text: text.substring(0, 50) + (text.length > 50 ? '...' : ''),
      currentTags,
      suggestionsCount: suggestions.length,
      isGenerating,
      suggestionError,
      enabled: true,
      componentMounted: true
    });
  }, [contentType, text, currentTags, suggestions.length, isGenerating, suggestionError]);

  // Auto-save selected suggestions when auto-save mode is enabled
  useEffect(() => {
    if (autoSaveMode && suggestions.length > 0 && !isAutoSaving) {
      const highConfidenceTags = suggestions
        .filter(s => s.confidence >= 75)
        .map(s => s.tag);
      
      if (highConfidenceTags.length > 0) {
        autoSaveTags(highConfidenceTags);
      }
    }
  }, [suggestions, autoSaveMode, isAutoSaving, autoSaveTags]);

  const handleSuggestionToggle = (tag: string) => {
    setSelectedSuggestions(prev => 
      prev.includes(tag) 
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  const handleAcceptSelected = () => {
    if (selectedSuggestions.length > 0) {
      acceptSuggestions(selectedSuggestions);
      onTagsAccepted?.(selectedSuggestions);
      setSelectedSuggestions([]);
    }
  };

  const handleAcceptAll = () => {
    const allTags = suggestions.map(s => s.tag);
    acceptSuggestions(allTags);
    onTagsAccepted?.(allTags);
    setSelectedSuggestions([]);
  };

  const getPhaseIcon = (phase: string) => {
    switch (phase) {
      case 'initial': return <Lightbulb className="h-4 w-4 text-yellow-500" />;
      case 'development': return <Zap className="h-4 w-4 text-blue-500" />;
      case 'completion': return <Check className="h-4 w-4 text-green-500" />;
      default: return <Info className="h-4 w-4 text-gray-500" />;
    }
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 85) return 'bg-green-100 text-green-800 border-green-200';
    if (confidence >= 70) return 'bg-blue-100 text-blue-800 border-blue-200';
    if (confidence >= 55) return 'bg-yellow-100 text-yellow-800 border-yellow-200';
    return 'bg-gray-100 text-gray-800 border-gray-200';
  };

  const getCategoryColor = (category: string) => {
    const colors = {
      theme: 'bg-purple-100 text-purple-800',
      genre: 'bg-indigo-100 text-indigo-800',
      style: 'bg-cyan-100 text-cyan-800',
      audience: 'bg-pink-100 text-pink-800',
      format: 'bg-orange-100 text-orange-800',
      mood: 'bg-emerald-100 text-emerald-800',
      general: 'bg-gray-100 text-gray-800'
    };
    return colors[category as keyof typeof colors] || colors.general;
  };

  if (!text || text.length < 10) {
    return (
      <Card className={`${className} border-dashed border-gray-300`}>
        <CardContent className="pt-6">
          <div className="text-center text-sm text-gray-500">
            <Lightbulb className="h-8 w-8 mx-auto mb-2 text-gray-400" />
            Start writing to get AI-powered tag suggestions
            <div className="text-xs mt-1">Suggestions appear after 10+ characters</div>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <TooltipProvider>
      <Card className={className}>
        <CardHeader className="pb-3">
          <div className="flex items-center justify-between">
            <CardTitle className="text-lg flex items-center gap-2">
              {getPhaseIcon(currentPhase)}
              <span className="bg-gradient-to-r from-blue-500 to-purple-600 bg-clip-text text-transparent font-semibold">
                Nexus Tag Suggestions
              </span>
              <Badge variant="outline" className="text-xs">
                {analysisDepth} analysis
              </Badge>
            </CardTitle>
            
            {onAutoSaveModeChange && (
              <div className="flex items-center space-x-2">
                <Label htmlFor="auto-save" className="text-sm">Auto-save</Label>
                <Switch
                  id="auto-save"
                  checked={autoSaveMode}
                  onCheckedChange={onAutoSaveModeChange}
                />
              </div>
            )}
          </div>

          {/* Analysis Status */}
          <div className="flex items-center gap-2 text-xs text-gray-600">
            <Clock className="h-3 w-3" />
            Phase: {currentPhase}
            {processingTime > 0 && <span>• {processingTime}ms</span>}
            {nextUpdateThreshold > 0 && (
              <span>• Next update at {nextUpdateThreshold} words</span>
            )}
          </div>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error Handling */}
          {(suggestionError || autoSaveError) && (
            <Alert variant="destructive">
              <X className="h-4 w-4" />
              <AlertDescription>
                <div className="flex items-center justify-between">
                  <span>{suggestionError?.message || autoSaveError?.message}</span>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={clearError}
                    className="ml-2"
                  >
                    Retry
                  </Button>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Success Message */}
          {autoSaveSuccess && (
            <Alert>
              <Check className="h-4 w-4" />
              <AlertDescription>
                Tags auto-saved successfully!
              </AlertDescription>
            </Alert>
          )}

          {/* Loading State */}
          {isGenerating && (
            <div className="flex items-center gap-2 text-sm text-gray-600">
              <Loader2 className="h-4 w-4 animate-spin" />
              <span>Analyzing content for tag suggestions...</span>
            </div>
          )}

          {/* Suggestions List */}
          {suggestions.length > 0 && (
            <div className="space-y-3">
              <div className="grid gap-2">
                {suggestions.map((suggestion: TagSuggestion, index: number) => (
                  <div
                    key={`${suggestion.tag}-${index}`}
                    className={`p-3 rounded-lg border-2 transition-all cursor-pointer ${
                      selectedSuggestions.includes(suggestion.tag)
                        ? 'border-blue-500 bg-blue-50'
                        : 'border-gray-200 hover:border-gray-300'
                    }`}
                    onClick={() => !autoSaveMode && handleSuggestionToggle(suggestion.tag)}
                  >
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Badge className={getConfidenceColor(suggestion.confidence)}>
                          {suggestion.tag}
                        </Badge>
                        <Badge variant="outline" className={getCategoryColor(suggestion.category)}>
                          {suggestion.category}
                        </Badge>
                        <span className="text-xs text-gray-500">
                          {suggestion.confidence}% confidence
                        </span>
                      </div>
                      
                      {!autoSaveMode && (
                        <div className="flex items-center gap-1">
                          {selectedSuggestions.includes(suggestion.tag) ? (
                            <Check className="h-4 w-4 text-blue-500" />
                          ) : (
                            <div className="h-4 w-4 border-2 border-gray-300 rounded" />
                          )}
                        </div>
                      )}
                    </div>
                    
                    <div className="mt-2 text-xs text-gray-600">
                      {suggestion.reasoning}
                    </div>
                  </div>
                ))}
              </div>

              {/* Action Buttons (Manual Mode Only) */}
              {!autoSaveMode && (
                <div className="flex gap-2 pt-2">
                  <Button
                    onClick={handleAcceptSelected}
                    disabled={selectedSuggestions.length === 0 || isAutoSaving}
                    size="sm"
                  >
                    {isAutoSaving && <Loader2 className="h-3 w-3 mr-1 animate-spin" />}
                    Accept Selected ({selectedSuggestions.length})
                  </Button>
                  
                  <Button
                    variant="outline"
                    onClick={handleAcceptAll}
                    disabled={isAutoSaving}
                    size="sm"
                  >
                    Accept All
                  </Button>
                  
                  <Button
                    variant="ghost"
                    onClick={generateSuggestions}
                    disabled={isGenerating}
                    size="sm"
                  >
                    Regenerate
                  </Button>
                </div>
              )}
            </div>
          )}

          {/* Statistics */}
          {stats && (
            <div className="pt-3 border-t border-gray-200">
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowAnalysisDetails(!showAnalysisDetails)}
                className="text-xs"
              >
                {showAnalysisDetails ? 'Hide' : 'Show'} Suggestion Stats
              </Button>
              
              {showAnalysisDetails && (
                <div className="mt-2 text-xs text-gray-600 space-y-1">
                  <div>Total Suggestions: {(stats as any)?.totalSuggestions || 0}</div>
                  <div>Accepted: {(stats as any)?.acceptedSuggestions || 0}</div>
                  <div>Top Categories: {(stats as any)?.topCategories?.join(', ') || 'None'}</div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>
    </TooltipProvider>
  );
}

export default AITagSuggestions;

