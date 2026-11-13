import { useState, type ReactNode } from "react";
import { BookProjectWorkspace } from "@/components/book-project-workspace";
import { useMutation } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Wand2, Copy, Download, FileText, BarChart3, FileDown } from "lucide-react";

interface ContentGenerationRequest {
  draftText: string;
  expansionType: 'expand_scene' | 'develop_characters' | 'add_dialogue' | 'enhance_description' | 'continue_story' | 'full_chapter';
  styleOptions: {
    tone: 'formal' | 'casual' | 'dramatic' | 'humorous' | 'suspenseful' | 'romantic' | 'maintain_original';
    perspective: 'first_person' | 'third_person' | 'maintain_original';
    voice: 'active' | 'passive' | 'mixed' | 'maintain_original';
  };
  targetLength: 'double' | 'triple' | 'specific_word_count';
  targetWordCount?: number;
  genre?: string;
  characterContext?: string;
  plotContext?: string;
}

interface ContentGenerationResponse {
  originalText: string;
  generatedContent: string;
  wordCountOriginal: number;
  wordCountGenerated: number;
  expansionRatio: number;
  styleAnalysis: {
    tone: string;
    complexity: string;
    readability: number;
  };
  suggestions: string[];
}

export function ContentGeneration() {
  return <BookProjectWorkspace>{(bookId, projectPicker) => <ProjectContentGeneration bookId={bookId} projectPicker={projectPicker} />}</BookProjectWorkspace>;
}

export function ProjectContentGeneration({ bookId, projectPicker }: { bookId?: number; projectPicker?: ReactNode }) {
  const { toast } = useToast();
  const [draftText, setDraftText] = useState("");
  const [expansionType, setExpansionType] = useState<ContentGenerationRequest['expansionType']>('expand_scene');
  const [tone, setTone] = useState<ContentGenerationRequest['styleOptions']['tone']>('maintain_original');
  const [perspective, setPerspective] = useState<ContentGenerationRequest['styleOptions']['perspective']>('maintain_original');
  const [voice, setVoice] = useState<ContentGenerationRequest['styleOptions']['voice']>('maintain_original');
  const [targetLength, setTargetLength] = useState<ContentGenerationRequest['targetLength']>('double');
  const [targetWordCount, setTargetWordCount] = useState<number | undefined>(undefined);
  const [genre, setGenre] = useState("");
  const [characterContext, setCharacterContext] = useState("");
  const [plotContext, setPlotContext] = useState("");

  const contentMutation = useMutation({
    mutationFn: async (request: ContentGenerationRequest) => {
      const response = await apiRequest("POST", "/api/ai/generate-content", { ...request, bookId });
      const data = await response.json();
      return data as ContentGenerationResponse;
    },
    onSuccess: (data: ContentGenerationResponse) => {
      toast({
        title: "Content Generated Successfully",
        description: `Expanded from ${data.wordCountOriginal} to ${data.wordCountGenerated} words (${data.expansionRatio}x)`,
      });
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const handleGenerate = () => {
    if (!draftText.trim()) {
      toast({
        title: "No Draft Text",
        description: "Please enter your initial draft to expand.",
        variant: "destructive",
      });
      return;
    }

    const request: ContentGenerationRequest = {
      draftText,
      expansionType,
      styleOptions: {
        tone,
        perspective,
        voice
      },
      targetLength,
      targetWordCount: targetLength === 'specific_word_count' ? targetWordCount : undefined,
      genre: genre || undefined,
      characterContext: characterContext || undefined,
      plotContext: plotContext || undefined
    };

    contentMutation.mutate(request);
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to Clipboard",
      description: "Text has been copied to your clipboard.",
    });
  };

  const downloadAsFormat = (text: string, format: 'txt' | 'md' | 'docx' | 'html') => {
    let content = text;
    let mimeType = 'text/plain';
    let fileName = `generated-content.${format}`;

    switch (format) {
      case 'md':
        // Convert to markdown format
        content = `# Generated Content\n\n${text}`;
        mimeType = 'text/markdown';
        break;
      case 'html':
        // Convert to HTML format
        content = `<!DOCTYPE html>
<html>
<head>
    <title>Generated Content</title>
    <meta charset="UTF-8">
    <style>
        body { font-family: serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
        p { margin-bottom: 1em; }
    </style>
</head>
<body>
    <h1>Generated Content</h1>
    ${text.split('\n\n').map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`).join('\n    ')}
</body>
</html>`;
        mimeType = 'text/html';
        break;
      case 'docx':
        // For DOCX, we'll provide RTF format which most word processors can open
        content = `{\\rtf1\\ansi\\deff0 {\\fonttbl {\\f0 Times New Roman;}}
\\f0\\fs24 \\b Generated Content\\b0\\par\\par
${text.replace(/\n\n/g, '\\par\\par ').replace(/\n/g, '\\par ')}
}`;
        mimeType = 'application/rtf';
        fileName = 'generated-content.rtf';
        break;
      default:
        content = text;
    }

    const blob = new Blob([content], { type: mimeType });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);

    toast({
      title: "Download Started",
      description: `Content saved as ${fileName}`,
    });
  };

  const generationData = contentMutation.data;

  return (
    <div className="space-y-6">
      {projectPicker}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Wand2 className="h-5 w-5" />
            Content Generation
          </CardTitle>
          <CardDescription>
            Expand and enhance your initial draft with AI assistance while maintaining your unique style
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Draft Input */}
          <div className="space-y-2">
            <Label htmlFor="draft">Initial Draft</Label>
            <Textarea
              id="draft"
              placeholder="Paste your initial draft here. This can be a paragraph, scene outline, or chapter beginning..."
              value={draftText}
              onChange={(e) => setDraftText(e.target.value)}
              className="min-h-32"
            />
            <div className="text-sm text-muted-foreground">
              Word count: {draftText.trim().split(/\s+/).filter(word => word.length > 0).length}
            </div>
          </div>

          {/* Expansion Settings */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label>Expansion Type</Label>
              <Select value={expansionType} onValueChange={(value: any) => setExpansionType(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="expand_scene">Expand Scene</SelectItem>
                  <SelectItem value="develop_characters">Develop Characters</SelectItem>
                  <SelectItem value="add_dialogue">Add Dialogue</SelectItem>
                  <SelectItem value="enhance_description">Enhance Description</SelectItem>
                  <SelectItem value="continue_story">Continue Story</SelectItem>
                  <SelectItem value="full_chapter">Full Chapter</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label>Target Length</Label>
              <Select value={targetLength} onValueChange={(value: any) => setTargetLength(value)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="double">Double Length</SelectItem>
                  <SelectItem value="triple">Triple Length</SelectItem>
                  <SelectItem value="specific_word_count">Specific Word Count</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          {targetLength === 'specific_word_count' && (
            <div className="space-y-2">
              <Label htmlFor="wordCount">Target Word Count</Label>
              <Input
                id="wordCount"
                type="number"
                placeholder="e.g., 2000"
                value={targetWordCount || ""}
                onChange={(e) => setTargetWordCount(e.target.value ? parseInt(e.target.value) : undefined)}
              />
            </div>
          )}

          {/* Style Options */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold">Style Options</h3>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Tone</Label>
                <Select value={tone} onValueChange={(value: any) => setTone(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maintain_original">Maintain Original</SelectItem>
                    <SelectItem value="formal">Formal</SelectItem>
                    <SelectItem value="casual">Casual</SelectItem>
                    <SelectItem value="dramatic">Dramatic</SelectItem>
                    <SelectItem value="humorous">Humorous</SelectItem>
                    <SelectItem value="suspenseful">Suspenseful</SelectItem>
                    <SelectItem value="romantic">Romantic</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Perspective</Label>
                <Select value={perspective} onValueChange={(value: any) => setPerspective(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maintain_original">Maintain Original</SelectItem>
                    <SelectItem value="first_person">First Person</SelectItem>
                    <SelectItem value="third_person">Third Person</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label>Voice</Label>
                <Select value={voice} onValueChange={(value: any) => setVoice(value)}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="maintain_original">Maintain Original</SelectItem>
                    <SelectItem value="active">Active</SelectItem>
                    <SelectItem value="passive">Passive</SelectItem>
                    <SelectItem value="mixed">Mixed</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>

          {/* Optional Context */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="genre">Genre (Optional)</Label>
              <Input
                id="genre"
                placeholder="e.g., Fantasy, Mystery, Romance"
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="characters">Character Context (Optional)</Label>
              <Input
                id="characters"
                placeholder="e.g., Sarah is headstrong, Mark is shy"
                value={characterContext}
                onChange={(e) => setCharacterContext(e.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="plot">Plot Context (Optional)</Label>
              <Input
                id="plot"
                placeholder="e.g., Building tension before climax"
                value={plotContext}
                onChange={(e) => setPlotContext(e.target.value)}
              />
            </div>
          </div>

          <Button 
            onClick={handleGenerate} 
            disabled={contentMutation.isPending || !draftText.trim()}
            className="w-full"
          >
            {contentMutation.isPending ? "Generating..." : "Generate Enhanced Content"}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {generationData && (
        <div className="space-y-6">
          {/* Stats */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BarChart3 className="h-5 w-5" />
                Generation Results
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{generationData.wordCountOriginal}</div>
                  <div className="text-sm text-muted-foreground">Original Words</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{generationData.wordCountGenerated}</div>
                  <div className="text-sm text-muted-foreground">Generated Words</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{generationData.expansionRatio}x</div>
                  <div className="text-sm text-muted-foreground">Expansion Ratio</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{generationData.styleAnalysis.readability}</div>
                  <div className="text-sm text-muted-foreground">Readability Score</div>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="flex flex-wrap gap-2">
                <Badge variant="secondary">
                  Tone: {generationData.styleAnalysis.tone}
                </Badge>
                <Badge variant="secondary">
                  Complexity: {generationData.styleAnalysis.complexity}
                </Badge>
              </div>
            </CardContent>
          </Card>

          {/* Generated Content */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  Enhanced Content
                </CardTitle>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => copyToClipboard(generationData.generatedContent)}
                  >
                    <Copy className="h-4 w-4 mr-2" />
                    Copy
                  </Button>
                  <div className="flex gap-1">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadAsFormat(generationData.generatedContent, 'txt')}
                      title="Download as Text"
                    >
                      <FileDown className="h-4 w-4 mr-1" />
                      TXT
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadAsFormat(generationData.generatedContent, 'md')}
                      title="Download as Markdown"
                    >
                      <FileDown className="h-4 w-4 mr-1" />
                      MD
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadAsFormat(generationData.generatedContent, 'html')}
                      title="Download as HTML"
                    >
                      <FileDown className="h-4 w-4 mr-1" />
                      HTML
                    </Button>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => downloadAsFormat(generationData.generatedContent, 'docx')}
                      title="Download as RTF (opens in Word)"
                    >
                      <FileDown className="h-4 w-4 mr-1" />
                      RTF
                    </Button>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="bg-muted p-4 rounded-lg">
                <pre className="whitespace-pre-wrap font-serif text-sm leading-relaxed">
                  {generationData.generatedContent}
                </pre>
              </div>
            </CardContent>
          </Card>

          {/* Suggestions */}
          {generationData.suggestions.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle>Improvement Suggestions</CardTitle>
              </CardHeader>
              <CardContent>
                <ul className="space-y-2">
                  {generationData.suggestions.map((suggestion, index) => (
                    <li key={index} className="flex items-start gap-2">
                      <div className="w-2 h-2 bg-primary rounded-full mt-2 flex-shrink-0" />
                      <span className="text-sm">{suggestion}</span>
                    </li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          )}
        </div>
      )}
    </div>
  );
}