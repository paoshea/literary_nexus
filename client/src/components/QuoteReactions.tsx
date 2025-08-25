import React, { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { Button } from '@/components/ui/button';
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';
import { Smile, Heart, ThumbsUp, ThumbsDown, Laugh, Angry, AlertCircle, Frown } from 'lucide-react';
import { cn } from '@/lib/utils';

interface QuoteReactionsProps {
  storyId: number;
  storyType: 'photo-story' | 'published-story';
  quoteIndex: number;
  className?: string;
}

interface Reaction {
  emoji: string;
  emojiCode: string;
  count: number;
  users: Array<{
    userId: string;
    userName: string;
    createdAt: string;
  }>;
}

interface UserReactions {
  [quoteIndex: number]: Array<{
    id: number;
    emoji: string;
    emojiCode: string;
    createdAt: string;
  }>;
}

const AVAILABLE_EMOJIS = [
  { emoji: '❤️', code: 'heart', icon: Heart, label: 'Love' },
  { emoji: '👍', code: 'thumbs_up', icon: ThumbsUp, label: 'Like' },
  { emoji: '👎', code: 'thumbs_down', icon: ThumbsDown, label: 'Dislike' },
  { emoji: '😂', code: 'laughing', icon: Laugh, label: 'Funny' },
  { emoji: '😢', code: 'sad', icon: Frown, label: 'Sad' },
  { emoji: '😮', code: 'surprised', icon: AlertCircle, label: 'Surprised' },
  { emoji: '😠', code: 'angry', icon: Angry, label: 'Angry' },
];

export function QuoteReactions({ storyId, storyType, quoteIndex, className }: QuoteReactionsProps) {
  const [isPopoverOpen, setIsPopoverOpen] = useState(false);
  const queryClient = useQueryClient();

  // Fetch reactions for this specific quote
  const { data: reactionsData } = useQuery({
    queryKey: ['quote-reactions', storyType, storyId, quoteIndex],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/quote-reactions/${storyType}/${storyId}/${quoteIndex}`);
      return await response.json();
    },
  });

  // Fetch user's reactions for this story
  const { data: userReactionsData } = useQuery({
    queryKey: ['user-reactions', storyType, storyId],
    queryFn: async () => {
      const response = await apiRequest('GET', `/api/quote-reactions/user/${storyType}/${storyId}`);
      const jsonData = await response.json();
      console.log('Parsed JSON data:', jsonData);
      return jsonData;
    },
  });

  const addReactionMutation = useMutation({
    mutationFn: async (reactionData: { emoji: string; emojiCode: string }) => {
      const response = await apiRequest('POST', '/api/quote-reactions', {
        [storyType === 'photo-story' ? 'photoStoryId' : 'publishedStoryId']: storyId,
        quoteIndex,
        emoji: reactionData.emoji,
        emojiCode: reactionData.emojiCode,
      });
      return await response.json();
    },
    onSuccess: () => {
      // Invalidate and refetch reactions
      queryClient.invalidateQueries({ queryKey: ['quote-reactions', storyType, storyId, quoteIndex] });
      queryClient.invalidateQueries({ queryKey: ['user-reactions', storyType, storyId] });
      setIsPopoverOpen(false);
    },
  });

  const reactions: Reaction[] = (reactionsData as any)?.reactions || [];
  const userReactions: UserReactions = (userReactionsData as any)?.userReactions || {};
  const userQuoteReactions = userReactions[quoteIndex] || [];
  
  // Debug data extraction
  console.log('Extracted userReactions:', userReactions);
  console.log('userReactionsData structure:', userReactionsData);
  
  // Debug the quote index and user reactions
  console.log(`QuoteReactions Debug - quoteIndex: ${quoteIndex}`);
  console.log('userReactions keys:', Object.keys(userReactions));
  console.log('full userReactions object:', userReactions);
  console.log('userQuoteReactions for this quote:', userQuoteReactions);

  const handleEmojiClick = (emoji: string, emojiCode: string) => {
    console.log('handleEmojiClick called:', { emoji, emojiCode, storyId, storyType, quoteIndex });
    addReactionMutation.mutate({ emoji, emojiCode });
  };

  const getUserReactionForEmoji = (emojiCode: string) => {
    const found = userQuoteReactions.find(reaction => reaction.emojiCode === emojiCode);
    console.log(`getUserReactionForEmoji(${emojiCode}): found =`, found, 'from reactions:', userQuoteReactions);
    return found;
  };

  const getReactionCount = (emojiCode: string) => {
    const reaction = reactions.find(r => r.emojiCode === emojiCode);
    return reaction?.count || 0;
  };

  const getTotalReactions = () => {
    return reactions.reduce((total, reaction) => total + reaction.count, 0);
  };

  const getTopReactions = () => {
    return reactions
      .filter(reaction => reaction.count > 0)
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);
  };

  return (
    <div className={cn("flex items-center gap-1 sm:gap-2", className)}>
      {/* Display top reactions */}
      {getTopReactions().map((reaction) => {
        const userHasReacted = getUserReactionForEmoji(reaction.emojiCode);
        const emojiData = AVAILABLE_EMOJIS.find(e => e.code === reaction.emojiCode);
        
        return (
          <TooltipProvider key={reaction.emojiCode}>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant={userHasReacted ? "default" : "outline"}
                  size="sm"
                  className={cn(
                    "h-6 px-1.5 sm:h-8 sm:px-2 text-xs sm:text-sm transition-all duration-200 min-w-0",
                    userHasReacted && "bg-blue-50 border-blue-200 text-blue-700 hover:bg-blue-100"
                  )}
                  onClick={() => handleEmojiClick(reaction.emoji, reaction.emojiCode)}
                  disabled={addReactionMutation.isPending}
                >
                  <span className="text-sm sm:text-base mr-0.5 sm:mr-1">{reaction.emoji}</span>
                  <span className="text-xs">{reaction.count}</span>
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <div className="text-sm">
                  <div className="font-medium">{emojiData?.label || reaction.emojiCode}</div>
                  <div className="text-xs text-muted-foreground">
                    {reaction.users.slice(0, 3).map(user => user.userName).join(', ')}
                    {reaction.users.length > 3 && ` and ${reaction.users.length - 3} more`}
                  </div>
                </div>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
        );
      })}

      {/* Add reaction button */}
      <Popover open={isPopoverOpen} onOpenChange={setIsPopoverOpen}>
        <PopoverTrigger asChild>
          <Button
            variant="outline"
            size="sm"
            className="h-6 px-1.5 sm:h-8 sm:px-2 text-muted-foreground hover:text-foreground min-w-0"
          >
            <Smile className="h-3 w-3 sm:h-4 sm:w-4" />
            {getTotalReactions() === 0 && (
              <span className="ml-1 text-xs hidden sm:inline">React</span>
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent className="w-auto p-2" align="start" side="top">
          <div className="grid grid-cols-4 gap-1">
            {AVAILABLE_EMOJIS.map((emojiData) => {
              const userHasReacted = getUserReactionForEmoji(emojiData.code);
              const count = getReactionCount(emojiData.code);
              
              return (
                <TooltipProvider key={emojiData.code}>
                  <Tooltip>
                    <TooltipTrigger asChild>
                      <Button
                        variant={userHasReacted ? "default" : "ghost"}
                        size="sm"
                        className={cn(
                          "h-8 w-8 sm:h-10 sm:w-10 p-0 text-base sm:text-lg hover:scale-110 transition-all duration-200 relative",
                          userHasReacted && "bg-blue-50 border-blue-200"
                        )}
                        onClick={() => handleEmojiClick(emojiData.emoji, emojiData.code)}
                        disabled={addReactionMutation.isPending}
                      >
                        {emojiData.emoji}
                        {count > 0 && (
                          <span className="absolute -top-1 -right-1 bg-blue-500 text-white text-xs rounded-full h-3 w-3 sm:h-4 sm:w-4 flex items-center justify-center text-[10px] sm:text-xs">
                            {count}
                          </span>
                        )}
                      </Button>
                    </TooltipTrigger>
                    <TooltipContent>
                      <span>{emojiData.label}</span>
                    </TooltipContent>
                  </Tooltip>
                </TooltipProvider>
              );
            })}
          </div>
        </PopoverContent>
      </Popover>

      {/* Show total reactions count if there are reactions */}
      {getTotalReactions() > 0 && (
        <span className="text-xs text-muted-foreground ml-1">
          {getTotalReactions()} reaction{getTotalReactions() !== 1 ? 's' : ''}
        </span>
      )}
    </div>
  );
}