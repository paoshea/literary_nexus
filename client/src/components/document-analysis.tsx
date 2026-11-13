import { useState, type ReactNode } from 'react';
import { BookProjectWorkspace } from "@/components/book-project-workspace";
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { FileText, Upload, BarChart3, Star, Clock, BookOpen } from 'lucide-react';
import { useMutation } from '@tanstack/react-query';
import { apiRequest } from '@/lib/queryClient';
import { useToast } from '@/hooks/use-toast';

interface AnalysisResult {
  analysis: {
    strengths: string[];
    weaknesses: string[];
    suggestions: string[];
  };
  score: {
    overall: number;
    prose: number;
    plot: number;
    character: number;
    pacing: number;
  };
  wordCount: number;
  readingTime: number;
}

export function DocumentAnalysis() {
  return <BookProjectWorkspace>{(bookId, projectPicker) => <ProjectDocumentAnalysis bookId={bookId} projectPicker={projectPicker} />}</BookProjectWorkspace>;
}

export function ProjectDocumentAnalysis({ bookId, projectPicker }: { bookId?: number; projectPicker?: ReactNode }) {
  const [content, setContent] = useState('');
  const [analysisType, setAnalysisType] = useState('');
  const [genre, setGenre] = useState('');
  const [targetWordCount, setTargetWordCount] = useState('');
  const [existingCharacters, setExistingCharacters] = useState('');
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const { toast } = useToast();

  const analyzeDocument = useMutation({
    mutationFn: async (data: any) => {
      const response = await apiRequest('POST', '/api/ai/analyze-document', { ...data, bookId });
      return response.json();
    },
    onSuccess: (data) => {
      setResult(data);
      toast({
        title: "Analysis Complete",
        description: "Your document has been analyzed successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Analysis Failed",
        description: error.message || "Failed to analyze document",
        variant: "destructive",
      });
    },
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!content.trim() || !analysisType) {
      toast({
        title: "Missing Information",
        description: "Please provide content and select an analysis type.",
        variant: "destructive",
      });
      return;
    }

    const requestData = {
      content: content.trim(),
      analysisType,
      genre: genre || undefined,
      targetWordCount: targetWordCount ? parseInt(targetWordCount) : undefined,
      existingCharacters: existingCharacters ? existingCharacters.split(',').map(c => c.trim()) : undefined,
    };

    analyzeDocument.mutate(requestData);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && file.type === 'text/plain') {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target?.result as string;
        setContent(text);
        toast({
          title: "File Uploaded",
          description: `Loaded ${Math.ceil(text.split(/\s+/).length)} words from ${file.name}`,
        });
      };
      reader.readAsText(file);
    } else {
      toast({
        title: "Invalid File",
        description: "Please upload a .txt file",
        variant: "destructive",
      });
    }
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreVariant = (score: number) => {
    if (score >= 80) return 'default';
    if (score >= 60) return 'secondary';
    return 'destructive';
  };

  return (
    <div className="space-y-6">
      {projectPicker}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <FileText className="h-5 w-5" />
            Document Analysis
          </CardTitle>
          <CardDescription>
            Upload or paste your manuscript for comprehensive AI-powered analysis
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="file-upload">Upload Text File (Optional)</Label>
              <Input
                id="file-upload"
                type="file"
                accept=".txt"
                onChange={handleFileUpload}
                className="cursor-pointer"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="content">Document Content *</Label>
              <Textarea
                id="content"
                placeholder="Paste your manuscript, chapter, or writing sample here..."
                value={content}
                onChange={(e) => setContent(e.target.value)}
                className="min-h-[200px]"
                required
              />
              {content && (
                <div className="text-sm text-muted-foreground">
                  Word count: {content.trim().split(/\s+/).filter(w => w.length > 0).length}
                </div>
              )}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="analysis-type">Analysis Type *</Label>
                <Select value={analysisType} onValueChange={setAnalysisType} required>
                  <SelectTrigger>
                    <SelectValue placeholder="Select analysis type" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="full_manuscript">Full Manuscript Review</SelectItem>
                    <SelectItem value="chapter_review">Chapter Analysis</SelectItem>
                    <SelectItem value="character_analysis">Character Development</SelectItem>
                    <SelectItem value="plot_structure">Plot Structure</SelectItem>
                    <SelectItem value="genre_consistency">Genre Consistency</SelectItem>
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
                <Label htmlFor="target-word-count">Target Word Count (Optional)</Label>
                <Input
                  id="target-word-count"
                  type="number"
                  placeholder="e.g. 80000"
                  value={targetWordCount}
                  onChange={(e) => setTargetWordCount(e.target.value)}
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="existing-characters">Existing Characters (Optional)</Label>
                <Input
                  id="existing-characters"
                  placeholder="e.g. John, Sarah, Dr. Smith"
                  value={existingCharacters}
                  onChange={(e) => setExistingCharacters(e.target.value)}
                />
              </div>
            </div>

            <Button 
              type="submit" 
              disabled={analyzeDocument.isPending || !content.trim() || !analysisType}
              className="w-full"
            >
              {analyzeDocument.isPending ? (
                <>
                  <Upload className="mr-2 h-4 w-4 animate-spin" />
                  Analyzing Document...
                </>
              ) : (
                <>
                  <BarChart3 className="mr-2 h-4 w-4" />
                  Analyze Document
                </>
              )}
            </Button>
          </form>
        </CardContent>
      </Card>

      {result && (
        <div className="space-y-6">
          {/* Overview Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Overall Score</p>
                    <p className={`text-2xl font-bold ${getScoreColor(result.score.overall)}`}>
                      {result.score.overall}/100
                    </p>
                  </div>
                  <Star className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Word Count</p>
                    <p className="text-2xl font-bold">{result.wordCount.toLocaleString()}</p>
                  </div>
                  <BookOpen className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>

            <Card>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-muted-foreground">Reading Time</p>
                    <p className="text-2xl font-bold">{result.readingTime} min</p>
                  </div>
                  <Clock className="h-8 w-8 text-muted-foreground" />
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Detailed Scores */}
          <Card>
            <CardHeader>
              <CardTitle>Detailed Analysis Scores</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              {Object.entries(result.score).map(([category, score]) => (
                category !== 'overall' && (
                  <div key={category} className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="capitalize font-medium">{category}</span>
                      <Badge variant={getScoreVariant(score as number)}>
                        {score}/100
                      </Badge>
                    </div>
                    <Progress value={score as number} className="h-2" />
                  </div>
                )
              ))}
            </CardContent>
          </Card>

          {/* Analysis Results */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Card>
              <CardHeader>
                <CardTitle className="text-green-600">Strengths</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.analysis.strengths.map((strength, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-green-500 mt-1">•</span>
                      <span className="text-sm">{strength}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-red-600">Areas for Improvement</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.analysis.weaknesses.map((weakness, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-red-500 mt-1">•</span>
                      <span className="text-sm">{weakness}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-blue-600">Suggestions</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {result.analysis.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <span className="text-blue-500 mt-1">•</span>
                      <span className="text-sm">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </div>
        </div>
      )}
    </div>
  );
}