import { useQuery } from "@tanstack/react-query";
import { useEffect, useState } from "react";

export function useHasQuotes() {
  // Check localStorage for immediate feedback after adding a quote
  const [hasLocalQuote, setHasLocalQuote] = useState(() => {
    try {
      return localStorage.getItem('hasQuotes') === 'true';
    } catch {
      return false;
    }
  });

  // Query user's photo stories to check for quote books
  const { data: stories } = useQuery({
    queryKey: ["/api/photo-stories"],
    staleTime: 1000 * 60 * 5, // 5 minutes
    gcTime: 1000 * 60 * 10, // 10 minutes
  });

  // Check if user has any quotes in their quote books
  const hasQuotesFromServer = Array.isArray(stories) && stories.some((story: any) => 
    story.template === 'quote_book' && 
    story.storyData?.quotes?.length > 0
  );

  // Listen for localStorage changes (for cross-tab sync)
  useEffect(() => {
    const handleStorageChange = () => {
      setHasLocalQuote(localStorage.getItem('hasQuotes') === 'true');
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // Return true if either local flag is set OR server confirms quotes exist
  return hasLocalQuote || hasQuotesFromServer;
}

// Helper function to mark that user has quotes (call after successful quote creation)
export function markUserHasQuotes() {
  try {
    localStorage.setItem('hasQuotes', 'true');
  } catch {
    // Ignore localStorage errors in private browsing
  }
}