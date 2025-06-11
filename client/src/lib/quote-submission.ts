import { apiRequest } from '@/lib/queryClient';

export interface QuoteSubmissionData {
  quoteText: string;
  author: string;
  source?: string;
  reflection?: string;
  theme: string;
  tags?: string[];
}

export interface QuoteSubmissionOptions {
  bookId: number;
  user: any;
  enableAIReflection?: boolean;
}

export interface QuoteSubmissionResult {
  success: boolean;
  quote?: any;
  error?: string;
}

/**
 * Unified quote submission function used by both Quick Quote and regular Add Quote
 */
export async function submitQuote(
  data: QuoteSubmissionData,
  options: QuoteSubmissionOptions
): Promise<QuoteSubmissionResult> {
  try {
    console.log('🚀 Starting unified quote submission:', data);
    console.log('📖 Target book ID:', options.bookId);
    
    // Fetch fresh book data to prevent race conditions
    const freshResponse = await fetch(`/api/photo-stories/${options.bookId}`, {
      credentials: 'include'
    });
    
    if (!freshResponse.ok) {
      throw new Error(`Failed to fetch book data: ${freshResponse.status}`);
    }
    
    const freshBook = await freshResponse.json();
    const existingQuotes = freshBook?.storyData?.quotes || [];
    console.log('📝 Current quotes count:', existingQuotes.length);
    
    // Handle AI reflection generation for founding members
    let finalReflection = data.reflection || '';
    
    if (!finalReflection && options.enableAIReflection && options.user?.isFoundingAuthor) {
      console.log('🤖 Generating AI reflection for founding member');
      try {
        const aiResponse = await fetch('/api/ai/generate-quote-reflection', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({
            quoteText: data.quoteText,
            author: data.author,
            theme: data.theme,
            source: data.source || ''
          })
        });
        
        if (aiResponse.ok) {
          const aiResult = await aiResponse.json();
          finalReflection = aiResult.reflection || '';
          console.log('✨ AI-generated reflection:', finalReflection);
        } else {
          console.log('⚠️ AI reflection generation failed, proceeding without');
        }
      } catch (error) {
        console.log('⚠️ AI reflection error, proceeding without:', error);
      }
    }

    // Create standardized quote entry
    const newQuote = {
      id: Date.now(),
      quoteText: data.quoteText,
      author: data.author,
      source: data.source || '',
      contributor: {
        id: options.user?.id || 'unknown',
        name: `${options.user?.firstName || ''} ${options.user?.lastName || ''}`.trim() || 'Anonymous',
        profileImageUrl: options.user?.profileImageUrl || null
      },
      reflection: finalReflection,
      theme: data.theme,
      tags: data.tags || [],
      reactions: [],
      comments: [],
      createdAt: new Date().toISOString()
    };
    
    console.log('✨ Standardized quote created:', newQuote);
    
    // Update story data with new quote
    const updatedQuotes = [...existingQuotes, newQuote];
    console.log('📚 Updated quotes count:', updatedQuotes.length);
    
    // Preserve existing storyData structure
    const existingStoryData = freshBook?.storyData || {};
    const requestData = { 
      storyData: { 
        ...existingStoryData,
        quotes: updatedQuotes 
      } 
    };
    
    // Submit to API
    const response = await fetch(`/api/photo-stories/${options.bookId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestData),
      credentials: 'include',
    });
    
    if (!response.ok) {
      const errorText = await response.text();
      throw new Error(`API request failed: ${response.status} - ${errorText}`);
    }
    
    const result = await response.json();
    console.log('✅ Quote submitted successfully');
    
    return {
      success: true,
      quote: newQuote
    };
    
  } catch (error: any) {
    console.error('❌ Quote submission failed:', error);
    return {
      success: false,
      error: error.message
    };
  }
}

/**
 * Create optimistic quote entry for immediate UI updates
 */
export function createOptimisticQuote(
  data: QuoteSubmissionData,
  user: any
): any {
  return {
    id: Date.now(),
    quoteText: data.quoteText,
    author: data.author,
    source: data.source || '',
    contributor: {
      id: user?.id || 'unknown',
      name: `${user?.firstName || ''} ${user?.lastName || ''}`.trim() || 'Anonymous',
      profileImageUrl: user?.profileImageUrl || null
    },
    reflection: data.reflection || '',
    theme: data.theme,
    tags: data.tags || [],
    reactions: [],
    comments: [],
    createdAt: new Date().toISOString()
  };
}