import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import ChapterEmojiReactions from "@/components/ChapterEmojiReactions";
import { BookOpen, Heart, Users, TrendingUp } from "lucide-react";

export default function EmojiReactionsDemo() {
  const [selectedChapter, setSelectedChapter] = useState(1);

  // Sample book and chapter data for demonstration
  const sampleBook = {
    id: 1,
    title: "The Art of Interactive Reading",
    author: "Jane Smith",
    description: "A comprehensive guide to modern digital reading experiences and engagement techniques."
  };

  const sampleChapters = [
    { id: 1, title: "Introduction to Interactive Reading", content: "Welcome to the future of reading..." },
    { id: 2, title: "Understanding Reader Engagement", content: "Engagement is the key to memorable content..." },
    { id: 3, title: "Building Reading Communities", content: "Communities transform individual reading into shared experiences..." },
    { id: 4, title: "The Psychology of Emotional Responses", content: "How readers connect emotionally with content..." },
    { id: 5, title: "Future of Digital Publishing", content: "Where interactive reading is heading..." }
  ];

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-white to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900">
      <div className="container mx-auto px-4 py-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Heart className="h-8 w-8 text-red-500" />
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
              Emoji Reaction System
            </h1>
          </div>
          <p className="text-lg text-muted-foreground max-w-3xl mx-auto">
            Experience how readers can express their emotions and reactions to specific chapters through our interactive emoji system. 
            This feature creates deeper engagement and valuable feedback for authors.
          </p>
        </div>

        {/* Book Information */}
        <Card className="mb-8">
          <CardHeader>
            <div className="flex items-start gap-4">
              <div className="p-3 bg-blue-100 dark:bg-blue-900 rounded-lg">
                <BookOpen className="h-8 w-8 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1">
                <CardTitle className="text-2xl mb-2">{sampleBook.title}</CardTitle>
                <p className="text-muted-foreground mb-2">by {sampleBook.author}</p>
                <p className="text-sm text-muted-foreground">{sampleBook.description}</p>
              </div>
              <div className="flex flex-col gap-2">
                <Badge variant="secondary" className="flex items-center gap-1">
                  <Users className="h-3 w-3" />
                  Demo Mode
                </Badge>
                <Badge variant="outline" className="flex items-center gap-1">
                  <TrendingUp className="h-3 w-3" />
                  Interactive
                </Badge>
              </div>
            </div>
          </CardHeader>
        </Card>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Chapter Selection */}
          <div className="lg:col-span-1">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="h-5 w-5" />
                  Chapters
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-2">
                {sampleChapters.map((chapter) => (
                  <Button
                    key={chapter.id}
                    variant={selectedChapter === chapter.id ? "default" : "ghost"}
                    className="w-full justify-start text-left h-auto p-3"
                    onClick={() => setSelectedChapter(chapter.id)}
                  >
                    <div>
                      <div className="font-medium text-sm">Chapter {chapter.id}</div>
                      <div className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        {chapter.title}
                      </div>
                    </div>
                  </Button>
                ))}
              </CardContent>
            </Card>

            {/* Feature Highlights */}
            <Card className="mt-6">
              <CardHeader>
                <CardTitle className="text-lg">System Features</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-sm">
                <div className="flex items-start gap-3">
                  <Heart className="h-4 w-4 text-red-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">Real-time Reactions</div>
                    <div className="text-muted-foreground">Instant feedback with emoji responses</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <Users className="h-4 w-4 text-blue-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">Community Engagement</div>
                    <div className="text-muted-foreground">See how others react to content</div>
                  </div>
                </div>
                <div className="flex items-start gap-3">
                  <TrendingUp className="h-4 w-4 text-green-500 mt-0.5 flex-shrink-0" />
                  <div>
                    <div className="font-medium">Analytics Insights</div>
                    <div className="text-muted-foreground">Aggregate reaction data for authors</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Chapter Content and Reactions */}
          <div className="lg:col-span-2 space-y-6">
            {/* Chapter Content */}
            <Card>
              <CardHeader>
                <CardTitle className="text-xl">
                  Chapter {selectedChapter}: {sampleChapters.find(c => c.id === selectedChapter)?.title}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="prose dark:prose-invert max-w-none">
                  <p className="text-muted-foreground leading-relaxed">
                    {sampleChapters.find(c => c.id === selectedChapter)?.content}
                  </p>
                  <p className="mt-4">
                    This is sample chapter content to demonstrate how the emoji reaction system works. 
                    In a real application, this would contain the full chapter text, images, and other rich content.
                    Readers can express their feelings about specific chapters using the reaction system below.
                  </p>
                  <p className="mt-4">
                    The system supports multiple types of reactions including love, happiness, approval, 
                    excitement, and more nuanced emotional responses. This helps authors understand how 
                    their content resonates with readers and identify the most impactful sections.
                  </p>
                </div>
              </CardContent>
            </Card>

            <Separator />

            {/* Emoji Reactions Component */}
            <ChapterEmojiReactions 
              chapterId={selectedChapter} 
              bookId={sampleBook.id} 
            />

            {/* Usage Instructions */}
            <Card className="border-dashed border-2 border-muted-foreground/20">
              <CardContent className="pt-6">
                <h3 className="font-semibold mb-3 text-center">How to Use Emoji Reactions</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">👆</span>
                      <span>Click any emoji to add your reaction</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🔄</span>
                      <span>Click again to remove your reaction</span>
                    </div>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2">
                      <span className="text-lg">📊</span>
                      <span>View reaction counts and summaries</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-lg">🎯</span>
                      <span>Access more emoji options via the "+" button</span>
                    </div>
                  </div>
                </div>
                <div className="mt-4 p-3 bg-muted/50 rounded-lg">
                  <p className="text-xs text-muted-foreground text-center">
                    Note: You need to be signed in to add reactions. This demo uses real database storage.
                  </p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}