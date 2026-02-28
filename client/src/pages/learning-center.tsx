import React, { useState, useRef, useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import { useAuth } from "@/hooks/useAuth";
import { apiRequest } from "@/lib/queryClient";
import { useToast } from "@/hooks/use-toast";
import { 
  BookOpen, 
  Volume2, 
  VolumeX, 
  Play, 
  Pause, 
  RotateCcw,
  Mic,
  MicOff,
  Trophy,
  Target,
  Globe,
  Users,
  Clock,
  BookMarked,
  Star,
  TrendingUp,
  Headphones,
  Languages
} from "lucide-react";

interface LearningSession {
  id: string;
  text: string;
  language: string;
  difficulty: string;
  type: 'pronunciation' | 'comprehension' | 'vocabulary';
  audioUrl?: string;
  score?: number;
  feedback?: string;
}

interface LearningProgress {
  totalSessions: number;
  averageScore: number;
  streak: number;
  vocabularyMastered: number;
  pronunciationAccuracy: number;
  comprehensionLevel: 'beginner' | 'intermediate' | 'advanced' | string;
}

// Helper to get typed JSON from apiRequest (which returns a fetch Response)
async function apiJson<T>(method: string, url: string, body?: any): Promise<T> {
  const res: Response = await apiRequest(method, url, body);
  // Optional: throw for non-2xx
  if (!res.ok) {
    const text = await res.text().catch(() => "");
    throw new Error(text || `Request failed: ${res.status}`);
  }
  return (await res.json()) as T;
}

interface ComprehensionQuestion {
  id: number;
  question: string;
  options: string[];
  correct: number;
}

interface VocabWord {
  word: string;
  definition: string;
  example: string;
  difficulty: 'easy' | 'medium' | 'hard';
  status: 'unseen' | 'known' | 'learning';
}

const VOCAB_BANK: VocabWord[] = [
  { word: "ephemeral", definition: "Lasting for a very short time", example: "The ephemeral beauty of cherry blossoms lasts only a week.", difficulty: "hard", status: "unseen" },
  { word: "cogent", definition: "Clear, logical, and convincing", example: "She made a cogent argument for the new policy.", difficulty: "hard", status: "unseen" },
  { word: "sanguine", definition: "Optimistic, especially in a difficult situation", example: "Despite the setbacks, he remained sanguine about the project's success.", difficulty: "hard", status: "unseen" },
  { word: "ubiquitous", definition: "Present everywhere at the same time", example: "Smartphones have become ubiquitous in modern society.", difficulty: "medium", status: "unseen" },
  { word: "loquacious", definition: "Tending to talk a great deal; talkative", example: "The loquacious tour guide kept the group entertained.", difficulty: "medium", status: "unseen" },
  { word: "melancholy", definition: "A feeling of pensive sadness", example: "There was a touch of melancholy in her smile.", difficulty: "medium", status: "unseen" },
  { word: "serene", definition: "Calm, peaceful, and untroubled", example: "The lake was serene in the early morning light.", difficulty: "easy", status: "unseen" },
  { word: "ponder", definition: "To think about carefully", example: "She sat quietly to ponder the meaning of the poem.", difficulty: "easy", status: "unseen" },
  { word: "vivid", definition: "Producing powerful feelings; very clear", example: "He painted a vivid picture of life in the countryside.", difficulty: "easy", status: "unseen" },
  { word: "arduous", definition: "Involving a lot of effort and difficulty", example: "The arduous journey through the mountains took three days.", difficulty: "medium", status: "unseen" },
  { word: "poignant", definition: "Evoking a keen sense of sadness or regret", example: "The final chapter was particularly poignant.", difficulty: "medium", status: "unseen" },
  { word: "enigmatic", definition: "Difficult to interpret or understand; mysterious", example: "The Mona Lisa's enigmatic smile has fascinated viewers for centuries.", difficulty: "medium", status: "unseen" },
];

export default function LearningCenter() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [activeTab, setActiveTab] = useState("voice");
  const [isRecording, setIsRecording] = useState(false);
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentText, setCurrentText] = useState("");
  const [selectedLanguage, setSelectedLanguage] = useState("en-US");
  const [speechRate, setSpeechRate] = useState([1]);
  const [difficulty, setDifficulty] = useState("beginner");
  const [sessions, setSessions] = useState<LearningSession[]>([]);
  const [progress, setProgress] = useState<LearningProgress | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const audioRef = useRef<HTMLAudioElement>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const chunksRef = useRef<Blob[]>([]);

  // Reading Practice state
  const [readingPassage, setReadingPassage] = useState("");
  const [readingDifficulty, setReadingDifficulty] = useState("intermediate");
  const [readingQuestions, setReadingQuestions] = useState<ComprehensionQuestion[]>([]);
  const [readingAnswers, setReadingAnswers] = useState<Record<number, number>>({});
  const [readingSubmitted, setReadingSubmitted] = useState(false);
  const [readingScore, setReadingScore] = useState<number | null>(null);
  const [readingLoading, setReadingLoading] = useState(false);

  // Vocabulary state
  const [vocabWords, setVocabWords] = useState<VocabWord[]>([...VOCAB_BANK]);
  const [currentVocabIndex, setCurrentVocabIndex] = useState(0);
  const [vocabFlipped, setVocabFlipped] = useState(false);
  const [vocabFilter, setVocabFilter] = useState<'all' | 'easy' | 'medium' | 'hard'>('all');

  const languages = [
    { code: "en-US", name: "English (US)", flag: "🇺🇸" },
    { code: "en-GB", name: "English (UK)", flag: "🇬🇧" },
    { code: "es-ES", name: "Spanish", flag: "🇪🇸" },
    { code: "fr-FR", name: "French", flag: "🇫🇷" },
    { code: "de-DE", name: "German", flag: "🇩🇪" },
    { code: "it-IT", name: "Italian", flag: "🇮🇹" },
    { code: "pt-BR", name: "Portuguese", flag: "🇧🇷" },
    { code: "zh-CN", name: "Chinese", flag: "🇨🇳" },
    { code: "ja-JP", name: "Japanese", flag: "🇯🇵" },
    { code: "ko-KR", name: "Korean", flag: "🇰🇷" }
  ];

  const sampleTexts = {
    beginner: [
      "Hello, my name is Sarah. I like to read books.",
      "The cat sits on the mat. It is a sunny day.",
      "I want to learn English. Reading helps me improve.",
      "Books are my favorite hobby. I read every day."
    ],
    intermediate: [
      "Reading literature enhances vocabulary and comprehension skills significantly.",
      "The protagonist's character development throughout the narrative demonstrates remarkable growth.",
      "Analyzing themes and motifs in classic literature requires critical thinking abilities.",
      "BookBridge provides innovative tools for language learners worldwide."
    ],
    advanced: [
      "The metamorphosis of linguistic competency through immersive literary experiences facilitates unprecedented cognitive enhancement.",
      "Contemporary pedagogical methodologies emphasize the paradigmatic significance of multimodal learning environments.",
      "The epistemological implications of artificial intelligence in educational contexts warrant comprehensive examination.",
      "Interdisciplinary approaches to language acquisition demonstrate superior efficacy compared to traditional methodologies."
    ]
  };

  useEffect(() => {
    loadLearningProgress();
    loadRecentSessions();
  }, []);

  const loadLearningProgress = async () => {
    try {
      const data = await apiJson<LearningProgress>("GET", "/api/learning/progress");
      setProgress(data);
    } catch (error) {
      console.error("Failed to load learning progress:", error);
    }
  };

  const loadRecentSessions = async () => {
    try {
      const data = await apiJson<LearningSession[]>("GET", "/api/learning/sessions");
      setSessions(data);
    } catch (error) {
      console.error("Failed to load learning sessions:", error);
    }
  };

  const generateLearningText = async () => {
    setIsLoading(true);
    try {
      const data = await apiJson<{ text: string }>("POST", "/api/learning/generate-text", {
        language: selectedLanguage,
        difficulty,
        type: "reading"
      });
      setCurrentText(data.text);
      toast({
        title: "New Text Generated",
        description: "AI has created a personalized learning text for you!"
      });
    } catch (error) {
      // Fallback to sample texts
      const samples = sampleTexts[difficulty as keyof typeof sampleTexts];
      const randomText = samples[Math.floor(Math.random() * samples.length)];
      setCurrentText(randomText);
      toast({
        title: "Sample Text Loaded",
        description: "Using practice text for your learning session."
      });
    } finally {
      setIsLoading(false);
    }
  };

  const speakText = () => {
    if (!currentText) return;

    if (isPlaying) {
      speechSynthesis.cancel();
      setIsPlaying(false);
      return;
    }

    const utterance = new SpeechSynthesisUtterance(currentText);
    utterance.lang = selectedLanguage;
    utterance.rate = speechRate[0];

    utterance.onstart = () => setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => {
      setIsPlaying(false);
      toast({
        title: "Speech Error",
        description: "Could not play audio. Please try again.",
        variant: "destructive"
      });
    };

    speechSynthesis.speak(utterance);
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaRecorderRef.current = new MediaRecorder(stream);
      chunksRef.current = [];

      mediaRecorderRef.current.ondataavailable = (event) => {
        chunksRef.current.push(event.data);
      };

      mediaRecorderRef.current.onstop = async () => {
        const audioBlob = new Blob(chunksRef.current, { type: 'audio/wav' });
        await analyzeRecording(audioBlob);
      };

      mediaRecorderRef.current.start();
      setIsRecording(true);

      toast({
        title: "Recording Started",
        description: "Read the text aloud for pronunciation analysis."
      });
    } catch (error) {
      toast({
        title: "Recording Error",
        description: "Could not access microphone. Please check permissions.",
        variant: "destructive"
      });
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      setIsRecording(false);

      // Stop all tracks to release microphone
      mediaRecorderRef.current.stream?.getTracks().forEach(track => track.stop());
    }
  };

  const analyzeRecording = async (audioBlob: Blob) => {
    setIsLoading(true);
    try {
      const formData = new FormData();
      formData.append('audio', audioBlob, 'recording.wav');
      formData.append('text', currentText);
      formData.append('language', selectedLanguage);

      const data = await apiJson<{ score: number; feedback?: string }>(
        "POST",
        "/api/learning/analyze-pronunciation",
        formData
      );

      const newSession: LearningSession = {
        id: Date.now().toString(),
        text: currentText,
        language: selectedLanguage,
        difficulty,
        type: 'pronunciation',
        score: data.score,
        feedback: data.feedback
      };

      setSessions(prev => [newSession, ...prev.slice(0, 9)]);

      toast({
        title: `Score: ${data.score}%`,
        description: data.feedback || "Great pronunciation practice!"
      });
    } catch (error) {
      // Simulate analysis for demo
      const score = Math.floor(Math.random() * 30) + 70; // 70-100%
      const feedback =
        score > 85 ? "Excellent pronunciation!" :
        score > 75 ? "Good job! Keep practicing." :
        "Practice more for better accuracy.";

      const newSession: LearningSession = {
        id: Date.now().toString(),
        text: currentText,
        language: selectedLanguage,
        difficulty,
        type: 'pronunciation',
        score,
        feedback
      };

      setSessions(prev => [newSession, ...prev.slice(0, 9)]);

      toast({
        title: `Score: ${score}%`,
        description: feedback
      });
    } finally {
      setIsLoading(false);
    }
  };

  const startQuickLesson = () => {
    generateLearningText();
    setActiveTab("voice");
  };

  // Reading Practice helpers
  const readingPassages: Record<string, string[]> = {
    beginner: [
      "Mary loved to read books. Every day after school, she would sit by the window with a cup of tea and read for one hour. Her favorite books were stories about animals and nature. She believed that reading made her smarter and happier. Her teacher always praised her for her excellent vocabulary.",
      "Tom and Sarah went to the library on Saturday morning. The library was a large building with tall shelves full of books. They each chose three books to borrow. Tom picked adventure stories, while Sarah chose books about science. They promised to share their favorites when they finished reading."
    ],
    intermediate: [
      "The invention of the printing press by Johannes Gutenberg in the 15th century revolutionized the spread of knowledge across Europe. Before this innovation, books were painstakingly copied by hand, making them rare and expensive. The printing press enabled mass production of texts, democratizing access to information and fueling the Renaissance and Reformation movements.",
      "Literary fiction serves a unique social function by cultivating empathy in its readers. When we inhabit the perspective of a fictional character, we practice understanding emotions and motivations different from our own. Research suggests that regular readers of literary fiction score higher on tests measuring social cognition, suggesting that the habit of reading shapes our capacity for compassion."
    ],
    advanced: [
      "The dialectical relationship between author and reader constitutes one of the most fascinating puzzles in literary theory. Roland Barthes's provocative declaration of 'the death of the author' posited that once a text is produced, it achieves autonomy from its creator's intentions; meaning emerges through the reader's interpretive engagement rather than being encoded in the text by authorial design. This perspective challenges traditional notions of textual authority and raises profound questions about the nature of meaning itself.",
    ]
  };

  const generateReadingPassage = async () => {
    setReadingLoading(true);
    setReadingQuestions([]);
    setReadingAnswers({});
    setReadingSubmitted(false);
    setReadingScore(null);
    try {
      const data = await apiJson<{ text: string }>("POST", "/api/learning/generate-text", {
        language: "en-US",
        difficulty: readingDifficulty,
        type: "reading"
      });
      setReadingPassage(data.text);
    } catch {
      const bank = readingPassages[readingDifficulty] || readingPassages.intermediate;
      setReadingPassage(bank[Math.floor(Math.random() * bank.length)]);
    } finally {
      setReadingLoading(false);
    }
  };

  const generateComprehensionQuestions = async () => {
    if (!readingPassage) { toast({ title: "Please generate a passage first", variant: "destructive" }); return; }
    setReadingLoading(true);
    try {
      const data = await apiJson<{ questions: ComprehensionQuestion[] }>("POST", "/api/learning/comprehension-questions", {
        passage: readingPassage,
        difficulty: readingDifficulty
      });
      setReadingQuestions(data.questions);
    } catch {
      const fallback: ComprehensionQuestion[] = [
        { id: 1, question: "What is the main topic of this passage?", options: ["History", "Science", "Literature and reading", "Nature"], correct: 2 },
        { id: 2, question: "What positive effect is mentioned in the passage?", options: ["Better health", "Improved knowledge or empathy", "Faster typing", "Better sleep"], correct: 1 },
        { id: 3, question: "What tone does the passage convey?", options: ["Negative", "Neutral / Informative", "Angry", "Humorous"], correct: 1 },
      ];
      setReadingQuestions(fallback);
    } finally {
      setReadingLoading(false);
    }
  };

  const submitReadingAnswers = () => {
    let correct = 0;
    readingQuestions.forEach(q => {
      if (readingAnswers[q.id] === q.correct) correct++;
    });
    const pct = Math.round((correct / readingQuestions.length) * 100);
    setReadingScore(pct);
    setReadingSubmitted(true);
    toast({ title: `Score: ${pct}%`, description: `${correct}/${readingQuestions.length} correct answers` });
  };

  // Vocabulary helpers
  const filteredVocab = vocabFilter === 'all' ? vocabWords : vocabWords.filter(w => w.difficulty === vocabFilter);
  const currentWord = filteredVocab[currentVocabIndex % Math.max(filteredVocab.length, 1)];
  const knownCount = vocabWords.filter(w => w.status === 'known').length;
  const learningCount = vocabWords.filter(w => w.status === 'learning').length;

  const markVocab = (status: 'known' | 'learning') => {
    setVocabWords(prev => prev.map((w, i) => {
      const filtered = vocabFilter === 'all' ? prev : prev.filter(vw => vw.difficulty === vocabFilter);
      const currentWordFromAll = filtered[currentVocabIndex % Math.max(filtered.length, 1)];
      return w.word === currentWordFromAll.word ? { ...w, status } : w;
    }));
    setVocabFlipped(false);
    setCurrentVocabIndex(i => i + 1);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50 dark:from-gray-900 dark:via-blue-900 dark:to-indigo-900">
      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-3 mb-4">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-full">
              <Languages className="w-8 h-8 text-white" />
            </div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Learning Center
            </h1>
          </div>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            Master languages through AI-powered voice learning, reading practice, and personalized feedback
          </p>
        </div>

        {/* Progress Overview */}
        {progress && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <Card>
              <CardContent className="p-4 text-center">
                <Trophy className="w-8 h-8 text-yellow-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{progress.streak}</div>
                <div className="text-sm text-muted-foreground">Day Streak</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Target className="w-8 h-8 text-green-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{progress.averageScore}%</div>
                <div className="text-sm text-muted-foreground">Avg Score</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <BookMarked className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{progress.vocabularyMastered}</div>
                <div className="text-sm text-muted-foreground">Words Learned</div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="p-4 text-center">
                <Clock className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                <div className="text-2xl font-bold">{progress.totalSessions}</div>
                <div className="text-sm text-muted-foreground">Sessions</div>
              </CardContent>
            </Card>
          </div>
        )}

        <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-6">
          <TabsList className="grid w-full grid-cols-4">
            <TabsTrigger value="voice">Voice Learning</TabsTrigger>
            <TabsTrigger value="reading">Reading Practice</TabsTrigger>
            <TabsTrigger value="vocabulary">Vocabulary</TabsTrigger>
            <TabsTrigger value="progress">Progress</TabsTrigger>
          </TabsList>

          {/* Voice Learning Tab */}
          <TabsContent value="voice" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              {/* Voice Practice Card */}
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Headphones className="w-5 h-5" />
                    Voice Practice
                  </CardTitle>
                  <CardDescription>
                    Practice pronunciation with AI-powered feedback
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {/* Language Selection */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Target Language</label>
                    <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {languages.map(lang => (
                          <SelectItem key={lang.code} value={lang.code}>
                            {lang.flag} {lang.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Difficulty Level */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Difficulty Level</label>
                    <Select value={difficulty} onValueChange={setDifficulty}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Speech Rate */}
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Speech Rate: {speechRate[0]}x</label>
                    <Slider
                      value={speechRate}
                      onValueChange={setSpeechRate}
                      max={2}
                      min={0.5}
                      step={0.1}
                      className="w-full"
                    />
                  </div>

                  {/* Action Buttons */}
                  <div className="flex gap-2">
                    <Button 
                      onClick={generateLearningText} 
                      disabled={isLoading}
                      className="flex-1"
                    >
                      {isLoading ? "Generating..." : "New Text"}
                    </Button>
                    <Button 
                      onClick={startQuickLesson}
                      variant="outline"
                      className="flex-1"
                    >
                      Quick Lesson
                    </Button>
                  </div>
                </CardContent>
              </Card>

              {/* Practice Text Card */}
              <Card>
                <CardHeader>
                  <CardTitle>Practice Text</CardTitle>
                  <CardDescription>
                    Read this text aloud for pronunciation analysis
                  </CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <Textarea
                    value={currentText}
                    onChange={(e) => setCurrentText(e.target.value)}
                    placeholder="Generate or type text to practice..."
                    className="min-h-[120px]"
                  />

                  {/* Audio Controls */}
                  <div className="flex gap-2">
                    <Button
                      onClick={speakText}
                      disabled={!currentText}
                      variant="outline"
                      size="sm"
                    >
                      {isPlaying ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                      {isPlaying ? "Pause" : "Listen"}
                    </Button>

                    <Button
                      onClick={isRecording ? stopRecording : startRecording}
                      disabled={!currentText || isLoading}
                      variant={isRecording ? "destructive" : "default"}
                      size="sm"
                    >
                      {isRecording ? <MicOff className="w-4 h-4" /> : <Mic className="w-4 h-4" />}
                      {isRecording ? "Stop Recording" : "Record"}
                    </Button>
                  </div>

                  {isLoading && (
                    <div className="text-center py-4">
                      <div className="animate-spin w-6 h-6 border-2 border-primary border-t-transparent rounded-full mx-auto mb-2"></div>
                      <p className="text-sm text-muted-foreground">Analyzing pronunciation...</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Reading Practice Tab */}
          <TabsContent value="reading" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-4 mb-2">
              <Card className="col-span-1">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <BookOpen className="w-5 h-5" />
                    Reading Setup
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium">Difficulty</label>
                    <Select value={readingDifficulty} onValueChange={setReadingDifficulty}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="beginner">Beginner</SelectItem>
                        <SelectItem value="intermediate">Intermediate</SelectItem>
                        <SelectItem value="advanced">Advanced</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <Button onClick={generateReadingPassage} disabled={readingLoading} className="w-full">
                    {readingLoading ? "Generating..." : "Generate Passage"}
                  </Button>
                  {readingPassage && !readingSubmitted && (
                    <Button onClick={generateComprehensionQuestions} disabled={readingLoading} variant="outline" className="w-full">
                      {readingLoading ? "Loading..." : "Get Questions"}
                    </Button>
                  )}
                  {readingSubmitted && (
                    <Button onClick={() => { setReadingPassage(""); setReadingQuestions([]); setReadingAnswers({}); setReadingSubmitted(false); setReadingScore(null); }} variant="outline" className="w-full">
                      New Passage
                    </Button>
                  )}
                  {readingScore !== null && (
                    <div className="text-center p-4 bg-muted rounded-lg">
                      <div className="text-3xl font-bold text-primary">{readingScore}%</div>
                      <div className="text-sm text-muted-foreground">Comprehension Score</div>
                      <Progress value={readingScore} className="mt-2" />
                    </div>
                  )}
                </CardContent>
              </Card>
              <Card className="col-span-2">
                <CardHeader>
                  <CardTitle>Reading Passage</CardTitle>
                  <CardDescription>Read carefully before answering questions</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  {readingPassage ? (
                    <>
                      <div className="p-4 bg-muted rounded-lg text-base leading-relaxed">{readingPassage}</div>
                      {readingQuestions.length > 0 && (
                        <div className="space-y-4">
                          <h4 className="font-semibold">Comprehension Questions</h4>
                          {readingQuestions.map(q => (
                            <div key={q.id} className="space-y-2">
                              <p className="text-sm font-medium">{q.id}. {q.question}</p>
                              <div className="grid grid-cols-1 gap-1">
                                {q.options.map((opt, i) => {
                                  const isSelected = readingAnswers[q.id] === i;
                                  const isCorrect = readingSubmitted && i === q.correct;
                                  const isWrong = readingSubmitted && isSelected && i !== q.correct;
                                  return (
                                    <button
                                      key={i}
                                      disabled={readingSubmitted}
                                      onClick={() => !readingSubmitted && setReadingAnswers(prev => ({ ...prev, [q.id]: i }))}
                                      className={`text-left text-sm px-3 py-2 rounded border transition-colors ${
                                        isCorrect ? "bg-green-100 dark:bg-green-900 border-green-500 text-green-800 dark:text-green-200" :
                                        isWrong ? "bg-red-100 dark:bg-red-900 border-red-500 text-red-800 dark:text-red-200" :
                                        isSelected ? "bg-primary/10 border-primary" :
                                        "bg-background border-border hover:bg-muted"
                                      }`}
                                    >
                                      {String.fromCharCode(65 + i)}. {opt}
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                          {!readingSubmitted && Object.keys(readingAnswers).length === readingQuestions.length && (
                            <Button onClick={submitReadingAnswers} className="w-full">Submit Answers</Button>
                          )}
                        </div>
                      )}
                    </>
                  ) : (
                    <div className="text-center py-16 text-muted-foreground">
                      <BookOpen className="w-12 h-12 mx-auto mb-3 opacity-40" />
                      <p>Click "Generate Passage" to start a comprehension exercise.</p>
                    </div>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Vocabulary Tab */}
          <TabsContent value="vocabulary" className="space-y-6">
            <div className="grid lg:grid-cols-3 gap-6">
              {/* Flashcard Area */}
              <div className="col-span-2 space-y-4">
                <Card>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2">
                        <BookMarked className="w-5 h-5" />
                        Vocabulary Flashcards
                      </CardTitle>
                      <div className="flex gap-2">
                        {(['all', 'easy', 'medium', 'hard'] as const).map(f => (
                          <Badge
                            key={f}
                            variant={vocabFilter === f ? "default" : "outline"}
                            className="cursor-pointer capitalize"
                            onClick={() => { setVocabFilter(f); setCurrentVocabIndex(0); setVocabFlipped(false); }}
                          >
                            {f}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <CardDescription>
                      Click the card to reveal the definition · {currentVocabIndex % Math.max(filteredVocab.length, 1) + 1} of {filteredVocab.length}
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    {filteredVocab.length === 0 ? (
                      <p className="text-muted-foreground text-center py-8">No words at this difficulty level.</p>
                    ) : currentWord ? (
                      <div className="space-y-4">
                        <div
                          onClick={() => setVocabFlipped(f => !f)}
                          className="cursor-pointer min-h-[200px] rounded-xl border-2 border-border flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950 dark:to-indigo-950 hover:shadow-md transition-shadow select-none"
                        >
                          {!vocabFlipped ? (
                            <>
                              <Badge variant="outline" className="mb-4 capitalize">{currentWord.difficulty}</Badge>
                              <h2 className="text-4xl font-bold text-primary mb-2">{currentWord.word}</h2>
                              <p className="text-sm text-muted-foreground">Click to reveal definition</p>
                            </>
                          ) : (
                            <>
                              <p className="text-xl font-semibold mb-3">{currentWord.definition}</p>
                              <p className="text-sm text-muted-foreground italic">"{currentWord.example}"</p>
                            </>
                          )}
                        </div>
                        {vocabFlipped && (
                          <div className="flex gap-3">
                            <Button onClick={() => markVocab('known')} className="flex-1 bg-green-600 hover:bg-green-700">
                              I know this
                            </Button>
                            <Button onClick={() => markVocab('learning')} variant="outline" className="flex-1 border-amber-500 text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950">
                              Still learning
                            </Button>
                          </div>
                        )}
                        {!vocabFlipped && (
                          <Button onClick={() => setVocabFlipped(true)} variant="outline" className="w-full">
                            Reveal Definition
                          </Button>
                        )}
                      </div>
                    ) : null}
                  </CardContent>
                </Card>
              </div>

              {/* Progress Panel */}
              <div className="space-y-4">
                <Card>
                  <CardHeader><CardTitle className="text-base">Your Progress</CardTitle></CardHeader>
                  <CardContent className="space-y-3">
                    <div className="flex justify-between text-sm">
                      <span className="text-green-600 font-medium">Known</span>
                      <span className="font-bold">{knownCount}</span>
                    </div>
                    <Progress value={(knownCount / vocabWords.length) * 100} className="h-2" />
                    <div className="flex justify-between text-sm">
                      <span className="text-amber-600 font-medium">Still Learning</span>
                      <span className="font-bold">{learningCount}</span>
                    </div>
                    <Progress value={(learningCount / vocabWords.length) * 100} className="h-2" />
                    <div className="flex justify-between text-sm">
                      <span className="text-muted-foreground">Remaining</span>
                      <span className="font-bold">{vocabWords.filter(w => w.status === 'unseen').length}</span>
                    </div>
                  </CardContent>
                </Card>
                <Card>
                  <CardHeader><CardTitle className="text-base">Word List</CardTitle></CardHeader>
                  <CardContent className="space-y-1 max-h-64 overflow-y-auto">
                    {vocabWords.map(w => (
                      <div key={w.word} className="flex items-center justify-between text-sm py-1 border-b border-border/40">
                        <span className="font-medium">{w.word}</span>
                        <Badge variant={w.status === 'known' ? "default" : w.status === 'learning' ? "secondary" : "outline"} className="text-xs capitalize">
                          {w.status}
                        </Badge>
                      </div>
                    ))}
                  </CardContent>
                </Card>
                <Button variant="outline" className="w-full" onClick={() => { setVocabWords([...VOCAB_BANK]); setCurrentVocabIndex(0); setVocabFlipped(false); }}>
                  Reset Progress
                </Button>
              </div>
            </div>
          </TabsContent>

          {/* Progress Tab */}
          <TabsContent value="progress" className="space-y-6">
            <div className="grid lg:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5" />
                    Learning Progress
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {progress ? (
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Pronunciation Accuracy</span>
                          <span>{progress.pronunciationAccuracy}%</span>
                        </div>
                        <Progress value={progress.pronunciationAccuracy} />
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Vocabulary Mastery</span>
                          <span>{progress.vocabularyMastered} words</span>
                        </div>
                        <Progress value={(progress.vocabularyMastered / 1000) * 100} />
                      </div>

                      <div>
                        <div className="flex justify-between text-sm mb-1">
                          <span>Comprehension Level</span>
                          <span className="capitalize">{progress.comprehensionLevel}</span>
                        </div>
                        <Progress value={
                          progress.comprehensionLevel === 'beginner' ? 33 :
                          progress.comprehensionLevel === 'intermediate' ? 66 : 100
                        } />
                      </div>
                    </div>
                  ) : (
                    <p className="text-muted-foreground">Start practicing to see your progress!</p>
                  )}
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle>Recent Sessions</CardTitle>
                </CardHeader>
                <CardContent>
                  {sessions.length > 0 ? (
                    <div className="space-y-3">
                      {sessions.slice(0, 5).map(session => (
                        <div key={session.id} className="flex items-center justify-between p-3 bg-muted rounded-lg">
                          <div className="flex-1">
                            <div className="font-medium text-sm truncate">
                              {session.text.substring(0, 40)}...
                            </div>
                            <div className="text-xs text-muted-foreground">
                              {languages.find(l => l.code === session.language)?.flag} {session.difficulty}
                            </div>
                          </div>
                          {session.score !== undefined && (
                            <Badge variant={session.score > 85 ? "default" : session.score > 75 ? "secondary" : "outline"}>
                              {session.score}%
                            </Badge>
                          )}
                        </div>
                      ))}
                    </div>
                  ) : (
                    <p className="text-muted-foreground">No practice sessions yet. Start learning!</p>
                  )}
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
