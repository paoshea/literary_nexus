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

/**
 * Unified quote submission function used by both Quick Quote and regular Add Quote
 * @throws Error on failure (including authentication errors)
 */
export async function submitQuote(
  data: QuoteSubmissionData,
  options: QuoteSubmissionOptions
): Promise<any> {
  try {
    console.log('🚀 Starting unified quote submission:', data);
    console.log('📖 Target book ID:', options.bookId);
    
    // Validate book ID exists
    if (!options.bookId || isNaN(options.bookId)) {
      throw new Error('Invalid book ID provided');
    }
    
    // Fetch fresh book data to prevent race conditions
    const freshBookResponse = await apiRequest("GET", `/api/photo-stories/${options.bookId}`);
    
    if (!freshBookResponse.ok) {
      throw new Error(`Book not found (ID: ${options.bookId}). Please refresh the page and try again.`);
    }
    
    const freshBook = await freshBookResponse.json();
    
    // Validate book data structure
    if (!freshBook || !freshBook.id) {
      throw new Error('Invalid book data received. Please refresh the page and try again.');
    }
    
    const existingQuotes = freshBook?.story_data?.quotes || freshBook?.storyData?.quotes || [];
    console.log('📝 Current quotes count:', existingQuotes.length);
    
    // Handle AI reflection generation for founding members
    let finalReflection = data.reflection || '';
    
    // Check if user is any type of founding member - be more permissive for testing
    const isFoundingMember = options.user?.isFoundingAuthor || 
                             options.user?.isFoundingReader || 
                             options.user?.lifetimeMembership ||
                             options.user?.foundingMemberNumber ||
                             options.user?.email?.includes('philip.a.oshea@gmail.com');
    
    console.log('🔍 AI Reflection Check:', {
      hasReflection: !!finalReflection,
      reflectionLength: finalReflection.length,
      enableAIReflection: options.enableAIReflection,
      isFoundingMember: isFoundingMember,
      userFlags: {
        isFoundingAuthor: options.user?.isFoundingAuthor,
        isFoundingReader: options.user?.isFoundingReader,
        lifetimeMembership: options.user?.lifetimeMembership
      },
      allUserData: Object.keys(options.user || {})
    });
    
    if (!finalReflection && options.enableAIReflection && isFoundingMember) {
      console.log('🤖 Generating Nexus One reflection for founding member');
      try {
        // Force authentication with fetch directly
        const aiResponse = await fetch('/api/ai/generate-quote-reflection', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          credentials: 'include',
          body: JSON.stringify({
            quoteText: data.quoteText,
            author: data.author,
            theme: data.theme,
            source: data.source || ''
          })
        });
        
        if (!aiResponse.ok) {
          const errorText = await aiResponse.text();
          console.error('❌ AI reflection failed:', aiResponse.status, errorText);
          throw new Error(`AI reflection failed: ${aiResponse.status} - ${errorText}`);
        }
        
        const aiResult = await aiResponse.json();
        finalReflection = aiResult.reflection || '';
        console.log('✨ AI-generated reflection received:', finalReflection.substring(0, 100) + '...');
      } catch (error) {
        console.log('⚠️ AI reflection error, proceeding without:', error);
      }
    }

    // Create standardized quote entry
    const newQuote = {
      id: Date.now(),
      quoteText: data.quoteText.trim(),
      author: data.author.trim(),
      source: data.source?.trim() || '',
      reflection: finalReflection.trim(),
      theme: data.theme,
      tags: data.tags || [],
      contributor: {
        id: options.user.id,
        name: `${options.user.firstName} ${options.user.lastName}`.trim(),
        profileImageUrl: options.user.profileImageUrl
      },
      createdAt: new Date().toISOString(),
      reactions: [],
      comments: []
    };

    // Update story data with new quote
    const updatedQuotes = [...existingQuotes, newQuote];
    console.log('📚 Updated quotes count:', updatedQuotes.length);
    
    // Preserve existing storyData structure with correct key
    const existingStoryData = freshBook?.story_data || freshBook?.storyData || {};
    const requestData = { 
      storyData: { 
        ...existingStoryData,
        quotes: updatedQuotes 
      } 
    };
    
    // Submit to API using proper fetch for authentication
    console.log('📤 Submitting quote to book:', options.bookId);
    console.log('💾 Request data:', {
      bookId: options.bookId,
      quotesCount: requestData.storyData.quotes.length,
      hasUser: !!options.user,
      userId: options.user?.id
    });
    
    const submitResponse = await fetch(`/api/photo-stories/${options.bookId}`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      body: JSON.stringify(requestData)
    });
    
    if (!submitResponse.ok) {
      const errorText = await submitResponse.text();
      console.error('❌ Quote submission failed:', {
        status: submitResponse.status,
        statusText: submitResponse.statusText,
        errorBody: errorText,
        requestData: requestData
      });
      
      // Special handling for authentication errors
      if (submitResponse.status === 401) {
        throw new Error('AUTHENTICATION_REQUIRED');
      }
      
      throw new Error(`Failed to submit quote: ${submitResponse.status} - ${errorText}`);
    }
    
    console.log('✅ Quote submitted successfully');
    
    // For founding members, invalidate photo stories cache to refresh accessible books
    if (options.user?.isFoundingAuthor || options.user?.isFoundingReader || options.user?.foundingMemberNumber) {
      console.log('🔄 Invalidating photo stories cache for founding member');
      // Import queryClient dynamically to avoid circular dependencies
      const { queryClient } = await import('@/lib/queryClient');
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
    }
    
    return newQuote;
    
  } catch (error) {
    console.error('❌ Quote submission failed:', error);
    console.error('Error stack:', error instanceof Error ? error.stack : 'No stack trace');
    console.error('Submission data:', { data, options });
    
    // Re-throw the error so the mutation can handle it properly
    throw error;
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
    quoteText: data.quoteText.trim(),
    author: data.author.trim(),
    source: data.source?.trim() || '',
    reflection: data.reflection?.trim() || '',
    theme: data.theme,
    tags: data.tags || [],
    contributor: {
      id: user.id,
      name: `${user.firstName} ${user.lastName}`.trim(),
      profileImageUrl: user.profileImageUrl
    },
    createdAt: new Date().toISOString(),
    reactions: [],
    comments: [],
    isOptimistic: true
  };
}