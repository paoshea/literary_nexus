import { useState, useEffect, useCallback } from 'react';
import { useMutation, useQuery } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';

export interface TagSuggestion {
  tag: string;
  confidence: number;
  reasoning: string;
  category: string;
}

export interface AITagSuggestionResponse {
  suggestions: TagSuggestion[];
  analysisDepth: 'shallow' | 'moderate' | 'deep';
  nextUpdateThreshold: number;
  processingTime: number;
}

interface UseAITagSuggestionsProps {
  contentType: 'book' | 'chapter' | 'quote' | 'photo_story';
  contentId: number;
  text: string;
  currentTags: string[];
  enabled?: boolean;
  autoSaveMode?: boolean;
  userId?: string;
}

interface UseAITagSuggestionsReturn {
  // Current suggestions data
  suggestions: TagSuggestion[];
  analysisDepth: 'shallow' | 'moderate' | 'deep';
  processingTime: number;

  // Loading states
  isGenerating: boolean;
  isAutoSaving: boolean;

  // Error states
  suggestionError: Error | null;
  autoSaveError: Error | null;

  // Success states
  lastSuggestionTime: Date | null;
  autoSaveSuccess: boolean;

  // Analysis metadata
  currentPhase: 'initial' | 'development' | 'completion';
  nextUpdateThreshold: number;

  // Statistics
  stats: any; // You can define this more specifically if needed

  // Actions
  generateSuggestions: () => void;
  acceptSuggestions: (tags: string[]) => void;
  autoSaveTags: (tags: string[]) => void;
  retryGeneration: (data: any) => void;
  clearError: () => void;
}

export function useAITagSuggestions({
  contentType,
  contentId,
  text,
  currentTags,
  enabled = true,
  autoSaveMode = false,
  userId = ''
  }: UseAITagSuggestionsProps): UseAITagSuggestionsReturn {
  const [debouncedText, setDebouncedText] = useState(text);
  const [analysisPhase, setAnalysisPhase] = useState<'initial' | 'development' | 'completion'>('initial');
  const [lastUpdateThreshold, setLastUpdateThreshold] = useState(0);

  // Debounce text changes to avoid excessive API calls
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedText(text);
    }, 500); // Reduced to 500ms for faster testing

    return () => clearTimeout(timer);
  }, [text]);

  // Determine analysis phase based on text length
  useEffect(() => {
    const wordCount = text.split(' ').length;
    
    if (wordCount < 100) {
      setAnalysisPhase('initial');
    } else if (wordCount < 500) {
      setAnalysisPhase('development');
    } else {
      setAnalysisPhase('completion');
    }
  }, [text]);

  // Generate AI tag suggestions
  const generateSuggestions = useMutation({
    mutationFn: async (requestData: {
      contentType: string;
      contentId: number;
      text: string;
      currentTags: string[];
      analysisPhase: string;
    }) => {
      const response = await fetch('/api/tags/ai-suggestions', {
        method: 'POST',
        body: JSON.stringify(requestData),
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to generate tag suggestions');
      }
      
      const data = await response.json();
      return data as AITagSuggestionResponse;
    }
  });

  // Auto-save tags mutation
  const autoSaveTags = useMutation({
    mutationFn: async (requestData: {
      contentType: string;
      contentId: number;
      suggestedTags: string[];
      userApproval: 'pending' | 'accepted' | 'modified';
      userId: string;
    }) => {
      const response = await fetch('/api/tags/auto-save', {
        method: 'POST',
        body: JSON.stringify(requestData),
        headers: {
          'Content-Type': 'application/json'
        }
      });
      
      if (!response.ok) {
        throw new Error('Failed to auto-save tags');
      }
      
      const data = await response.json();
      return data as { success: boolean; autoSaved: boolean };
    }
  });

  // Get tag suggestion statistics
  const { data: suggestionStats } = useQuery({
    queryKey: ['/api/tags/suggestion-stats'],
    enabled: enabled
  });

  // Trigger suggestions when conditions are met
  useEffect(() => {
    console.log('🏷️ AI Tag Suggestions Hook - Trigger Check:', {
      enabled,
      debouncedText: debouncedText ? debouncedText.substring(0, 50) : 'empty',
      debouncedTextLength: debouncedText.length,
      hasTrimmedText: !!debouncedText.trim()
    });

    if (!enabled || !debouncedText.trim()) {
      console.log('❌ AI Tag Suggestions disabled or no text');
      return;
    }

    // Enhanced logic for short content (quotes)
    const textLength = debouncedText.length;
    const wordCount = debouncedText.split(' ').filter(word => word.length > 0).length;
    
    console.log('🔍 AI Tag Suggestions detailed check:', {
      textLength,
      wordCount,
      contentType,
      text: debouncedText.substring(0, 100) + '...'
    });

    // Higher threshold for quotes - require 20+ words for meaningful AI analysis
    const minLength = contentType === 'quote' ? 100 : 50;
    const minWords = contentType === 'quote' ? 20 : 10;
    
    if (textLength < minLength || wordCount < minWords) {
      console.log('Text too short for AI suggestions:', { textLength, minLength, wordCount, minWords });
      return;
    }

    const shouldUpdate = 
      wordCount >= lastUpdateThreshold || 
      (analysisPhase === 'initial' && wordCount >= (contentType === 'quote' ? 20 : 25)) ||
      (analysisPhase === 'development' && wordCount >= 100) ||
      (analysisPhase === 'completion' && wordCount >= 300);

    if (shouldUpdate && !generateSuggestions.isPending) {
      console.log('Triggering AI tag suggestions for', contentType);
      generateSuggestions.mutate({
        contentType,
        contentId,
        text: debouncedText,
        currentTags,
        analysisPhase
      });
    }
  }, [debouncedText, analysisPhase, lastUpdateThreshold, currentTags, enabled, contentType]);

  // Update threshold when suggestions are received
  useEffect(() => {
    if (generateSuggestions.data?.nextUpdateThreshold) {
      setLastUpdateThreshold(generateSuggestions.data.nextUpdateThreshold);
    }
  }, [generateSuggestions.data]);

  // Auto-save tags if in auto-save mode
  const handleAutoSaveTags = useCallback((tags: string[]) => {
    if (autoSaveMode && tags.length > 0) {
      autoSaveTags.mutate({
        contentType,
        contentId,
        suggestedTags: tags,
        userApproval: 'pending',
        userId
      });
    }
  }, [autoSaveMode, contentType, contentId, autoSaveTags, userId]);

  // Accept suggestions (manual mode)
  const acceptSuggestions = useCallback(async (selectedTags: string[]) => {
    console.log('🏷️ Accepting tags:', selectedTags);
    console.log('🏷️ Auto-save request data:', {
      contentType,
      contentId,
      suggestedTags: selectedTags,
      userApproval: 'accepted',
      userId,
      userIdType: typeof userId,
      userIdLength: userId?.length
    });
    
    autoSaveTags.mutate({
      contentType,
      contentId,
      suggestedTags: selectedTags,
      userApproval: 'accepted',
      userId
    });
  }, [contentType, contentId, autoSaveTags, userId]);

  return {
    // Current suggestions data
    suggestions: generateSuggestions.data?.suggestions || [],
    analysisDepth: generateSuggestions.data?.analysisDepth || 'shallow',
    processingTime: generateSuggestions.data?.processingTime || 0,
    
    // Loading states
    isGenerating: generateSuggestions.isPending,
    isAutoSaving: autoSaveTags.isPending,
    
    // Error states
    suggestionError: generateSuggestions.error,
    autoSaveError: autoSaveTags.error,
    
    // Success states
    lastSuggestionTime: generateSuggestions.data ? new Date() : null,
    autoSaveSuccess: autoSaveTags.isSuccess,
    
    // Analysis metadata
    currentPhase: analysisPhase,
    nextUpdateThreshold: generateSuggestions.data?.nextUpdateThreshold || 0,
    
    // Statistics
    stats: suggestionStats,
    
    // Actions
    generateSuggestions: () => {
      console.log('🔄 Regenerating AI suggestions manually');
      generateSuggestions.mutate({
        contentType,
        contentId,
        text: debouncedText,
        currentTags,
        analysisPhase
      });
    },
    acceptSuggestions,
    autoSaveTags: handleAutoSaveTags,
    
    // Manual controls
    retryGeneration: generateSuggestions.mutate,
    clearError: () => {
      generateSuggestions.reset();
      autoSaveTags.reset();
    }
  };
}