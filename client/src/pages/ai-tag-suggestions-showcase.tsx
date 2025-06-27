import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import AITagSuggestions from "@/components/ai-tag-suggestions";
import { 
  Sparkles, 
  BookOpen, 
  Camera, 
  MessageSquare, 
  PenTool,
  Tag,
  Wand2,
  Brain,
  Clock,
  Target,
  Users,
  Zap
} from "lucide-react";

export default function AITagSuggestionsShowcase() {
  const { toast } = useToast();
  
  // Sample content for each content type
  const [bookContent, setBookContent] = useState("The ancient castle stood silently on the hill, its weathered stones holding centuries of secrets. As the protagonist approached the massive oak doors, a sense of foreboding filled the air. This would be a story of mystery, adventure, and the discovery of hidden truths that would change everything.");
  
  const [chapterContent, setChapterContent] = useState("The detective examined the crime scene with practiced eyes. Every detail mattered - the position of the furniture, the scattered papers, the faint scent of perfume lingering in the air. Something wasn't right about this case, and she knew it would require all her skills to uncover the truth.");
  
  const [quoteContent, setQuoteContent] = useState("The only way to do great work is to love what you do. If you haven't found it yet, keep looking. Don't settle. As with all matters of the heart, you'll know when you find it.");
  
  const [storyContent, setStoryContent] = useState("Our family vacation to the mountains was filled with breathtaking views and unforgettable moments. The children's laughter echoed through the valleys as we hiked together, creating memories that would last a lifetime. Each photograph captured not just a moment, but a feeling of pure joy and connection.");

  const [acceptedTags, setAcceptedTags] = useState<{[key: string]: string[]}>({
    book: [],
    chapter: [],
    quote: [],
    story: []
  });

  const handleTagsAccepted = (contentType: string, tags: string[]) => {
    setAcceptedTags(prev => ({
      ...prev,
      [contentType]: [...(prev[contentType] || []), ...tags]
    }));
    
    toast({
      title: "Tags Applied!",
      description: `Added ${tags.length} intelligent tag${tags.length > 1 ? 's' : ''} to your ${contentType}`,
      duration: 3000
    });
  };

  const clearAcceptedTags = (contentType: string) => {
    setAcceptedTags(prev => ({
      ...prev,
      [contentType]: []
    }));
  };

  return (
    <div className="container mx-auto p-4 lg:p-6 space-y-6">
      {/* Header */}
      <div className="text-center space-y-4">
        <div className="flex items-center justify-center gap-3">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
            <Brain className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent">
            AI Tag Suggestions Showcase
          </h1>
        </div>
        <p className="text-lg text-gray-600 dark:text-gray-400 max-w-3xl mx-auto">
          Experience real-time intelligent tagging powered by advanced AI analysis. 
          Watch as our system understands your content and suggests relevant, contextual tags instantly.
        </p>
      </div>

      {/* Features Overview */}
      <Card className="border-gradient-to-r from-purple-200 to-pink-200 dark:from-purple-800 dark:to-pink-800">
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-purple-500" />
            Intelligent Tagging Features
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <Clock className="w-5 h-5 text-blue-500" />
              <div>
                <div className="font-medium text-sm">Real-time Analysis</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">2-second debounced updates</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <Target className="w-5 h-5 text-green-500" />
              <div>
                <div className="font-medium text-sm">Context-Aware</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Content-specific suggestions</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <Users className="w-5 h-5 text-orange-500" />
              <div>
                <div className="font-medium text-sm">Multi-Content Support</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Books, chapters, quotes, stories</div>
              </div>
            </div>
            <div className="flex items-center gap-3 p-3 bg-white/50 dark:bg-gray-800/50 rounded-lg">
              <Zap className="w-5 h-5 text-purple-500" />
              <div>
                <div className="font-medium text-sm">Confidence Scoring</div>
                <div className="text-xs text-gray-600 dark:text-gray-400">Quality-ranked suggestions</div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Interactive Demo Tabs */}
      <Tabs defaultValue="book" className="space-y-6">
        <TabsList className="grid w-full grid-cols-2 lg:grid-cols-4 h-auto">
          <TabsTrigger value="book" className="flex items-center gap-2 p-3">
            <BookOpen className="w-4 h-4" />
            <span className="hidden sm:inline">Book Creation</span>
            <span className="sm:hidden">Book</span>
          </TabsTrigger>
          <TabsTrigger value="chapter" className="flex items-center gap-2 p-3">
            <PenTool className="w-4 h-4" />
            <span className="hidden sm:inline">Chapter Writing</span>
            <span className="sm:hidden">Chapter</span>
          </TabsTrigger>
          <TabsTrigger value="quote" className="flex items-center gap-2 p-3">
            <MessageSquare className="w-4 h-4" />
            <span className="hidden sm:inline">Quote Collection</span>
            <span className="sm:hidden">Quote</span>
          </TabsTrigger>
          <TabsTrigger value="story" className="flex items-center gap-2 p-3">
            <Camera className="w-4 h-4" />
            <span className="hidden sm:inline">Photo Stories</span>
            <span className="sm:hidden">Story</span>
          </TabsTrigger>
        </TabsList>

        {/* Book Creation Demo */}
        <TabsContent value="book" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BookOpen className="w-5 h-5 text-blue-500" />
                Book Description Tagging
              </CardTitle>
              <CardDescription>
                AI analyzes your book description to suggest relevant genres, themes, and topics
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Book Description</label>
                <Textarea
                  placeholder="Describe your book's plot, themes, and genre..."
                  value={bookContent}
                  onChange={(e) => setBookContent(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>

              {bookContent && (
                <AITagSuggestions
                  contentType="book"
                  contentId={0}
                  text={bookContent}
                  currentTags={acceptedTags.book}
                  onTagsAccepted={(tags: string[]) => handleTagsAccepted('book', tags)}
                  autoSaveMode={false}
                  className="border-l-4 border-l-blue-500"
                />
              )}

              {acceptedTags.book.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Applied Tags</label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => clearAcceptedTags('book')}
                    >
                      Clear All
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {acceptedTags.book.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Chapter Writing Demo */}
        <TabsContent value="chapter" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <PenTool className="w-5 h-5 text-green-500" />
                Chapter Content Analysis
              </CardTitle>
              <CardDescription>
                Real-time tagging as you write, identifying plot elements, character development, and literary devices
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Chapter Content</label>
                <Textarea
                  placeholder="Write your chapter content here..."
                  value={chapterContent}
                  onChange={(e) => setChapterContent(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>

              {chapterContent && (
                <AITagSuggestions
                  contentType="chapter"
                  contentId={0}
                  text={chapterContent}
                  currentTags={acceptedTags.chapter}
                  onTagsAccepted={(tags: string[]) => handleTagsAccepted('chapter', tags)}
                  autoSaveMode={false}
                  className="border-l-4 border-l-green-500"
                />
              )}

              {acceptedTags.chapter.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Applied Tags</label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => clearAcceptedTags('chapter')}
                    >
                      Clear All
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {acceptedTags.chapter.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Quote Collection Demo */}
        <TabsContent value="quote" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="w-5 h-5 text-purple-500" />
                Quote & Reflection Tagging
              </CardTitle>
              <CardDescription>
                Intelligent categorization of quotes and personal reflections for better organization
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Quote & Reflection</label>
                <Textarea
                  placeholder="Enter a meaningful quote and your thoughts about it..."
                  value={quoteContent}
                  onChange={(e) => setQuoteContent(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>

              {quoteContent && (
                <AITagSuggestions
                  contentType="quote"
                  contentId={0}
                  text={quoteContent}
                  currentTags={acceptedTags.quote}
                  onTagsAccepted={(tags: string[]) => handleTagsAccepted('quote', tags)}
                  autoSaveMode={false}
                  className="border-l-4 border-l-purple-500"
                />
              )}

              {acceptedTags.quote.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Applied Tags</label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => clearAcceptedTags('quote')}
                    >
                      Clear All
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {acceptedTags.quote.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Photo Story Demo */}
        <TabsContent value="story" className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Camera className="w-5 h-5 text-orange-500" />
                Photo Story Tagging
              </CardTitle>
              <CardDescription>
                Contextual tagging for photo stories, memories, and visual narratives
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label className="text-sm font-medium mb-2 block">Story Description</label>
                <Textarea
                  placeholder="Describe your photo story or memory..."
                  value={storyContent}
                  onChange={(e) => setStoryContent(e.target.value)}
                  className="min-h-[120px]"
                />
              </div>

              {storyContent && (
                <AITagSuggestions
                  contentType="photo_story"
                  contentId={0}
                  text={storyContent}
                  currentTags={acceptedTags.story}
                  onTagsAccepted={(tags: string[]) => handleTagsAccepted('story', tags)}
                  autoSaveMode={false}
                  className="border-l-4 border-l-orange-500"
                />
              )}

              {acceptedTags.story.length > 0 && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="text-sm font-medium">Applied Tags</label>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => clearAcceptedTags('story')}
                    >
                      Clear All
                    </Button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {acceptedTags.story.map((tag, index) => (
                      <Badge key={index} variant="secondary" className="bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-200">
                        {tag}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Technical Details */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="w-5 h-5 text-indigo-500" />
            How It Works
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">1</span>
                </div>
                <h3 className="font-semibold">Content Analysis</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Advanced AI models analyze your text for themes, emotions, genres, and contextual elements using natural language processing.
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">2</span>
                </div>
                <h3 className="font-semibold">Intelligent Categorization</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                Suggestions are categorized and ranked by confidence scores, ensuring the most relevant tags appear first.
              </p>
            </div>
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-indigo-100 dark:bg-indigo-900 rounded-full flex items-center justify-center">
                  <span className="text-sm font-semibold text-indigo-600 dark:text-indigo-400">3</span>
                </div>
                <h3 className="font-semibold">Real-time Updates</h3>
              </div>
              <p className="text-sm text-gray-600 dark:text-gray-400">
                As you type, the system continuously refines suggestions, adapting to your evolving content in real-time.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}