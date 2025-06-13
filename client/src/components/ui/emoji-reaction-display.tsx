import { useState } from "react";
import { Button } from "./button";
import { Badge } from "./badge";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "./tooltip";
import { Users, Plus } from "lucide-react";
import { EmojiReactionPicker } from "./emoji-reaction-picker";

interface Reaction {
  emoji: string;
  count: number;
  users: Array<{
    id: string;
    name: string;
  }>;
  userReacted: boolean;
}

interface EmojiReactionDisplayProps {
  reactions: Reaction[];
  onReactionAdd: (emoji: string) => void;
  onReactionRemove: (emoji: string) => void;
  disabled?: boolean;
  showAddButton?: boolean;
  maxDisplayed?: number;
}

export function EmojiReactionDisplay({
  reactions,
  onReactionAdd,
  onReactionRemove,
  disabled = false,
  showAddButton = true,
  maxDisplayed = 6
}: EmojiReactionDisplayProps) {
  const [showAll, setShowAll] = useState(false);
  
  const sortedReactions = reactions.sort((a, b) => b.count - a.count);
  const displayedReactions = showAll ? sortedReactions : sortedReactions.slice(0, maxDisplayed);
  const hiddenCount = sortedReactions.length - maxDisplayed;

  const handleReactionClick = (emoji: string, userReacted: boolean) => {
    if (disabled) return;
    
    if (userReacted) {
      onReactionRemove(emoji);
    } else {
      onReactionAdd(emoji);
    }
  };

  const getUsersTooltip = (users: Array<{ id: string; name: string }>) => {
    if (users.length === 0) return "No reactions yet";
    if (users.length <= 3) {
      return users.map(u => u.name).join(", ");
    }
    return `${users.slice(0, 3).map(u => u.name).join(", ")} and ${users.length - 3} others`;
  };

  if (reactions.length === 0 && !showAddButton) {
    return null;
  }

  return (
    <TooltipProvider>
      <div className="flex items-center gap-1 flex-wrap">
        {displayedReactions.map((reaction) => (
          <Tooltip key={reaction.emoji}>
            <TooltipTrigger asChild>
              <Button
                variant={reaction.userReacted ? "secondary" : "outline"}
                size="sm"
                className={`h-7 px-2 text-xs border rounded-full transition-all hover:scale-105 ${
                  reaction.userReacted 
                    ? "bg-blue-100 border-blue-300 text-blue-700 dark:bg-blue-900/30 dark:border-blue-600 dark:text-blue-300" 
                    : "hover:bg-gray-50 dark:hover:bg-gray-800"
                } ${disabled ? "cursor-not-allowed opacity-50" : "cursor-pointer"}`}
                onClick={() => handleReactionClick(reaction.emoji, reaction.userReacted)}
                disabled={disabled}
              >
                <span className="mr-1">{reaction.emoji}</span>
                <span className="font-medium">{reaction.count}</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent>
              <div className="text-xs">
                <div className="font-medium mb-1">{reaction.emoji} {reaction.count} reactions</div>
                <div className="text-muted-foreground">
                  {getUsersTooltip(reaction.users)}
                </div>
              </div>
            </TooltipContent>
          </Tooltip>
        ))}

        {hiddenCount > 0 && !showAll && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => setShowAll(true)}
          >
            +{hiddenCount} more
          </Button>
        )}

        {showAll && hiddenCount > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground"
            onClick={() => setShowAll(false)}
          >
            Show less
          </Button>
        )}

        {showAddButton && (
          <EmojiReactionPicker
            onReactionSelect={onReactionAdd}
            disabled={disabled}
            size="sm"
          />
        )}
      </div>
    </TooltipProvider>
  );
}

// Helper component for displaying reaction summary
export function ReactionSummary({ reactions }: { reactions: Reaction[] }) {
  const totalReactions = reactions.reduce((sum, r) => sum + r.count, 0);
  const uniqueUsers = new Set(reactions.flatMap(r => r.users.map(u => u.id))).size;

  if (totalReactions === 0) return null;

  return (
    <div className="flex items-center gap-2 text-xs text-muted-foreground">
      <div className="flex items-center gap-1">
        <span className="font-medium">{totalReactions}</span>
        <span>reactions</span>
      </div>
      <div className="flex items-center gap-1">
        <Users className="h-3 w-3" />
        <span>{uniqueUsers} people</span>
      </div>
    </div>
  );
}