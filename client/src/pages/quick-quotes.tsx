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
import { markUserHasQuotes } from "@/hooks/useHasQuotes";
import { Bot, Plus, Sparkles, BookOpen, Users } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { StreakCelebration } from "@/components/streak-celebration";
import { DynamicStreakCelebration } from "@/components/dynamic-streak-celebration";
import WorkingAITags from "@/components/working-ai-tags";
import { useLocation } from "wouter";

interface QuickQuoteData {
  quoteText: string;
  author: string;
  customAuthor: string;
  source: string;
  theme: string;
  reflection: string;
  tags: string[];
}

export default function QuickQuotes() {
  const { user, isLoading: authLoading } = useAuth();
  const { toast } = useToast();
  const queryClient = useQueryClient();
  const [, setLocation] = useLocation();
  
  // Get URL parameters for book targeting
  const urlParams = new URLSearchParams(window.location.search);
  const targetBookId = urlParams.get('bookId');
  const returnTo = urlParams.get('returnTo');
  
  // Show authentication error if user is not logged in
  React.useEffect(() => {
    if (!authLoading && !user) {
      toast({
        title: "Authentication Required",
        description: "You must be logged in to add quotes. Please log in and try again.",
        variant: "destructive",
      });
      
      // Redirect to login after showing the message
      const redirectTimer = setTimeout(() => {
        window.location.href = '/api/login';
      }, 2000);
      
      return () => clearTimeout(redirectTimer);
    }
  }, [user, authLoading, toast]);
  
  // Check if user is a founding member
  const isFoundingMember = user?.isFoundingAuthor || user?.isFoundingReader || user?.lifetimeMembership;
  
  const [quickQuote, setQuickQuote] = useState<QuickQuoteData>({
    quoteText: "",
    author: "",
    customAuthor: "",
    source: "",
    theme: "",
    reflection: "",
    tags: []
  });

  // Generate unique ID for this quote session
  const [currentQuoteId, setCurrentQuoteId] = useState<number>(() => Date.now());

  const [showCelebration, setShowCelebration] = useState(false);
  const [celebrationData, setCelebrationData] = useState<any>(null);

  // Fetch available quote books
  const { data: quoteBooks } = useQuery({
    queryKey: ['/api/photo-stories'],
    enabled: !!user
  });

  // Fetch streak data for founding members
  const { data: streakData, refetch: refetchStreak } = useQuery({
    queryKey: ['/api/gamification/streak'],
    enabled: !!user && !!isFoundingMember
  });

  // Quick quote submission mutation
  const quickQuoteMutation = useMutation({
    mutationFn: async (quoteData: QuickQuoteData) => {
      const payload = {
        ...quoteData,
        // Include target book ID if specified
        ...(targetBookId && { targetBookId: parseInt(targetBookId) })
      };
      
      const response = await fetch('/api/quick-quotes', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        credentials: 'include',
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || 'Failed to add quote');
      }

      return response.json();
    },
    onSuccess: async (data: any) => {
      // Mark that user has quotes for the useHasQuotes hook
      markUserHasQuotes();
      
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

      // Redirect based on returnTo parameter or default to book view
      if (returnTo) {
        // Give a brief moment for the toast to show
        setTimeout(() => {
          setLocation(returnTo);
        }, 1500);
      } else if (data.bookId) {
        // Give a brief moment for the toast to show
        setTimeout(() => {
          setLocation(`/quote-books/${data.bookId}`);
        }, 1500);
      }

      // Reset form and generate new quote ID for next submission
      setQuickQuote({
        quoteText: "",
        author: "",
        customAuthor: "",
        source: "",
        theme: "",
        reflection: "",
        tags: []
      });
      
      // Generate new quote ID for next quote
      setCurrentQuoteId(Date.now());

      // Invalidate related queries
      queryClient.invalidateQueries({ queryKey: ['/api/photo-stories'] });
    },
    onError: (error: Error) => {
      // Check if it's an authentication error
      if (error.message.includes('Unauthorized') || error.message.includes('401')) {
        toast({
          title: "Authentication Required",
          description: "Your session has expired. Please log in again to add quotes.",
          variant: "destructive",
        });
        
        // Redirect to login
        setTimeout(() => {
          window.location.href = '/api/login';
        }, 2000);
      } else {
        toast({
          title: "Failed to Add Quote",
          description: error.message,
          variant: "destructive",
        });
      }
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

      <Card className="glass-modal max-h-none overflow-visible">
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
        <CardContent className="max-h-none overflow-visible">
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <Label htmlFor="quoteText">Quote Text *</Label>
              <Textarea
                id="quoteText"
                placeholder="Enter the inspiring quote..."
                value={quickQuote.quoteText}
                onChange={(e) => setQuickQuote(prev => ({ ...prev, quoteText: e.target.value }))}
                required
                className="min-h-[100px]"
              />
              
              {/* AI Tag Suggestions for quotes with 20+ words */}
              <WorkingAITags 
                contentType="quote"
                contentId={currentQuoteId}
                text={quickQuote.quoteText}
                currentTags={quickQuote.tags}
                onTagsAccepted={(tags) => setQuickQuote(prev => ({ ...prev, tags }))}
                className="mt-3 border-green-300 dark:border-green-600"
                autoSaveMode={false}
              />
            </div>

            <div>
              <Label htmlFor="author">Author *</Label>
              <Select 
                value={quickQuote.author} 
                onValueChange={(value) => setQuickQuote(prev => ({ ...prev, author: value }))}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select or enter author" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Albert Einstein">Albert Einstein</SelectItem>
                  <SelectItem value="Maya Angelou">Maya Angelou</SelectItem>
                  <SelectItem value="Nelson Mandela">Nelson Mandela</SelectItem>
                  <SelectItem value="Mark Twain">Mark Twain</SelectItem>
                  <SelectItem value="Winston Churchill">Winston Churchill</SelectItem>
                  <SelectItem value="Steve Jobs">Steve Jobs</SelectItem>
                  <SelectItem value="Oprah Winfrey">Oprah Winfrey</SelectItem>
                  <SelectItem value="Gandhi">Gandhi</SelectItem>
                  <SelectItem value="Martin Luther King Jr.">Martin Luther King Jr.</SelectItem>
                  <SelectItem value="Mother Teresa">Mother Teresa</SelectItem>
                  <SelectItem value="custom">Custom Author</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {quickQuote.author === 'custom' && (
              <div>
                <Label htmlFor="customAuthor">Custom Author *</Label>
                <Input
                  id="customAuthor"
                  placeholder="Enter author name"
                  value={quickQuote.customAuthor}
                  onChange={(e) => setQuickQuote(prev => ({ ...prev, customAuthor: e.target.value }))}
                  required
                />
              </div>
            )}

            <div>
              <Label htmlFor="source">Source (Optional)</Label>
              <Input
                id="source"
                placeholder="Book, speech, interview, etc."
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
                  <SelectValue placeholder="Select a theme" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="inspiration">Inspiration</SelectItem>
                  <SelectItem value="motivation">Motivation</SelectItem>
                  <SelectItem value="wisdom">Wisdom</SelectItem>
                  <SelectItem value="love">Love</SelectItem>
                  <SelectItem value="friendship">Friendship</SelectItem>
                  <SelectItem value="success">Success</SelectItem>
                  <SelectItem value="perseverance">Perseverance</SelectItem>
                  <SelectItem value="growth">Growth</SelectItem>
                  <SelectItem value="mindfulness">Mindfulness</SelectItem>
                  <SelectItem value="creativity">Creativity</SelectItem>
                  <SelectItem value="leadership">Leadership</SelectItem>
                  <SelectItem value="peace">Peace</SelectItem>
                  <SelectItem value="courage">Courage</SelectItem>
                  <SelectItem value="family">Family</SelectItem>
                  <SelectItem value="life">Life</SelectItem>
                  <SelectItem value="happiness">Happiness</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="reflection">Your Reflection (Optional)</Label>
              <Textarea
                id="reflection"
                placeholder="What does this quote mean to you? How does it inspire you?"
                value={quickQuote.reflection}
                onChange={(e) => setQuickQuote(prev => ({ ...prev, reflection: e.target.value }))}
                className="min-h-[80px]"
              />
              {isFoundingMember && !quickQuote.reflection && (
                <p className="text-sm text-gray-500 mt-1">
                  <Bot className="w-4 h-4 inline mr-1" />
                  Leave blank for a Nexus One AI reflection
                </p>
              )}
            </div>

            {/* AI Tag Suggestions - Only trigger on quote text input */}
            {quickQuote.quoteText?.length > 5 && (
              <div className="mt-4">
                <WorkingAITags
                  contentType="quote"
                  contentId={currentQuoteId}
                  text={quickQuote.quoteText || ''}
                  currentTags={quickQuote.tags}
                  onTagsAccepted={(tags: string[]) => {
                    console.log('AI tags accepted from Quick Quote:', tags);
                    setQuickQuote(prev => {
                      const newTags = tags.filter(tag => !prev.tags.includes(tag));
                      return { ...prev, tags: [...prev.tags, ...newTags] };
                    });
                  }}
                  autoSaveMode={true}
                  userId={user?.id || ''}
                  className="border-l-4 border-l-green-500"
                />
              </div>
            )}

            {/* Current Tags Display */}
            {quickQuote.tags.length > 0 && (
              <div className="mt-4">
                <Label>Selected Tags</Label>
                <div className="flex flex-wrap gap-2 mt-2">
                  {quickQuote.tags.map((tag, index) => (
                    <Badge
                      key={index}
                      variant="secondary"
                      className="flex items-center gap-1 bg-green-100 border border-green-300 text-green-800"
                    >
                      <span>{tag}</span>
                      <button
                        type="button"
                        onClick={() => setQuickQuote(prev => ({ 
                          ...prev, 
                          tags: prev.tags.filter((_, i) => i !== index) 
                        }))}
                        className="ml-1 text-green-700 hover:text-green-900 font-bold"
                      >
                        ×
                      </button>
                    </Badge>
                  ))}
                </div>
              </div>
            )}

            <Button 
              type="submit" 
              className="w-full glass-button bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700 text-white border-0 shadow-lg font-semibold backdrop-blur-sm" 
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
              Founding Member Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <DynamicStreakCelebration streakData={streakData as any || { currentStreak: 0, todayQuoteCount: 0, streakMilestone: "", celebrationMessage: "", longestStreak: 0, totalQuoteDays: 0 }} />
          </CardContent>
        </Card>
      )}
    </div>
  );
}