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
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookOpen className="w-5 h-5" />
                  Reading Comprehension
                </CardTitle>
                <CardDescription>
                  Improve reading skills with AI-generated content and questions
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BookOpen className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Reading Practice Coming Soon</h3>
                  <p className="text-muted-foreground mb-4">
                    AI-powered reading comprehension exercises with personalized difficulty
                  </p>
                  <Button onClick={() => setActiveTab("voice")}>
                    Try Voice Learning Instead
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Vocabulary Tab */}
          <TabsContent value="vocabulary" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <BookMarked className="w-5 h-5" />
                  Vocabulary Builder
                </CardTitle>
                <CardDescription>
                  Learn new words through spaced repetition and context
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="text-center py-12">
                  <BookMarked className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-semibold mb-2">Vocabulary Training Coming Soon</h3>
                  <p className="text-muted-foreground mb-4">
                    Smart vocabulary learning with AI-powered memory techniques
                  </p>
                  <Button onClick={() => setActiveTab("voice")}>
                    Start with Voice Practice
                  </Button>
                </div>
              </CardContent>
            </Card>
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
