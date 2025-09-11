import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Sparkles, FileText, BookOpen, MessageSquare, Zap, AlertCircle, CheckCircle2, Loader2 } from "lucide-react";

interface AITestResult {
  success: boolean;
  response?: any;
  error?: string;
  timestamp: string;
  processingTime?: number;
}

export default function AITestingZone() {
  const { toast } = useToast();
  const [testResults, setTestResults] = useState<Record<string, AITestResult>>({});

  // Book Generation Test
  const [bookPrompt, setBookPrompt] = useState("A mystery novel about a detective investigating missing books in a small town library");
  const [bookGenre, setBookGenre] = useState("mystery");
  const [chapterCount, setChapterCount] = useState(3);

  // Content Generation Test
  const [draftText, setDraftText] = useState("The old library stood at the corner of Main Street, its weathered brick facade telling stories of decades past.");
  const [expansionType, setExpansionType] = useState("detailed");

  // Quote Reflection Test
  const [quoteText, setQuoteText] = useState("The journey of a thousand miles begins with a single step.");
  const [quoteAuthor, setQuoteAuthor] = useState("Lao Tzu");
  const [quoteTheme, setQuoteTheme] = useState("motivation");

  const bookGenerationMutation = useMutation({
    mutationFn: async (data: any) => {
      const startTime = Date.now();
      try {
        const response = await apiRequest("POST", "/api/ai/generate-book", data);
        return { 
          response, 
          processingTime: Date.now() - startTime 
        };
      } catch (error) {
        throw { error: error instanceof Error ? error.message : String(error), processingTime: Date.now() - startTime };
      }
    },
    onSuccess: (data) => {
      setTestResults(prev => ({
        ...prev,
        bookGeneration: {
          success: true,
          response: data.response,
          timestamp: new Date().toISOString(),
          processingTime: data.processingTime
        }
      }));
      toast({
        title: "Book Generation Test Successful",
        description: `Generated book outline in ${data.processingTime}ms`,
      });
    },
    onError: (error: any) => {
      setTestResults(prev => ({
        ...prev,
        bookGeneration: {
          success: false,
          error: error.error || error.message,
          timestamp: new Date().toISOString(),
          processingTime: error.processingTime
        }
      }));
      toast({
        title: "Book Generation Test Failed",
        description: error.error || error.message,
        variant: "destructive",
      });
    },
  });

  const contentGenerationMutation = useMutation({
    mutationFn: async (data: any) => {
      const startTime = Date.now();
      try {
        const response = await apiRequest("POST", "/api/ai/generate-content", data);
        return { 
          response, 
          processingTime: Date.now() - startTime 
        };
      } catch (error) {
        throw { error: error instanceof Error ? error.message : String(error), processingTime: Date.now() - startTime };
      }
    },
    onSuccess: (data) => {
      setTestResults(prev => ({
        ...prev,
        contentGeneration: {
          success: true,
          response: data.response,
          timestamp: new Date().toISOString(),
          processingTime: data.processingTime
        }
      }));
      toast({
        title: "Content Generation Test Successful",
        description: `Expanded content in ${data.processingTime}ms`,
      });
    },
    onError: (error: any) => {
      setTestResults(prev => ({
        ...prev,
        contentGeneration: {
          success: false,
          error: error.error || error.message,
          timestamp: new Date().toISOString(),
          processingTime: error.processingTime
        }
      }));
      toast({
        title: "Content Generation Test Failed",
        description: error.error || error.message,
        variant: "destructive",
      });
    },
  });

  const quoteReflectionMutation = useMutation({
    mutationFn: async (data: any) => {
      const startTime = Date.now();
      try {
        const response = await apiRequest("POST", "/api/ai/generate-quote-reflection", data);
        return { 
          response, 
          processingTime: Date.now() - startTime 
        };
      } catch (error) {
        throw { error: error instanceof Error ? error.message : String(error), processingTime: Date.now() - startTime };
      }
    },
    onSuccess: (data) => {
      setTestResults(prev => ({
        ...prev,
        quoteReflection: {
          success: true,
          response: data.response,
          timestamp: new Date().toISOString(),
          processingTime: data.processingTime
        }
      }));
      toast({
        title: "Quote Reflection Test Successful",
        description: `Generated reflection in ${data.processingTime}ms`,
      });
    },
    onError: (error: any) => {
      setTestResults(prev => ({
        ...prev,
        quoteReflection: {
          success: false,
          error: error.error || error.message,
          timestamp: new Date().toISOString(),
          processingTime: error.processingTime
        }
      }));
      toast({
        title: "Quote Reflection Test Failed",
        description: error.error || error.message,
        variant: "destructive",
      });
    },
  });

  const runAllTests = () => {
    // Book Generation Test
    bookGenerationMutation.mutate({
      prompt: bookPrompt,
      genre: bookGenre,
      targetAudience: "adults",
      writingStyle: "descriptive",
      perspective: "third_person",
      tense: "past",
      tone: "suspenseful",
      chapterCount: chapterCount,
      wordsPerChapter: 500,
      includeOutline: true
    });

    // Content Generation Test
    contentGenerationMutation.mutate({
      draftText: draftText,
      expansionType: expansionType,
      styleOptions: {},
      targetLength: "medium",
      genre: bookGenre
    });

    // Quote Reflection Test
    quoteReflectionMutation.mutate({
      quoteText: quoteText,
      author: quoteAuthor,
      theme: quoteTheme,
      source: "Ancient Wisdom"
    });
  };

  const renderTestResult = (testName: string, result?: AITestResult) => {
    if (!result) {
      return <Badge variant="secondary">Not tested</Badge>;
    }

    return (
      <div className="flex items-center gap-2">
        {result.success ? (
          <CheckCircle2 className="h-4 w-4 text-green-500" />
        ) : (
          <AlertCircle className="h-4 w-4 text-red-500" />
        )}
        <Badge variant={result.success ? "default" : "destructive"}>
          {result.success ? "Success" : "Failed"}
        </Badge>
        {result.processingTime && (
          <span className="text-xs text-muted-foreground">
            {result.processingTime}ms
          </span>
        )}
      </div>
    );
  };

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2 flex items-center justify-center gap-2">
          <Sparkles className="h-8 w-8 text-blue-500" />
          AI Testing Zone
        </h1>
        <p className="text-muted-foreground">
          Comprehensive testing suite for AI-powered content generation capabilities
        </p>
      </div>

      {/* Test Results Summary */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Zap className="h-5 w-5" />
            Test Results Summary
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">Book Generation</span>
              {renderTestResult("bookGeneration", testResults.bookGeneration)}
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">Content Expansion</span>
              {renderTestResult("contentGeneration", testResults.contentGeneration)}
            </div>
            <div className="flex items-center justify-between p-3 border rounded-lg">
              <span className="font-medium">Quote Reflection</span>
              {renderTestResult("quoteReflection", testResults.quoteReflection)}
            </div>
          </div>
          <div className="mt-4 flex justify-center">
            <Button 
              onClick={runAllTests}
              disabled={bookGenerationMutation.isPending || contentGenerationMutation.isPending || quoteReflectionMutation.isPending}
              className="w-full md:w-auto"
            >
              {(bookGenerationMutation.isPending || contentGenerationMutation.isPending || quoteReflectionMutation.isPending) && (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              )}
              Run All AI Tests
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Individual Test Configurations */}
      <Tabs defaultValue="book-generation" className="space-y-6">
        <TabsList className="grid w-full grid-cols-3">
          <TabsTrigger value="book-generation" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            Book Generation
          </TabsTrigger>
          <TabsTrigger value="content-expansion" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            Content Expansion
          </TabsTrigger>
          <TabsTrigger value="quote-reflection" className="flex items-center gap-2">
            <MessageSquare className="h-4 w-4" />
            Quote Reflection
          </TabsTrigger>
        </TabsList>

        <TabsContent value="book-generation" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI Book Generation Test</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="book-prompt">Book Prompt</Label>
                <Textarea
                  id="book-prompt"
                  value={bookPrompt}
                  onChange={(e) => setBookPrompt(e.target.value)}
                  placeholder="Describe your book idea..."
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="book-genre">Genre</Label>
                  <Select value={bookGenre} onValueChange={setBookGenre}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="mystery">Mystery</SelectItem>
                      <SelectItem value="romance">Romance</SelectItem>
                      <SelectItem value="fantasy">Fantasy</SelectItem>
                      <SelectItem value="sci-fi">Science Fiction</SelectItem>
                      <SelectItem value="thriller">Thriller</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label htmlFor="chapter-count">Chapter Count</Label>
                  <Input
                    id="chapter-count"
                    type="number"
                    value={chapterCount}
                    onChange={(e) => setChapterCount(parseInt(e.target.value))}
                    min="1"
                    max="20"
                  />
                </div>
              </div>
              <Button 
                onClick={() => bookGenerationMutation.mutate({
                  prompt: bookPrompt,
                  genre: bookGenre,
                  targetAudience: "adults",
                  writingStyle: "descriptive",
                  perspective: "third_person",
                  tense: "past",
                  tone: "suspenseful",
                  chapterCount: chapterCount,
                  wordsPerChapter: 500,
                  includeOutline: true
                })}
                disabled={bookGenerationMutation.isPending}
                className="w-full"
              >
                {bookGenerationMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Test Book Generation
              </Button>
              
              {testResults.bookGeneration && (
                <div className="mt-4 p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Test Result:</h4>
                  {testResults.bookGeneration.success ? (
                    <div className="space-y-2">
                      <p className="text-sm text-green-600">✓ Book generation successful</p>
                      <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-40">
                        {JSON.stringify(testResults.bookGeneration.response, null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <p className="text-sm text-red-600">✗ {testResults.bookGeneration.error}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="content-expansion" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI Content Expansion Test</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="draft-text">Draft Text</Label>
                <Textarea
                  id="draft-text"
                  value={draftText}
                  onChange={(e) => setDraftText(e.target.value)}
                  placeholder="Enter text to expand..."
                  className="mt-1"
                />
              </div>
              <div>
                <Label htmlFor="expansion-type">Expansion Type</Label>
                <Select value={expansionType} onValueChange={setExpansionType}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="detailed">Detailed</SelectItem>
                    <SelectItem value="creative">Creative</SelectItem>
                    <SelectItem value="descriptive">Descriptive</SelectItem>
                    <SelectItem value="dialogue">Dialogue</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <Button 
                onClick={() => contentGenerationMutation.mutate({
                  draftText: draftText,
                  expansionType: expansionType,
                  styleOptions: {},
                  targetLength: "medium",
                  genre: bookGenre
                })}
                disabled={contentGenerationMutation.isPending}
                className="w-full"
              >
                {contentGenerationMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Test Content Expansion
              </Button>
              
              {testResults.contentGeneration && (
                <div className="mt-4 p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Test Result:</h4>
                  {testResults.contentGeneration.success ? (
                    <div className="space-y-2">
                      <p className="text-sm text-green-600">✓ Content expansion successful</p>
                      <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-40">
                        {JSON.stringify(testResults.contentGeneration.response, null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <p className="text-sm text-red-600">✗ {testResults.contentGeneration.error}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="quote-reflection" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>AI Quote Reflection Test</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <Label htmlFor="quote-text">Quote Text</Label>
                <Textarea
                  id="quote-text"
                  value={quoteText}
                  onChange={(e) => setQuoteText(e.target.value)}
                  placeholder="Enter a meaningful quote..."
                  className="mt-1"
                />
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <Label htmlFor="quote-author">Author</Label>
                  <Input
                    id="quote-author"
                    value={quoteAuthor}
                    onChange={(e) => setQuoteAuthor(e.target.value)}
                    placeholder="Quote author"
                  />
                </div>
                <div>
                  <Label htmlFor="quote-theme">Theme</Label>
                  <Select value={quoteTheme} onValueChange={setQuoteTheme}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="motivation">Motivation</SelectItem>
                      <SelectItem value="wisdom">Wisdom</SelectItem>
                      <SelectItem value="love">Love</SelectItem>
                      <SelectItem value="success">Success</SelectItem>
                      <SelectItem value="inspiration">Inspiration</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              <Button 
                onClick={() => quoteReflectionMutation.mutate({
                  quoteText: quoteText,
                  author: quoteAuthor,
                  theme: quoteTheme,
                  source: "Test Source"
                })}
                disabled={quoteReflectionMutation.isPending}
                className="w-full"
              >
                {quoteReflectionMutation.isPending && <Loader2 className="h-4 w-4 mr-2 animate-spin" />}
                Test Quote Reflection
              </Button>
              
              {testResults.quoteReflection && (
                <div className="mt-4 p-4 border rounded-lg">
                  <h4 className="font-semibold mb-2">Test Result:</h4>
                  {testResults.quoteReflection.success ? (
                    <div className="space-y-2">
                      <p className="text-sm text-green-600">✓ Quote reflection successful</p>
                      <pre className="text-xs bg-muted p-2 rounded overflow-auto max-h-40">
                        {JSON.stringify(testResults.quoteReflection.response, null, 2)}
                      </pre>
                    </div>
                  ) : (
                    <p className="text-sm text-red-600">✗ {testResults.quoteReflection.error}</p>
                  )}
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}