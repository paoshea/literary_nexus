import { useEffect, useState } from "react";

interface Quote {
  text: string;
  author?: string;
  theme?: string;
}

const bookQuotes: Quote[] = [
  // Reader Quotes - The Time Travelers
  {
    text: "Books are the nearest thing to a time machine humans have ever made.",
    author: "Unknown",
    theme: "readers"
  },
  {
    text: "Every book is a secret door—open it, and you step into another life.",
    author: "Unknown",
    theme: "readers"
  },
  {
    text: "Reading is the act of borrowing someone else's eyes to see the world anew.",
    author: "Unknown",
    theme: "readers"
  },
  {
    text: "In the quiet turning of pages, readers rewrite themselves.",
    author: "Unknown",
    theme: "readers"
  },
  {
    text: "To read is to hold a conversation with the past, and sometimes, with your future self.",
    author: "Unknown",
    theme: "readers"
  },
  
  // Author Quotes - The Time Architects
  {
    text: "Authors don't just tell stories—they carve footprints across time, guiding the future with words forged in the present.",
    author: "Unknown",
    theme: "authors"
  },
  {
    text: "To write is to defy silence—to build a voice that outlives its speaker.",
    author: "Unknown",
    theme: "authors"
  },
  {
    text: "Writers are the only people who can set fire to the imagination without ever striking a match.",
    author: "Unknown",
    theme: "authors"
  },
  {
    text: "Each sentence is a thread in the fabric of human memory; authors are its weavers.",
    author: "Unknown",
    theme: "authors"
  },
  {
    text: "A writer's pen is not just a tool—it's a time capsule, a mirror, and a spark.",
    author: "Unknown",
    theme: "authors"
  },
  
  // Publisher Quotes - The Story Stewards
  {
    text: "Publishers transform manuscripts into legacies—stories into shared human experience.",
    author: "Unknown",
    theme: "publishers"
  },
  {
    text: "Without publishers, stories remain whispers. With them, they echo across the world.",
    author: "Unknown",
    theme: "publishers"
  },
  {
    text: "Every book is a monument to a publisher's belief in the power of an idea.",
    author: "Unknown",
    theme: "publishers"
  },
  {
    text: "Publishers are alchemists—turning creativity into cultural currency.",
    author: "Unknown",
    theme: "publishers"
  },
  {
    text: "They don't just produce books—they launch voices into the world and preserve them for generations.",
    author: "Unknown",
    theme: "publishers"
  },

  // Legacy quotes for backward compatibility
  {
    text: "A reader lives a thousand lives before he dies. The man who never reads lives only one.",
    author: "George R.R. Martin",
    theme: "life"
  },
  {
    text: "Books fall open, you fall in, delighted where you've never been.",
    author: "David Macaulay",
    theme: "discovery"
  },
  {
    text: "Reading is dreaming with open eyes.",
    author: "Unknown",
    theme: "imagination"
  },
  {
    text: "The more that you read, the more things you will know. The more that you learn, the more places you'll go.",
    author: "Dr. Seuss",
    theme: "learning"
  },
  {
    text: "To write is to plant a voice in the soil of tomorrow, trusting it will bloom in a mind you've never met.",
    author: "Unknown",
    theme: "connection"
  }
];

interface InspirationalQuoteProps {
  theme?: "readers" | "authors" | "publishers" | "time" | "life" | "discovery" | "imagination" | "learning" | "authoring" | "writing" | "process" | "connection";
  className?: string;
  size?: "sm" | "md" | "lg";
}

export function InspirationalQuote({ 
  theme, 
  className = "", 
  size = "md" 
}: InspirationalQuoteProps) {
  const [currentQuote, setCurrentQuote] = useState<Quote>(bookQuotes[0]);

  useEffect(() => {
    if (theme) {
      const themeQuote = bookQuotes.find(q => q.theme === theme);
      if (themeQuote) {
        setCurrentQuote(themeQuote);
        return;
      }
    }
    
    // Rotate through quotes daily
    const today = new Date().getDate();
    const quoteIndex = today % bookQuotes.length;
    setCurrentQuote(bookQuotes[quoteIndex]);
  }, [theme]);

  const sizeClasses = {
    sm: "text-sm",
    md: "text-lg", 
    lg: "text-xl"
  };

  return (
    <div className={`text-center ${className}`}>
      <blockquote className={`${sizeClasses[size]} italic text-gray-700 dark:text-gray-300 mb-2`}>
        "{currentQuote.text}"
      </blockquote>
      {currentQuote.author && (
        <p className="text-sm text-gray-500 dark:text-gray-400">
          — {currentQuote.author}
        </p>
      )}
    </div>
  );
}