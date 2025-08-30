import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/ui/tooltip";
import { Heart, Smile, ThumbsUp, ThumbsDown, Star, Zap, Flame, Eye, Lightbulb, Clock } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/hooks/useAuth";

interface ChapterEmojiReactionsProps {
  chapterId: number;
  bookId: number;
}

const EMOJI_OPTIONS = [
  { emoji: "❤️", label: "Love it", icon: Heart, color: "text-red-500" },
  { emoji: "😊", label: "Happy", icon: Smile, color: "text-yellow-500" },
  { emoji: "👍", label: "Like", icon: ThumbsUp, color: "text-green-500" },
  { emoji: "👎", label: "Dislike", icon: ThumbsDown, color: "text-red-400" },
  { emoji: "⭐", label: "Amazing", icon: Star, color: "text-yellow-400" },
  { emoji: "⚡", label: "Exciting", icon: Zap, color: "text-blue-500" },
  { emoji: "🔥", label: "Hot", icon: Flame, color: "text-orange-500" },
  { emoji: "👀", label: "Interesting", icon: Eye, color: "text-purple-500" },
  { emoji: "💡", label: "Insightful", icon: Lightbulb, color: "text-amber-500" },
  { emoji: "⏰", label: "Need time", icon: Clock, color: "text-gray-500" }
];

interface ReactionData {
  reactions: any[];
  summary: Array<{
    emoji: string;
    emojiLabel: string;
    count: number;
    averageIntensity: number;
  }>;
  totalReactions: number;
}

interface UserReaction {
  id: number;
  emoji: string;
  emojiLabel: string;
  intensity: number;
  createdAt: Date;
}

export default function ChapterEmojiReactions({ chapterId, bookId }: ChapterEmojiReactionsProps) {
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  // Fetch chapter reactions summary
  const { data: reactionData, isLoading } = useQuery<ReactionData>({
    queryKey: [`/api/chapters/${chapterId}/reactions`],
    enabled: !!chapterId,
  });

  // Fetch user's reactions for this chapter
  const { data: userReactions } = useQuery<UserReaction[]>({
    queryKey: [`/api/chapters/${chapterId}/my-reactions`],
    enabled: !!chapterId && isAuthenticated,
  });

  // Create reaction mutation
  const createReactionMutation = useMutation({
    mutationFn: async ({ emoji, emojiLabel, intensity }: { emoji: string; emojiLabel: string; intensity: number }) => {
      return apiRequest("POST", `/api/chapters/${chapterId}/reactions`, {
        emoji,
        emojiLabel,
        intensity,
        bookId,
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/chapters/${chapterId}/reactions`] });
      queryClient.invalidateQueries({ queryKey: [`/api/chapters/${chapterId}/my-reactions`] });
      toast({
        title: "Reaction added",
        description: "Your reaction has been saved successfully",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to add reaction. Please try again.",
        variant: "destructive",
      });
    },
  });

  // Delete reaction mutation
  const deleteReactionMutation = useMutation({
    mutationFn: async (emoji: string) => {
      return apiRequest("DELETE", `/api/chapters/${chapterId}/reactions/${encodeURIComponent(emoji)}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: [`/api/chapters/${chapterId}/reactions`] });
      queryClient.invalidateQueries({ queryKey: [`/api/chapters/${chapterId}/my-reactions`] });
      toast({
        title: "Reaction removed",
        description: "Your reaction has been removed",
      });
    },
    onError: (error) => {
      toast({
        title: "Error",
        description: "Failed to remove reaction. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleEmojiClick = (emojiOption: typeof EMOJI_OPTIONS[0]) => {
    if (!isAuthenticated) {
      toast({
        title: "Sign in required",
        description: "Please sign in to react to chapters",
        variant: "destructive",
      });
      return;
    }

    const userHasReaction = userReactions?.some((r: any) => r.emoji === emojiOption.emoji);

    if (userHasReaction) {
      deleteReactionMutation.mutate(emojiOption.emoji);
    } else {
      createReactionMutation.mutate({
        emoji: emojiOption.emoji,
        emojiLabel: emojiOption.label,
        intensity: 1,
      });
    }
  };

  const getReactionCount = (emoji: string) => {
    return reactionData?.summary?.find((r: any) => r.emoji === emoji)?.count || 0;
  };

  const userHasReaction = (emoji: string) => {
    return userReactions?.some((r: any) => r.emoji === emoji) || false;
  };

  if (isLoading) {
    return (
      <Card className="w-full">
        <CardContent className="p-4">
          <div className="animate-pulse flex space-x-2">
            {Array.from({ length: 5 }).map((_, i) => (
              <div key={i} className="h-10 w-16 bg-gray-200 dark:bg-gray-700 rounded"></div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="w-full">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Heart className="h-5 w-5 text-red-500" />
          Chapter Reactions
          {(reactionData?.totalReactions ?? 0) > 0 && (
            <Badge variant="secondary">{reactionData?.totalReactions}</Badge>
          )}
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Quick Reaction Buttons */}
        <div className="flex flex-wrap gap-2">
          {EMOJI_OPTIONS.slice(0, 6).map((emojiOption) => {
            const count = getReactionCount(emojiOption.emoji);
            const hasReacted = userHasReaction(emojiOption.emoji);
            const IconComponent = emojiOption.icon;

            return (
              <TooltipProvider key={emojiOption.emoji}>
                <Tooltip>
                  <TooltipTrigger asChild>
                    <Button
                      variant={hasReacted ? "default" : "outline"}
                      size="sm"
                      onClick={() => handleEmojiClick(emojiOption)}
                      className={`flex items-center gap-2 ${hasReacted ? 'ring-2 ring-primary' : ''}`}
                      disabled={createReactionMutation.isPending || deleteReactionMutation.isPending}
                    >
                      <span className="text-base">{emojiOption.emoji}</span>
                      <IconComponent className={`h-4 w-4 ${emojiOption.color}`} />
                      {count > 0 && <span className="text-xs">{count}</span>}
                    </Button>
                  </TooltipTrigger>
                  <TooltipContent>
                    <p>{emojiOption.label}</p>
                  </TooltipContent>
                </Tooltip>
              </TooltipProvider>
            );
          })}

          {/* More Options Popover */}
          <Popover>
            <PopoverTrigger asChild>
              <Button variant="outline" size="sm">
                <span className="text-base">😊</span>
                <span className="text-xs ml-1">+</span>
              </Button>
            </PopoverTrigger>
            <PopoverContent className="w-80" align="start">
              <div className="grid grid-cols-5 gap-2">
                {EMOJI_OPTIONS.map((emojiOption) => {
                  const count = getReactionCount(emojiOption.emoji);
                  const hasReacted = userHasReaction(emojiOption.emoji);
                  const IconComponent = emojiOption.icon;

                  return (
                    <Button
                      key={emojiOption.emoji}
                      variant={hasReacted ? "default" : "ghost"}
                      size="sm"
                      onClick={() => handleEmojiClick(emojiOption)}
                      className={`flex flex-col items-center gap-1 h-auto py-2 ${hasReacted ? 'ring-2 ring-primary' : ''}`}
                      disabled={createReactionMutation.isPending || deleteReactionMutation.isPending}
                    >
                      <span className="text-lg">{emojiOption.emoji}</span>
                      <IconComponent className={`h-3 w-3 ${emojiOption.color}`} />
                      <span className="text-xs">{emojiOption.label}</span>
                      {count > 0 && <Badge variant="secondary" className="text-xs px-1">{count}</Badge>}
                    </Button>
                  );
                })}
              </div>
            </PopoverContent>
          </Popover>
        </div>

        {/* Reaction Summary */}
        {reactionData?.summary && reactionData.summary.length > 0 && (
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium mb-2">Top Reactions</h4>
            <div className="space-y-2">
              {reactionData.summary.slice(0, 3).map((reaction: any) => {
                const emojiOption = EMOJI_OPTIONS.find(opt => opt.emoji === reaction.emoji);
                const IconComponent = emojiOption?.icon || Heart;
                const color = emojiOption?.color || "text-gray-500";

                return (
                  <div key={reaction.emoji} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">{reaction.emoji}</span>
                      <IconComponent className={`h-4 w-4 ${color}`} />
                      <span className="text-sm">{reaction.emojiLabel}</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="outline">{reaction.count}</Badge>
                      {reaction.averageIntensity && (
                        <span className="text-xs text-muted-foreground">
                          Avg: {parseFloat(reaction.averageIntensity).toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* User's Current Reactions */}
        {userReactions && userReactions.length > 0 && (
          <div className="border-t pt-4">
            <h4 className="text-sm font-medium mb-2">Your Reactions</h4>
            <div className="flex flex-wrap gap-2">
              {userReactions.map((reaction: any) => {
                const emojiOption = EMOJI_OPTIONS.find(opt => opt.emoji === reaction.emoji);
                const IconComponent = emojiOption?.icon || Heart;
                const color = emojiOption?.color || "text-gray-500";

                return (
                  <Badge key={reaction.emoji} variant="default" className="flex items-center gap-1">
                    <span>{reaction.emoji}</span>
                    <IconComponent className={`h-3 w-3 ${color}`} />
                    <span className="text-xs">{reaction.emojiLabel}</span>
                  </Badge>
                );
              })}
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}