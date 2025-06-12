import React, { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import { QuoteReactions } from '@/components/QuoteReactions';
import { Heart, MessageSquare, Share } from 'lucide-react';

// Demo data for showcase
const DEMO_QUOTES = [
  {
    text: "The only way to do great work is to love what you do.",
    author: "Steve Jobs",
    theme: "motivation",
    reflection: "This quote reminds us that passion is the foundation of excellence. When we genuinely love our work, it transforms from a mere task into a source of fulfillment and innovation."
  },
  {
    text: "Be yourself; everyone else is already taken.",
    author: "Oscar Wilde",
    theme: "authenticity",
    reflection: "Wilde's wit captures a profound truth about individuality. In a world of conformity, our authentic self is our greatest asset and most precious gift to the world."
  },
  {
    text: "In the middle of difficulty lies opportunity.",
    author: "Albert Einstein",
    theme: "resilience",
    reflection: "Einstein understood that challenges are not obstacles but doorways. Every difficulty contains within it the seeds of growth, learning, and breakthrough."
  },
  {
    text: "The future belongs to those who believe in the beauty of their dreams.",
    author: "Eleanor Roosevelt",
    theme: "dreams",
    reflection: "Roosevelt encourages us to maintain faith in our vision. Dreams are not mere fantasies but blueprints for the future we can create through belief and action."
  }
];

export default function EmojiReactionsDemo() {
  const [selectedStoryType, setSelectedStoryType] = useState<'photo-story' | 'published-story'>('photo-story');
  const [demoStoryId] = useState(1); // Using a fixed demo story ID

  return (
    <div className="container max-w-4xl mx-auto py-8 px-4">
      <div className="space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-3xl font-bold tracking-tight">Emoji Reaction System</h1>
          <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
            Experience interactive quote engagement with real-time emoji reactions. 
            Users can express their feelings about quotes and see community responses.
          </p>
          <div className="flex justify-center gap-2">
            <Badge variant="secondary">Real-time Updates</Badge>
            <Badge variant="secondary">7 Reaction Types</Badge>
            <Badge variant="secondary">User Analytics</Badge>
          </div>
        </div>

        {/* Story Type Selector */}
        <Card>
          <CardHeader>
            <CardTitle>Demo Configuration</CardTitle>
            <CardDescription>
              Choose the story type to test different reaction contexts
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="flex gap-2">
              <Button
                variant={selectedStoryType === 'photo-story' ? 'default' : 'outline'}
                onClick={() => setSelectedStoryType('photo-story')}
              >
                Photo Story
              </Button>
              <Button
                variant={selectedStoryType === 'published-story' ? 'default' : 'outline'}
                onClick={() => setSelectedStoryType('published-story')}
              >
                Published Story
              </Button>
            </div>
            <div className="mt-4 text-sm text-muted-foreground">
              <p><strong>Story Type:</strong> {selectedStoryType}</p>
              <p><strong>Story ID:</strong> {demoStoryId}</p>
            </div>
          </CardContent>
        </Card>

        {/* Quote Collection with Reactions */}
        <div className="space-y-6">
          <h2 className="text-2xl font-semibold">Interactive Quote Collection</h2>
          
          {DEMO_QUOTES.map((quote, index) => (
            <Card key={index} className="overflow-hidden">
              <CardContent className="p-4 sm:p-6">
                <div className="space-y-3 sm:space-y-4">
                  {/* Quote */}
                  <blockquote className="text-base sm:text-lg font-medium italic border-l-4 border-primary pl-3 sm:pl-4">
                    "{quote.text}"
                  </blockquote>
                  
                  {/* Author and Theme */}
                  <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-sm font-medium text-muted-foreground">
                      — {quote.author}
                    </p>
                    <Badge variant="outline" className="self-start">{quote.theme}</Badge>
                  </div>

                  {/* Reflection */}
                  <div className="bg-muted/50 rounded-lg p-3 sm:p-4">
                    <h4 className="text-sm font-medium mb-2">Reflection</h4>
                    <p className="text-sm text-muted-foreground leading-relaxed">
                      {quote.reflection}
                    </p>
                  </div>

                  <Separator />

                  {/* Reactions and Engagement */}
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
                    <QuoteReactions
                      storyId={demoStoryId}
                      storyType={selectedStoryType}
                      quoteIndex={index}
                      className="justify-start"
                    />
                    
                    <div className="flex items-center gap-1 sm:gap-2 text-muted-foreground">
                      <Button variant="ghost" size="sm" className="h-6 px-2 sm:h-8 sm:px-2">
                        <MessageSquare className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                        <span className="text-xs">Comment</span>
                      </Button>
                      <Button variant="ghost" size="sm" className="h-6 px-2 sm:h-8 sm:px-2">
                        <Share className="h-3 w-3 sm:h-4 sm:w-4 mr-1" />
                        <span className="text-xs">Share</span>
                      </Button>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Feature Highlights */}
        <Card>
          <CardHeader>
            <CardTitle>Emoji Reaction Features</CardTitle>
            <CardDescription>
              Complete reaction system with real-time updates and user engagement tracking
            </CardDescription>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-3">
                <h4 className="font-medium">Available Reactions</h4>
                <div className="flex flex-wrap gap-2">
                  <div className="flex items-center gap-1 text-sm">❤️ Love</div>
                  <div className="flex items-center gap-1 text-sm">👍 Like</div>
                  <div className="flex items-center gap-1 text-sm">👎 Dislike</div>
                  <div className="flex items-center gap-1 text-sm">😂 Funny</div>
                  <div className="flex items-center gap-1 text-sm">😢 Sad</div>
                  <div className="flex items-center gap-1 text-sm">😮 Surprised</div>
                  <div className="flex items-center gap-1 text-sm">😠 Angry</div>
                </div>
              </div>
              
              <div className="space-y-3">
                <h4 className="font-medium">System Features</h4>
                <ul className="text-sm text-muted-foreground space-y-1">
                  <li>• Real-time reaction counts</li>
                  <li>• Toggle reactions on/off</li>
                  <li>• User attribution tooltips</li>
                  <li>• Reaction history tracking</li>
                  <li>• Mobile-responsive design</li>
                </ul>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Usage Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>How to Use</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4 text-sm">
              <div>
                <strong>1. React to Quotes:</strong> Click the reaction buttons or the smile icon to open the emoji picker
              </div>
              <div>
                <strong>2. View Reactions:</strong> Hover over reaction buttons to see who reacted and when
              </div>
              <div>
                <strong>3. Toggle Reactions:</strong> Click the same emoji again to remove your reaction
              </div>
              <div>
                <strong>4. See Popular Reactions:</strong> The most popular reactions appear as buttons next to each quote
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}