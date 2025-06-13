import { useState } from "react";
import { Button } from "./button";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { Smile } from "lucide-react";

interface EmojiReactionPickerProps {
  onReactionSelect: (emoji: string) => void;
  disabled?: boolean;
  size?: "sm" | "md" | "lg";
}

const EMOJI_CATEGORIES = {
  "Writing Motivation": ["💪", "🚀", "✨", "🎯", "⚡", "🔥", "💡", "🌟"],
  "Progress": ["✅", "🎉", "👏", "🏆", "📈", "💯", "🎊", "🥳"],
  "Emotions": ["❤️", "😍", "🤩", "😊", "😂", "🥰", "😎", "🤗"],
  "Support": ["👍", "💖", "🙌", "💪", "🤝", "👊", "💝", "🫶"],
  "Creative": ["🎨", "📝", "✍️", "📚", "💭", "🌈", "🎭", "🎪"]
};

export function EmojiReactionPicker({ 
  onReactionSelect, 
  disabled = false, 
  size = "md" 
}: EmojiReactionPickerProps) {
  const [isOpen, setIsOpen] = useState(false);

  const handleEmojiSelect = (emoji: string) => {
    onReactionSelect(emoji);
    setIsOpen(false);
  };

  const buttonSizes = {
    sm: "h-6 w-6 text-xs",
    md: "h-8 w-8 text-sm", 
    lg: "h-10 w-10 text-base"
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen}>
      <PopoverTrigger asChild>
        <Button
          variant="outline"
          size="sm"
          disabled={disabled}
          className={`${buttonSizes[size]} hover:bg-blue-50 dark:hover:bg-blue-900/20 border-blue-200 dark:border-blue-800`}
        >
          <Smile className="h-3 w-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent className="w-80 p-4" side="top" align="center">
        <div className="space-y-4">
          <h4 className="font-semibold text-sm text-center">Add Reaction</h4>
          
          {Object.entries(EMOJI_CATEGORIES).map(([category, emojis]) => (
            <div key={category} className="space-y-2">
              <h5 className="text-xs font-medium text-muted-foreground">{category}</h5>
              <div className="grid grid-cols-8 gap-1">
                {emojis.map((emoji) => (
                  <Button
                    key={emoji}
                    variant="ghost"
                    className="h-8 w-8 p-0 text-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 rounded-md"
                    onClick={() => handleEmojiSelect(emoji)}
                  >
                    {emoji}
                  </Button>
                ))}
              </div>
            </div>
          ))}
          
          <div className="border-t pt-3">
            <p className="text-xs text-muted-foreground text-center">
              Click an emoji to add your reaction
            </p>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}