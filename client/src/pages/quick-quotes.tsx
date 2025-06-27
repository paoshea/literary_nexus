import React, { useState } from "react";
import { useAuth } from "@/hooks/useAuth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { Bot, Plus, Sparkles, BookOpen, Users } from "lucide-react";
import { StreakCelebration } from "@/components/streak-celebration";
import { DynamicStreakCelebration } from "@/components/dynamic-streak-celebration";
import AITagSuggestions from "@/components/ai-tag-suggestions";
import { useLocation } from "wouter";

interface QuickQuoteData {
  quoteText: string;
  author: string;
  customAuthor: string;
  source: string;
  theme: string;
  reflection: string;
}

export default function QuickQuotes() {
  const { user } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  // Check if user is a founding member
  const isFoundingMember = user?.isFoundingAuthor || user?.isFoundingReader || user?.lifetimeMembership;
  
  const [quickQuote, setQuickQuote] = useState<QuickQuoteData>({
    quoteText: "",
    author: "",
    customAuthor: "",
    source: "",
    theme: "",
    reflection: ""
  });

  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationData, setCelebrationData] = useState<any>(null);

  // Fetch available quote books
  const { data: quoteBooks } = useQuery({
    queryKey: ['/api/photo-stories'],
    enabled: !!user
  });

  // Fetch current streak data
  const { data: streakData, refetch: refetchStreak } = useQuery({
    queryKey: ['/api/gamification/streak'],
    enabled: !!user
  });

  // Type guard for streak data
  const hasValidStreakData = (data: any): data is {
    currentStreak: number;
    todayQuoteCount: number;
    streakMilestone: string;
    celebrationMessage: string;
    longestStreak: number;
    totalQuoteDays: number;
  } => {
    return data && typeof data.currentStreak === 'number';
  };

  // Quick quote submission mutation
  const quickQuoteMutation = useMutation({
    mutationFn: async (quoteData: QuickQuoteData) => {
      const response = await fetch('/api/quick-quotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(quoteData)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add quote');
      }

      return response.json();
    },
    onSuccess: async (data) => {
      // Refresh streak data to get updated information
      refetchStreak();
      
      // Show celebration if streak data is present
      if (data.streak && data.streak.streakMilestone) {
        setCelebrationData({
          currentStreak: data.streak.currentStreak,
          todayQuoteCount: data.streak.todayQuoteCount,
          streakMilestone: data.streak.streakMilestone,
          celebrationMessage: data.streak.celebrationMessage,
          longestStreak: data.streak.longestStreak,
          totalQuoteDays: data.streak.totalQuoteDays
        });
        setShowCelebration(true);
      }

      // Create automatic tags for Theme, Author, and Source
      if (quickQuote.theme || quickQuote.author || quickQuote.source) {
        const autoTags = [];
        
        // Add theme as tag
        if (quickQuote.theme) {
          autoTags.push(quickQuote.theme);
        }
        
        // Add author as tag
        const authorName = quickQuote.author === 'custom' ? quickQuote.customAuthor : quickQuote.author;
        if (authorName && authorName !== 'Unknown') {
          autoTags.push(authorName);
        }
        
        // Add source as tag
        if (quickQuote.source) {
          autoTags.push(quickQuote.source);
        }

        console.log('🏷️ Creating automatic tags:', autoTags, 'for quote ID:', data.quote?.id);

        // Create tags automatically if any tags exist
        if (autoTags.length > 0) {
          try {
            const tagResponse = await fetch('/api/tags/auto-save', {
              method: 'POST',
              headers: {
                'Content-Type': 'application/json'
              },
              credentials: 'include',
              body: JSON.stringify({
                contentType: 'quote',
                contentId: data.quote?.id || 0,
                suggestedTags: autoTags,
                userApproval: 'accepted',
                userId: user?.id || ''
              })
            });

            if (tagResponse.ok) {
              const tagResult = await tagResponse.json();
              console.log('✅ Automatic tags created successfully:', tagResult);
            } else {
              const errorText = await tagResponse.text();
              console.error('❌ Tag creation failed:', errorText);
            }
          } catch (error) {
            console.error('❌ Failed to create automatic tags:', error);
          }
        } else {
          console.log('ℹ️ No automatic tags to create');
        }
      }

      toast({
        title: "Quote Added Successfully!",
        description: `Added to ${data.bookTitle} (${data.totalQuotes} total quotes)`,
      });

      // Redirect to view the quote in the book
      if (data.bookId) {
        // Give a brief moment for the toast to show
        setTimeout(() => {
          setLocation(`/quote-books/${data.bookId}`);
        }, 1500);
      }

      // Reset form
      setQuickQuote({
        quoteText: "",
        author: "",
        customAuthor: "",
        source: "",
        theme: "",
        reflection: ""
      });

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
    },
    onError: (error: Error) => {
      toast({
        title: "Failed to Add Quote",
        description: error.message,
        variant: "destructive",
      });
    }
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!quickQuote.quoteText || !quickQuote.author) {
      toast({
        title: "Missing Information",
        description: "Please provide both quote text and author",
        variant: "destructive",
      });
      return;
    }

    quickQuoteMutation.mutate(quickQuote);
  };

  if (!user) {
    return (
      <div className="max-w-2xl mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle>Quick Quotes</CardTitle>
            <CardDescription>Please log in to add quotes to your collection</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto p-6 space-y-6">
      <StreakCelebration
        isOpen={showCelebration}
        onClose={() => setShowCelebration(false)}
        streakData={{
          currentStreak: celebrationData?.streakCount || 0,
          todayQuoteCount: 1,
          streakMilestone: celebrationData?.milestone || "",
          celebrationMessage: celebrationData?.message || "",
          longestStreak: celebrationData?.streakCount || 0,
          totalQuoteDays: celebrationData?.streakCount || 0
        }}
      />

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5" />
            Quick Quote
            {isFoundingMember && (
              <div className="flex items-center gap-1 px-2 py-1 bg-gold-100 dark:bg-gold-900/20 border border-gold-300 dark:border-gold-700 rounded-md">
                <Users className="w-3 h-3 text-gold-600 dark:text-gold-400" />
                <span className="text-xs text-gold-600 dark:text-gold-400">Founding Member</span>
              </div>
            )}
          </CardTitle>
          <CardDescription>
            {isFoundingMember 
              ? "Add quotes to the collaborative Family Book. Build your streak for achievements!"
              : "Quickly capture inspiring quotes and build your collection"
            }
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="quoteText">Quote Text *</Label>
              <Textarea
                id="quoteText"
                placeholder="Enter the inspiring quote..."
                value={quickQuote.quoteText}
                onChange={(e) => setQuickQuote(prev => ({ ...prev, quoteText: e.target.value }))}
                className="min-h-20"
                required
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="author">Author *</Label>
                <Select 
                  value={quickQuote.author} 
                  onValueChange={(value) => setQuickQuote(prev => ({ ...prev, author: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select or add author" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Albert Einstein">Albert Einstein</SelectItem>
                    <SelectItem value="Maya Angelou">Maya Angelou</SelectItem>
                    <SelectItem value="Winston Churchill">Winston Churchill</SelectItem>
                    <SelectItem value="Mark Twain">Mark Twain</SelectItem>
                    <SelectItem value="Eleanor Roosevelt">Eleanor Roosevelt</SelectItem>
                    <SelectItem value="Unknown">Unknown</SelectItem>
                    <SelectItem value="custom">Custom Author</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {quickQuote.author === 'custom' && (
                <div>
                  <Label htmlFor="customAuthor">Custom Author Name</Label>
                  <Input
                    id="customAuthor"
                    placeholder="Enter author name"
                    value={quickQuote.customAuthor}
                    onChange={(e) => setQuickQuote(prev => ({ ...prev, customAuthor: e.target.value }))}
                  />
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <Label htmlFor="source">Source (Optional)</Label>
                <Input
                  id="source"
                  placeholder="Book, speech, etc."
                  value={quickQuote.source}
                  onChange={(e) => setQuickQuote(prev => ({ ...prev, source: e.target.value }))}
                />
              </div>

              <div>
                <Label htmlFor="theme">Theme (Optional)</Label>
                <Select 
                  value={quickQuote.theme} 
                  onValueChange={(value) => setQuickQuote(prev => ({ ...prev, theme: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select theme" />
                  </SelectTrigger>
                  <SelectContent className="max-h-48 overflow-y-auto">
                    <SelectItem value="motivation">Motivation</SelectItem>
                    <SelectItem value="wisdom">Wisdom</SelectItem>
                    <SelectItem value="love">Love</SelectItem>
                    <SelectItem value="success">Success</SelectItem>
                    <SelectItem value="life">Life</SelectItem>
                    <SelectItem value="creativity">Creativity</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div>
              <div className="flex items-center gap-2 mb-2">
                <Label htmlFor="reflection">Personal Reflection (Optional)</Label>
                {isFoundingMember && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-md">
                    <Bot className="w-3 h-3 text-blue-600 dark:text-blue-400" />
                    <span className="text-xs text-blue-600 dark:text-blue-400">Nexus One assisted if left blank</span>
                  </div>
                )}
              </div>
              <Textarea
                id="reflection"
                placeholder="What does this quote mean to you? (optional)"
                value={quickQuote.reflection}
                onChange={(e) => setQuickQuote(prev => ({ ...prev, reflection: e.target.value }))}
                className="min-h-16"
              />
              {isFoundingMember && (
                <p className="text-xs text-muted-foreground mt-1">
                  Share your thoughts about why this quote resonates with you. As a founding member, Nexus One will craft a thoughtful reflection if you leave this blank.
                </p>
              )}
            </div>

            {/* AI Tag Suggestions */}
            {(quickQuote.quoteText || quickQuote.reflection) && (
              <AITagSuggestions
                contentType="quote"
                contentId={0}
                text={`${quickQuote.quoteText} ${quickQuote.reflection}`.trim()}
                currentTags={[]}
                onTagsAccepted={(tags: string[]) => {
                  // For now, just show accepted tags in console - can be enhanced later
                  console.log('Accepted quote tags:', tags);
                }}
                autoSaveMode={false}
                className="border-l-4 border-l-green-500"
              />
            )}

            <Button 
              type="submit" 
              className="w-full" 
              disabled={quickQuoteMutation.isPending}
            >
              {quickQuoteMutation.isPending ? (
                "Adding Quote..."
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  Add Quick Quote
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {isFoundingMember && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <BookOpen className="w-5 h-5" />
              Family Book Access
            </CardTitle>
            <CardDescription>
              As a founding member, your quotes are automatically added to the collaborative Family Book of Favorite Quotes, 
              where all founding members can see and appreciate the wisdom you share.
            </CardDescription>
          </CardHeader>
        </Card>
      )}

      {/* Dynamic Streak Celebration Card */}
      {hasValidStreakData(streakData) && (
        <DynamicStreakCelebration
          streakData={streakData}
          showCard={true}
          showPopup={false}
        />
      )}

      {/* Celebration Popup for New Achievements */}
      {celebrationData && (
        <DynamicStreakCelebration
          streakData={celebrationData}
          showCard={false}
          showPopup={showCelebration}
          onClose={() => setShowCelebration(false)}
        />
      )}

      {/* Legacy Streak Celebration Dialog */}
      {celebrationData && (
        <StreakCelebration
          isOpen={showCelebration}
          onClose={() => setShowCelebration(false)}
          streakData={celebrationData}
        />
      )}
    </div>
  );
}