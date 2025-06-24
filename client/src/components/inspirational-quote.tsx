import { useEffect, useState } from "react";

interface Quote {
  text: string;
  author?: string;
  theme?: string;
}

const bookQuotes: Quote[] = [
  {
    text: "Books are the nearest thing to a time machine humans have ever made.",
    author: "Unknown",
    theme: "time"
  },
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
    text: "Authors don't just tell stories—they carve footprints across time, guiding the future with words forged in the present.",
    author: "Unknown",
    theme: "authoring"
  },
  {
    text: "Writing is the only profession where no one considers you ridiculous if you earn no money.",
    author: "Jules Renard",
    theme: "writing"
  },
  {
    text: "The first draft of anything is shit.",
    author: "Ernest Hemingway",
    theme: "process"
  },
  {
    text: "To write is to plant a voice in the soil of tomorrow, trusting it will bloom in a mind you've never met.",
    author: "Unknown",
    theme: "connection"
  }
];

interface InspirationalQuoteProps {
  theme?: "time" | "life" | "discovery" | "imagination" | "learning" | "authoring" | "writing" | "process" | "connection";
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