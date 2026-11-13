import { useState, type ReactNode } from "react";
import { BookProjectWorkspace } from "@/components/book-project-workspace";
import { normalizeBookGenerationResult } from "@/lib/book-generation-result";
import { useMutation, useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { BookOpen, Wand2, Download, Eye, Clock, FileText, Settings } from "lucide-react";

interface BookGenerationRequest {
  prompt: string;
  genre: string;
  subgenre?: string;
  targetAudience: 'children' | 'young_adult' | 'adult' | 'general';
  writingStyle: 'formal' | 'casual' | 'literary' | 'commercial' | 'experimental' | 'comedic';
  perspective: 'first_person' | 'third_person_limited' | 'third_person_omniscient';
  tense: 'present' | 'past';
  tone: 'serious' | 'humorous' | 'dramatic' | 'light' | 'dark' | 'inspirational';
  chapterCount: number;
  wordsPerChapter: number;
  includeOutline: boolean;
  characterDevelopment: 'minimal' | 'moderate' | 'extensive';
  plotComplexity: 'simple' | 'moderate' | 'complex';
  thematicElements?: string[];
  settingDetails?: string;
  characterNotes?: string;
}

interface BookGenerationResponse {
  title: string;
  outline: {
    summary: string;
    chapters: Array<{
      number: number;
      title: string;
      summary: string;
      keyEvents: string[];
    }>;
    characters: Array<{
      name: string;
      role: string;
      description: string;
    }>;
    themes: string[];
  };
  chapters: Array<{
    number: number;
    title: string;
    content: string;
    wordCount: number;
  }>;
  totalWordCount: number;
  estimatedReadingTime: number;
  generationStats: {
    timeElapsed: number;
    tokensUsed: number;
    cost: number | null;
  };
}

export function BookGenerator() {
  return <BookProjectWorkspace>{(bookId, projectPicker) => <ProjectBookGenerator bookId={bookId} projectPicker={projectPicker} />}</BookProjectWorkspace>;
}

function ProjectBookGenerator({ bookId, projectPicker }: { bookId?: number; projectPicker: ReactNode }) {
  const { toast } = useToast();
  const [prompt, setPrompt] = useState("");
  const [genre, setGenre] = useState("fiction");
  const [subgenre, setSubgenre] = useState("");
  const [targetAudience, setTargetAudience] = useState<BookGenerationRequest['targetAudience']>('adult');
  const [writingStyle, setWritingStyle] = useState<BookGenerationRequest['writingStyle']>('commercial');
  const [perspective, setPerspective] = useState<BookGenerationRequest['perspective']>('third_person_limited');
  const [tense, setTense] = useState<BookGenerationRequest['tense']>('past');
  const [tone, setTone] = useState<BookGenerationRequest['tone']>('serious');
  const [chapterCount, setChapterCount] = useState(5);
  const [wordsPerChapter, setWordsPerChapter] = useState(1000);
  const [includeOutline, setIncludeOutline] = useState(true);
  const [characterDevelopment, setCharacterDevelopment] = useState<BookGenerationRequest['characterDevelopment']>('moderate');
  const [plotComplexity, setPlotComplexity] = useState<BookGenerationRequest['plotComplexity']>('moderate');
  const [settingDetails, setSettingDetails] = useState("");
  const [characterNotes, setCharacterNotes] = useState("");
  const [selectedThemes, setSelectedThemes] = useState<string[]>([]);

  const thematicOptions = [
    // Emotional Themes
    "Love and Romance", "Friendship", "Family", "Betrayal", "Forgiveness", "Redemption", "Loss and Grief", "Hope",
    "Coming of Age", "Identity", "Self-Discovery", "Acceptance", "Sacrifice", "Loyalty", "Trust",
    
    // Social Themes  
    "Social Justice", "Inequality", "Prejudice", "Cultural Clash", "Immigration", "Class Struggle", "Power Dynamics",
    "Corruption", "Revolution", "Freedom", "Oppression", "Community", "Belonging", "Outsider",
    
    // Philosophical Themes
    "Good vs Evil", "Moral Ambiguity", "Ethics", "Free Will vs Fate", "Meaning of Life", "Death and Mortality",
    "Truth vs Lies", "Reality vs Illusion", "Time", "Memory", "Legacy", "Spirituality", "Faith vs Doubt",
    
    // Adventure & Conflict
    "Hero's Journey", "Quest", "Survival", "Revenge", "Justice", "War", "Peace", "Competition", "Rivalry",
    "Overcoming Obstacles", "Perseverance", "Courage", "Fear", "Danger", "Mystery",
    
    // Modern Themes
    "Technology", "Artificial Intelligence", "Environment", "Climate Change", "Globalization", "Social Media",
    "Mental Health", "Addiction", "Capitalism", "Consumerism", "Privacy", "Surveillance",
    
    // Fantasy & Sci-Fi
    "Magic vs Science", "Chosen One", "Prophecy", "Ancient vs Modern", "Alternate Reality", "Time Travel",
    "Parallel Worlds", "Supernatural", "Mythology", "Cosmic Horror", "Space Exploration",
    
    // Style & Tone
    "Dark Comedy", "Satire", "Absurdist", "Gothic", "Noir", "Psychological Thriller", "Slice of Life",
    "Epic Scale", "Intimate", "Surreal", "Realistic", "Fantastical", "Gritty", "Whimsical"
  ];

  const [generationProgress, setGenerationProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState("");
  const [jobId, setJobId] = useState<string | null>(null);
  const [isGenerating, setIsGenerating] = useState(false);

  const bookMutation = useMutation({
    mutationFn: async (request: BookGenerationRequest & { jobId?: string }) => {
      try {
        const response = await apiRequest("POST", "/api/ai/generate-book", { ...request, bookId });
        const data = await response.json();
        return normalizeBookGenerationResult(data);
      } catch (error: any) {
        console.error("Book generation error:", error?.message || String(error));
        throw error;
      }
    },
    onSuccess: (data: BookGenerationResponse) => {
      toast({
        title: "Book Generated Successfully",
        description: `"${data.title}" completed with ${data.totalWordCount.toLocaleString()} words`,
      });
      setGenerationProgress(100);
      setCurrentStep("Generation complete!");
      setJobId(null);
      setIsGenerating(false);
    },
    onError: (error: Error) => {
      toast({
        title: "Generation Failed",
        description: error.message,
        variant: "destructive",
      });
      setGenerationProgress(0);
      setCurrentStep("");
      setJobId(null);
      setIsGenerating(false);
    },
  });

  // Poll real server-side generation progress when a job is running
  const { data: jobStatus } = useQuery<{ step: string; progress: number; status: string }>({
    queryKey: [`/api/ai/generate-book/status/${jobId}`],
    enabled: isGenerating && !!jobId,
    refetchInterval: 1000,
  });

  const displayProgress = (isGenerating && jobStatus) ? jobStatus.progress : generationProgress;
  const displayStep = (isGenerating && jobStatus) ? jobStatus.step : currentStep;

  const handleGenerate = () => {
    if (!prompt.trim()) {
      toast({
        title: "No Prompt Provided",
        description: "Please enter a book concept or prompt.",
        variant: "destructive",
      });
      return;
    }

    const thematicArray = selectedThemes;

    const request: BookGenerationRequest = {
      prompt,
      genre,
      subgenre: subgenre || undefined,
      targetAudience,
      writingStyle,
      perspective,
      tense,
      tone,
      chapterCount,
      wordsPerChapter,
      includeOutline,
      characterDevelopment,
      plotComplexity,
      thematicElements: thematicArray.length > 0 ? thematicArray : undefined,
      settingDetails: settingDetails || undefined,
      characterNotes: characterNotes || undefined
    };

    const newJobId = `job_${Date.now()}_${Math.random().toString(36).substring(2, 9)}`;
    setJobId(newJobId);
    setIsGenerating(true);
    setGenerationProgress(2);
    setCurrentStep("Starting generation...");
    bookMutation.mutate({ ...request, jobId: newJobId });
  };

  const downloadBook = (format: 'txt' | 'md' | 'html' | 'epub') => {
    const bookData = bookMutation.data;
    if (!bookData) return;

    let content = '';
    let mimeType = 'text/plain';
    let fileName = `${bookData.title.replace(/[^a-zA-Z0-9]/g, '-')}.${format}`;

    switch (format) {
      case 'txt':
        content = `${bookData.title}\n${'='.repeat(bookData.title.length)}\n\n`;
        content += `${bookData.outline.summary}\n\n`;
        bookData.chapters.forEach(chapter => {
          content += `Chapter ${chapter.number}: ${chapter.title}\n`;
          content += `${'-'.repeat(chapter.title.length + 12)}\n\n`;
          content += `${chapter.content}\n\n\n`;
        });
        break;
        
      case 'md':
        content = `# ${bookData.title}\n\n`;
        content += `${bookData.outline.summary}\n\n`;
        content += `**Total Word Count:** ${bookData.totalWordCount.toLocaleString()}\n`;
        content += `**Estimated Reading Time:** ${bookData.estimatedReadingTime} minutes\n\n`;
        content += `---\n\n`;
        bookData.chapters.forEach(chapter => {
          content += `## Chapter ${chapter.number}: ${chapter.title}\n\n`;
          content += `${chapter.content}\n\n`;
        });
        mimeType = 'text/markdown';
        break;
        
      case 'html':
        content = `<!DOCTYPE html>
<html>
<head>
    <title>${bookData.title}</title>
    <meta charset="UTF-8">
    <style>
        body { font-family: serif; line-height: 1.6; max-width: 800px; margin: 0 auto; padding: 20px; }
        h1 { text-align: center; margin-bottom: 30px; }
        h2 { margin-top: 40px; page-break-before: always; }
        .summary { font-style: italic; margin-bottom: 30px; padding: 20px; background: #f5f5f5; }
        .chapter { margin-bottom: 40px; }
        .stats { text-align: center; color: #666; margin: 20px 0; }
    </style>
</head>
<body>
    <h1>${bookData.title}</h1>
    <div class="stats">
        ${bookData.totalWordCount.toLocaleString()} words | ${bookData.estimatedReadingTime} minute read
    </div>
    <div class="summary">${bookData.outline.summary}</div>
    ${bookData.chapters.map(chapter => `
    <div class="chapter">
        <h2>Chapter ${chapter.number}: ${chapter.title}</h2>
        ${chapter.content.split('\n\n').map(para => `<p>${para.replace(/\n/g, '<br>')}</p>`).join('')}
    </div>
    `).join('')}
</body>
</html>`;
        mimeType = 'text/html';
        break;
        
      case 'epub':
        // For EPUB, we'll create a simplified version
        content = bookData.chapters.map(chapter => 
          `Chapter ${chapter.number}: ${chapter.title}\n\n${chapter.content}`
        ).join('\n\n---\n\n');
        fileName = fileName.replace('.epub', '.txt');
        break;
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
      description: `Book saved as ${fileName}`,
    });
  };

  const bookData = bookMutation.data;
  const estimatedWords = chapterCount * wordsPerChapter;
  const estimatedTime = Math.ceil(estimatedWords / 200); // Assume 200 words per minute reading speed

  return (
    <div className="space-y-6">
      {projectPicker}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <BookOpen className="h-5 w-5" />
            AI Book Generator
            <Badge className="ml-2" variant="secondary">Premium Feature</Badge>
          </CardTitle>
          <CardDescription>
            Generate complete books from a single prompt with advanced customization options
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Book Concept */}
          <div className="space-y-2">
            <Label htmlFor="prompt">Book Concept / Prompt</Label>
            <Textarea
              id="prompt"
              placeholder="Describe your book idea: theme, plot, characters, setting, or any specific elements you want included..."
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              className="min-h-24"
            />
            <div className="text-sm text-muted-foreground">
              Be as detailed as possible for better results. Include plot ideas, character concepts, themes, or specific scenes.
            </div>
          </div>

          <Tabs defaultValue="basic" className="space-y-4">
            <TabsList className="grid w-full grid-cols-3 text-xs md:text-sm">
              <TabsTrigger value="basic" className="px-2 py-1">Basic</TabsTrigger>
              <TabsTrigger value="style" className="px-2 py-1">Style</TabsTrigger>
              <TabsTrigger value="advanced" className="px-2 py-1">Advanced</TabsTrigger>
            </TabsList>

            <TabsContent value="basic" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Genre</Label>
                  <Select value={genre} onValueChange={setGenre}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="fiction">Fiction</SelectItem>
                      <SelectItem value="comedy">Comedy</SelectItem>
                      <SelectItem value="romance">Romance</SelectItem>
                      <SelectItem value="mystery">Mystery</SelectItem>
                      <SelectItem value="thriller">Thriller</SelectItem>
                      <SelectItem value="fantasy">Fantasy</SelectItem>
                      <SelectItem value="science_fiction">Science Fiction</SelectItem>
                      <SelectItem value="horror">Horror</SelectItem>
                      <SelectItem value="historical">Historical Fiction</SelectItem>
                      <SelectItem value="literary">Literary Fiction</SelectItem>
                      <SelectItem value="adventure">Adventure</SelectItem>
                      <SelectItem value="drama">Drama</SelectItem>
                      <SelectItem value="crime">Crime</SelectItem>
                      <SelectItem value="western">Western</SelectItem>
                      <SelectItem value="dystopian">Dystopian</SelectItem>
                      <SelectItem value="biographical">Biographical</SelectItem>
                      <SelectItem value="self_help">Self-Help</SelectItem>
                      <SelectItem value="memoir">Memoir</SelectItem>
                      <SelectItem value="young_adult">Young Adult</SelectItem>
                      <SelectItem value="children">Children's</SelectItem>
                      <SelectItem value="non_fiction">Non-Fiction</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Target Audience</Label>
                  <Select value={targetAudience} onValueChange={(value: any) => setTargetAudience(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="children">Children (8-12)</SelectItem>
                      <SelectItem value="young_adult">Young Adult (13-18)</SelectItem>
                      <SelectItem value="adult">Adult (18+)</SelectItem>
                      <SelectItem value="general">General Audience</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Number of Chapters</Label>
                  <Input
                    type="number"
                    min="3"
                    max="50"
                    value={chapterCount}
                    onChange={(e) => setChapterCount(parseInt(e.target.value) || 10)}
                  />
                </div>

                <div className="space-y-2">
                  <Label>Words per Chapter</Label>
                  <Input
                    type="number"
                    min="500"
                    max="10000"
                    step="250"
                    value={wordsPerChapter}
                    onChange={(e) => setWordsPerChapter(parseInt(e.target.value) || 2500)}
                  />
                </div>
              </div>

              <div className="bg-muted p-4 rounded-lg">
                <h4 className="font-semibold mb-2">Estimated Output</h4>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>Total Words: <span className="font-medium">{estimatedWords.toLocaleString()}</span></div>
                  <div>Reading Time: <span className="font-medium">~{estimatedTime} minutes</span></div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="style" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Writing Style</Label>
                  <Select value={writingStyle} onValueChange={(value: any) => setWritingStyle(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="commercial">Commercial</SelectItem>
                      <SelectItem value="literary">Literary</SelectItem>
                      <SelectItem value="formal">Formal</SelectItem>
                      <SelectItem value="casual">Casual</SelectItem>
                      <SelectItem value="experimental">Experimental</SelectItem>
                      <SelectItem value="comedic">Comedic</SelectItem>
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
                      <SelectItem value="first_person">First Person</SelectItem>
                      <SelectItem value="third_person_limited">Third Person Limited</SelectItem>
                      <SelectItem value="third_person_omniscient">Third Person Omniscient</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Tense</Label>
                  <Select value={tense} onValueChange={(value: any) => setTense(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="present">Present Tense</SelectItem>
                      <SelectItem value="past">Past Tense</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Tone</Label>
                  <Select value={tone} onValueChange={(value: any) => setTone(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="serious">Serious</SelectItem>
                      <SelectItem value="humorous">Humorous</SelectItem>
                      <SelectItem value="dramatic">Dramatic</SelectItem>
                      <SelectItem value="light">Light</SelectItem>
                      <SelectItem value="dark">Dark</SelectItem>
                      <SelectItem value="inspirational">Inspirational</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="advanced" className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>Character Development</Label>
                  <Select value={characterDevelopment} onValueChange={(value: any) => setCharacterDevelopment(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="minimal">Minimal</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="extensive">Extensive</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label>Plot Complexity</Label>
                  <Select value={plotComplexity} onValueChange={(value: any) => setPlotComplexity(value)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="simple">Simple</SelectItem>
                      <SelectItem value="moderate">Moderate</SelectItem>
                      <SelectItem value="complex">Complex</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-3">
                <Label>Thematic Elements (Optional)</Label>
                <div className="text-sm text-muted-foreground mb-3">
                  Select multiple themes that resonate with your story concept
                </div>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-3 max-h-64 overflow-y-auto border rounded-lg p-4">
                  {thematicOptions.map((theme) => (
                    <div key={theme} className="flex items-center space-x-2">
                      <Checkbox
                        id={theme}
                        checked={selectedThemes.includes(theme)}
                        onCheckedChange={(checked) => {
                          if (checked) {
                            setSelectedThemes([...selectedThemes, theme]);
                          } else {
                            setSelectedThemes(selectedThemes.filter(t => t !== theme));
                          }
                        }}
                      />
                      <Label 
                        htmlFor={theme} 
                        className="text-sm font-normal cursor-pointer hover:text-primary"
                      >
                        {theme}
                      </Label>
                    </div>
                  ))}
                </div>
                {selectedThemes.length > 0 && (
                  <div className="flex flex-wrap gap-2 mt-3">
                    {selectedThemes.map((theme) => (
                      <Badge 
                        key={theme} 
                        variant="secondary" 
                        className="text-xs px-2 py-1"
                      >
                        {theme}
                      </Badge>
                    ))}
                  </div>
                )}
              </div>

              <div className="space-y-2">
                <Label htmlFor="setting">Setting Details (Optional)</Label>
                <Textarea
                  id="setting"
                  placeholder="Describe the time period, location, world-building elements..."
                  value={settingDetails}
                  onChange={(e) => setSettingDetails(e.target.value)}
                  className="min-h-20"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="characters">Character Notes (Optional)</Label>
                <Textarea
                  id="characters"
                  placeholder="Describe main characters, their roles, personalities, relationships..."
                  value={characterNotes}
                  onChange={(e) => setCharacterNotes(e.target.value)}
                  className="min-h-20"
                />
              </div>
            </TabsContent>
          </Tabs>

          {bookMutation.isPending && (
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 animate-spin" />
                <span className="text-sm font-medium">{displayStep}</span>
              </div>
              <Progress value={displayProgress} className="w-full" />
              <div className="text-sm text-muted-foreground text-center">
                This may take several minutes for longer books...
              </div>
            </div>
          )}

          <Button 
            onClick={handleGenerate} 
            disabled={bookMutation.isPending || !prompt.trim()}
            className="w-full"
            size="lg"
          >
            {bookMutation.isPending ? "Generating Book..." : "Generate Complete Book"}
          </Button>
        </CardContent>
      </Card>

      {/* Results */}
      {bookData && (
        <div className="space-y-6">
          {/* Book Overview */}
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="flex items-center gap-2">
                  <FileText className="h-5 w-5" />
                  {bookData.title}
                </CardTitle>
                <div className="flex flex-wrap gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadBook('txt')}
                    className="text-xs md:text-sm"
                  >
                    <Download className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                    TXT
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadBook('md')}
                    className="text-xs md:text-sm"
                  >
                    <Download className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                    MD
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => downloadBook('html')}
                    className="text-xs md:text-sm"
                  >
                    <Download className="h-3 w-3 md:h-4 md:w-4 mr-1 md:mr-2" />
                    HTML
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-4">
                <div className="text-center">
                  <div className="text-2xl font-bold">{bookData.chapters.length}</div>
                  <div className="text-sm text-muted-foreground">Chapters</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{bookData.totalWordCount.toLocaleString()}</div>
                  <div className="text-sm text-muted-foreground">Words</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{bookData.estimatedReadingTime}</div>
                  <div className="text-sm text-muted-foreground">Min Read</div>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold">{bookData.generationStats.cost === null ? "Not reported" : `$${bookData.generationStats.cost.toFixed(4)}`}</div>
                  <div className="text-sm text-muted-foreground">AI Cost</div>
                </div>
              </div>
              
              <Separator className="my-4" />
              
              {bookData.outline.summary && <p className="text-sm leading-relaxed">{bookData.outline.summary}</p>}
            </CardContent>
          </Card>

          {/* Book Content */}
          <Tabs defaultValue={bookData.outline.chapters.length ? "outline" : "chapters"} className="space-y-4">
            <TabsList className="grid w-full grid-cols-1 sm:grid-cols-3 gap-1">
              <TabsTrigger value="outline" className="text-sm sm:text-base px-3 py-2">
                Outline
              </TabsTrigger>
              <TabsTrigger value="chapters" className="text-sm sm:text-base px-3 py-2">
                Chapters
              </TabsTrigger>
              <TabsTrigger value="characters" className="text-sm sm:text-base px-3 py-2">
                <span className="hidden sm:inline">Characters</span>
                <span className="sm:hidden">Cast</span>
              </TabsTrigger>
            </TabsList>

            <TabsContent value="outline">
              <Card>
                <CardHeader>
                  <CardTitle>Chapter Outline</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {bookData.outline.chapters.length === 0 && <p className="text-sm text-muted-foreground">
                    This generation returned chapter drafts without a separate outline. Review the Chapters tab.
                  </p>}
                  {bookData.outline.chapters.map((chapter) => (
                    <div key={chapter.number} className="border-l-4 border-primary pl-4">
                      <h4 className="font-semibold">Chapter {chapter.number}: {chapter.title}</h4>
                      <p className="text-sm text-muted-foreground mb-2">{chapter.summary}</p>
                      {chapter.keyEvents.length > 0 && (
                        <ul className="text-sm space-y-1">
                          {chapter.keyEvents.map((event, idx) => (
                            <li key={idx} className="flex items-start gap-2">
                              <div className="w-1 h-1 bg-primary rounded-full mt-2 flex-shrink-0" />
                              {event}
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>

            <TabsContent value="chapters">
              <div className="space-y-4">
                {bookData.chapters.map((chapter) => (
                  <Card key={chapter.number}>
                    <CardHeader>
                      <CardTitle className="flex items-center justify-between">
                        Chapter {chapter.number}: {chapter.title}
                        <Badge variant="secondary">{chapter.wordCount.toLocaleString()} words</Badge>
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="bg-muted p-4 rounded-lg max-h-96 overflow-y-auto">
                        <pre className="whitespace-pre-wrap font-serif text-sm leading-relaxed">
                          {chapter.content}
                        </pre>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="characters">
              <Card>
                <CardHeader>
                  <CardTitle>Character Profiles</CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  {bookData.outline.characters.length === 0 && <p className="text-sm text-muted-foreground">
                    This generation did not return separate character profiles. Character details may be present in the chapter drafts.
                  </p>}
                  {bookData.outline.characters.map((character, idx) => (
                    <div key={idx} className="border rounded-lg p-4">
                      <h4 className="font-semibold text-lg">{character.name}</h4>
                      <Badge variant="outline" className="mb-2">{character.role}</Badge>
                      <p className="text-sm">{character.description}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            </TabsContent>
          </Tabs>
        </div>
      )}
    </div>
  );
}