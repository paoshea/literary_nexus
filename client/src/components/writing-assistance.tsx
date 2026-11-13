import { useState, type ReactNode } from 'react';
import { BookProjectWorkspace } from "@/components/book-project-workspace";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { PenTool, CheckCircle, AlertCircle, Info } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface WritingSuggestion {
  type: string;
  original: string;
  suggestion: string;
  explanation: string;
  confidence: number;
}

interface AssistanceResult {
  suggestions: WritingSuggestion[];
  overallScore: number;
  summary: string;
}

export function WritingAssistance() {
  return <BookProjectWorkspace>{(bookId, projectPicker) => <ProjectWritingAssistance bookId={bookId} projectPicker={projectPicker} />}</BookProjectWorkspace>;
}

export function ProjectWritingAssistance({ bookId, projectPicker }: { bookId?: number; projectPicker?: ReactNode }) {
  const [text, setText] = useState('');
  const [assistanceType, setAssistanceType] = useState('');
  const [context, setContext] = useState('');
  const [genre, setGenre] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [result, setResult] = useState<AssistanceResult | null>(null);
  const { toast } = useToast();

  const getWritingAssistance = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/ai/writing-assistance', { ...data, bookId });
      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
      toast({
        title: "Analysis Complete",
        description: "Your writing has been analyzed for improvements.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze writing",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!text.trim() || !assistanceType) {
      toast({
        title: "Missing Information",
        description: "Please provide text and select an assistance type.",
        variant: "destructive",
      });
      return;
    }

    const requestData = {
      text: text.trim(),
      assistanceType,
      context: context || undefined,
      genre: genre || undefined,
      targetAudience: targetAudience || undefined,
    };

    getWritingAssistance.mutate(requestData);
  };

  const getConfidenceColor = (confidence: number) => {
    if (confidence >= 0.8) return 'text-green-600';
    if (confidence >= 0.6) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getConfidenceBadge = (confidence: number) => {
    if (confidence >= 0.8) return 'default';
    if (confidence >= 0.6) return 'secondary';
    return 'destructive';
  };

  const getSuggestionIcon = (type: string) => {
    switch (type.toLowerCase()) {
      case 'grammar':
      case 'spelling':
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case 'style':
      case 'tone':
        return <PenTool className="h-4 w-4 text-blue-600" />;
      case 'structure':
      case 'clarity':
        return <AlertCircle className="h-4 w-4 text-orange-600" />;
      default:
        return <Info className="h-4 w-4 text-gray-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {projectPicker}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <PenTool className="h-5 w-5" />
            Writing Assistance
          </CardTitle>
          <CardDescription>
            Get AI-powered suggestions to improve your writing style, grammar, and clarity
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="text">Text to Analyze *</Label>
              <Textarea
                id="text"
                placeholder="Paste the text you'd like to improve..."
                value={text}
                onChange={(e) => setText(e.target.value)}
                className="min-h-[150px]"
                required
              />
              {text && (
                <div className="text-sm text-muted-foreground">
                  Word count: {text.trim().split(/\s+/).filter(w => w.length > 0).length}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="assistance-type">Assistance Type *</Label>
                <Select value={assistanceType} onValueChange={setAssistanceType} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select assistance type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="grammar">Grammar & Spelling</SelectItem>
                    <SelectItem value="style">Writing Style</SelectItem>
                    <SelectItem value="tone">Tone & Voice</SelectItem>
                    <SelectItem value="structure">Structure & Flow</SelectItem>
                    <SelectItem value="plot_analysis">Plot Analysis</SelectItem>
                    <SelectItem value="character_development">Character Development</SelectItem>
                    <SelectItem value="pacing">Pacing</SelectItem>
                    <SelectItem value="dialogue">Dialogue</SelectItem>
                    <SelectItem value="scene_setting">Scene Setting</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="genre">Genre (Optional)</Label>
                <Select value={genre} onValueChange={setGenre}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select genre" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="fiction">Fiction</SelectItem>
                    <SelectItem value="mystery">Mystery</SelectItem>
                    <SelectItem value="romance">Romance</SelectItem>
                    <SelectItem value="fantasy">Fantasy</SelectItem>
                    <SelectItem value="sci-fi">Science Fiction</SelectItem>
                    <SelectItem value="thriller">Thriller</SelectItem>
                    <SelectItem value="literary">Literary Fiction</SelectItem>
                    <SelectItem value="non-fiction">Non-Fiction</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="target-audience">Target Audience (Optional)</Label>
                <Select value={targetAudience} onValueChange={setTargetAudience}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target audience" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="general">General Adult</SelectItem>
                    <SelectItem value="young-adult">Young Adult</SelectItem>
                    <SelectItem value="middle-grade">Middle Grade</SelectItem>
                    <SelectItem value="children">Children</SelectItem>
                    <SelectItem value="academic">Academic</SelectItem>
                    <SelectItem value="professional">Professional</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="context">Context (Optional)</Label>
                <Input
                  id="context"
                  placeholder="e.g. This is chapter 3 of my novel..."
                  value={context}
                  onChange={(e) => setContext(e.target.value)}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={getWritingAssistance.isPending || !text.trim() || !assistanceType}
              className="w-full"
            >
              {getWritingAssistance.isPending ? (
                <>
                  <PenTool className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Writing...
                </>
              ) : (
                <>
                  <PenTool className="mr-2 h-4 w-4" />
                  Get Writing Suggestions
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          {/* Overall Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                Analysis Summary
                <Badge variant={result.overallScore >= 80 ? 'default' : result.overallScore >= 60 ? 'secondary' : 'destructive'}>
                  Score: {result.overallScore}/100
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              <p className="text-muted-foreground">{result.summary}</p>
            </CardContent>
          </Card>

          {/* Suggestions */}
          {result.suggestions.length > 0 ? (
            <Card>
              <CardHeader>
                <CardTitle>Suggestions ({result.suggestions.length})</CardTitle>
                <CardDescription>
                  Click on suggestions to see detailed explanations
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {result.suggestions.map((suggestion, index) => (
                  <div key={index} className="border rounded-lg p-4 space-y-3">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        {getSuggestionIcon(suggestion.type)}
                        <span className="font-medium capitalize">{suggestion.type}</span>
                      </div>
                      <Badge variant={getConfidenceBadge(suggestion.confidence)}>
                        {Math.round(suggestion.confidence * 100)}% confidence
                      </Badge>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Original:</p>
                        <p className="text-sm bg-red-50 dark:bg-red-900/20 p-2 rounded border">
                          {suggestion.original}
                        </p>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-muted-foreground mb-1">Suggested:</p>
                        <p className="text-sm bg-green-50 dark:bg-green-900/20 p-2 rounded border">
                          {suggestion.suggestion}
                        </p>
                      </div>
                    </div>

                    <div>
                      <p className="text-sm font-medium text-muted-foreground mb-1">Explanation:</p>
                      <p className="text-sm text-muted-foreground">{suggestion.explanation}</p>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>
          ) : (
            <Card>
              <CardContent className="text-center py-8">
                <CheckCircle className="h-12 w-12 text-green-600 mx-auto mb-4" />
                <h3 className="text-lg font-semibold mb-2">Great work!</h3>
                <p className="text-muted-foreground">
                  No significant issues were found in your writing. Your text appears to be well-crafted for the selected criteria.
                </p>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}