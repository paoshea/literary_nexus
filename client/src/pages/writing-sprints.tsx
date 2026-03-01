import { useState, useEffect, useRef, useCallback } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Link } from "wouter";
import {
  Timer, Play, Square, RotateCcw, Zap, Target,
  Trophy, BookOpen, Flame, ChevronLeft, Maximize2, Minimize2
} from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { apiRequest } from "@/lib/queryClient";
import { useAuth } from "@/hooks/useAuth";

const DURATIONS = [
  { label: "Quick Sprint", minutes: 10, icon: Zap, color: "from-green-500 to-emerald-600" },
  { label: "Pomodoro", minutes: 25, icon: Timer, color: "from-blue-500 to-blue-700" },
  { label: "Deep Focus", minutes: 45, icon: Target, color: "from-purple-500 to-purple-700" },
];

function countWords(text: string): number {
  return text.trim() === "" ? 0 : text.trim().split(/\s+/).length;
}

function formatTime(seconds: number): string {
  const m = Math.floor(seconds / 60).toString().padStart(2, "0");
  const s = (seconds % 60).toString().padStart(2, "0");
  return `${m}:${s}`;
}

type SprintState = "idle" | "running" | "paused" | "complete";

export default function WritingSprints() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [selectedDuration, setSelectedDuration] = useState(25);
  const [state, setState] = useState<SprintState>("idle");
  const [timeLeft, setTimeLeft] = useState(selectedDuration * 60);
  const [text, setText] = useState("");
  const [startWordCount, setStartWordCount] = useState(0);
  const [focusMode, setFocusMode] = useState(false);
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  const wordsWritten = Math.max(0, countWords(text) - startWordCount);
  const totalSeconds = selectedDuration * 60;
  const progress = ((totalSeconds - timeLeft) / totalSeconds) * 100;

  const saveStreakMutation = useMutation({
    mutationFn: (wordsWritten: number) =>
      apiRequest("POST", "/api/gamification/writing-activity", { wordsWritten, minutesSpent: selectedDuration }),
  });

  const clearTimer = () => {
    if (intervalRef.current) clearInterval(intervalRef.current);
  };

  const handleComplete = useCallback(() => {
    clearTimer();
    setState("complete");
    setFocusMode(false);
    const words = wordsWritten;
    if (words > 0 && user) {
      saveStreakMutation.mutate(words);
    }
    const confetti = async () => {
      try {
        const mod = await import("canvas-confetti");
        mod.default({ particleCount: 120, spread: 80, origin: { y: 0.6 } });
      } catch {}
    };
    confetti();
    toast({
      title: "Sprint Complete!",
      description: `Amazing! You wrote ${words} words in ${selectedDuration} minutes.`,
    });
  }, [wordsWritten, selectedDuration, user]);

  useEffect(() => {
    if (state === "running") {
      intervalRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleComplete();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    } else {
      clearTimer();
    }
    return clearTimer;
  }, [state, handleComplete]);

  const startSprint = () => {
    setTimeLeft(selectedDuration * 60);
    setStartWordCount(countWords(text));
    setState("running");
    setFocusMode(true);
    setTimeout(() => textareaRef.current?.focus(), 100);
  };

  const pauseResume = () => {
    setState((s) => (s === "running" ? "paused" : "running"));
  };

  const stopSprint = () => {
    clearTimer();
    setState("idle");
    setFocusMode(false);
  };

  const resetSprint = () => {
    clearTimer();
    setState("idle");
    setTimeLeft(selectedDuration * 60);
    setFocusMode(false);
  };

  const selectDuration = (mins: number) => {
    if (state !== "idle" && state !== "complete") return;
    setSelectedDuration(mins);
    setTimeLeft(mins * 60);
    if (state === "complete") setState("idle");
  };

  const isRunningOrPaused = state === "running" || state === "paused";

  return (
    <div className={`${focusMode ? "fixed inset-0 z-50 bg-gray-950" : "max-w-3xl mx-auto px-4 py-8 pt-6"}`}>
      {/* Header */}
      {!focusMode && (
        <div className="flex items-center gap-3 mb-6">
          <Link href="/author-gamification">
            <Button variant="ghost" size="sm"><ChevronLeft className="w-4 h-4 mr-1" /> Back</Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Writing Sprints</h1>
            <p className="text-sm text-gray-500">Timed, distraction-free writing sessions</p>
          </div>
        </div>
      )}

      {/* Focus mode header */}
      {focusMode && (
        <div className="flex items-center justify-between p-4 border-b border-gray-800">
          <div className="flex items-center gap-3">
            <Badge variant="secondary" className="bg-gray-800 text-gray-300">
              {DURATIONS.find(d => d.minutes === selectedDuration)?.label} — {formatTime(timeLeft)}
            </Badge>
            <span className="text-sm text-gray-400">{wordsWritten} words</span>
          </div>
          <div className="flex items-center gap-2">
            <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white" onClick={pauseResume}>
              {state === "paused" ? <Play className="w-4 h-4" /> : <Square className="w-4 h-4" />}
            </Button>
            <Button size="sm" variant="ghost" className="text-gray-400 hover:text-white" onClick={() => setFocusMode(false)}>
              <Minimize2 className="w-4 h-4" />
            </Button>
          </div>
        </div>
      )}

      {/* Focus mode writing area */}
      {focusMode && (
        <div className="flex flex-col h-full p-6">
          <Textarea
            ref={textareaRef}
            value={text}
            onChange={(e) => setText(e.target.value)}
            placeholder="Start writing…"
            className="flex-1 min-h-[calc(100vh-120px)] bg-transparent border-0 text-gray-100 placeholder-gray-600 text-lg leading-relaxed resize-none focus:ring-0 focus:outline-none"
            readOnly={state === "paused"}
          />
        </div>
      )}

      {/* Normal view */}
      {!focusMode && (
        <>
          {/* Duration selector */}
          {(state === "idle" || state === "complete") && (
            <div className="grid grid-cols-3 gap-3 mb-6">
              {DURATIONS.map((d) => (
                <Card
                  key={d.minutes}
                  className={`cursor-pointer border-2 transition-all ${selectedDuration === d.minutes ? "border-primary shadow-md" : "border-transparent hover:border-gray-300 dark:hover:border-gray-600"}`}
                  onClick={() => selectDuration(d.minutes)}
                >
                  <CardContent className="p-4 text-center">
                    <div className={`w-10 h-10 rounded-full bg-gradient-to-br ${d.color} flex items-center justify-center mx-auto mb-2`}>
                      <d.icon className="w-5 h-5 text-white" />
                    </div>
                    <div className="font-bold text-lg">{d.minutes}m</div>
                    <div className="text-xs text-gray-500">{d.label}</div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}

          {/* Timer display */}
          {isRunningOrPaused && (
            <Card className="mb-4">
              <CardContent className="p-6">
                <div className="text-center mb-4">
                  <div className={`text-6xl font-mono font-bold ${state === "paused" ? "text-gray-400" : "text-primary"}`}>
                    {formatTime(timeLeft)}
                  </div>
                  <div className="text-sm text-gray-500 mt-1">
                    {state === "paused" ? "Paused" : "Keep writing…"}
                  </div>
                </div>
                <Progress value={progress} className="h-2 mb-4" />
                <div className="flex justify-center gap-4 text-sm text-gray-500">
                  <span><Zap className="w-4 h-4 inline mr-1 text-yellow-500" />{wordsWritten} words written</span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Complete state */}
          {state === "complete" && (
            <Card className="mb-4 border-2 border-yellow-400 bg-gradient-to-br from-yellow-50 to-amber-50 dark:from-yellow-900/20 dark:to-amber-900/20">
              <CardContent className="p-6 text-center">
                <Trophy className="w-12 h-12 text-yellow-500 mx-auto mb-3" />
                <h2 className="text-2xl font-bold mb-1">Sprint Complete!</h2>
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                  You wrote <strong>{wordsWritten} words</strong> in {selectedDuration} minutes
                </p>
                <div className="flex gap-3 justify-center">
                  <Button onClick={resetSprint} variant="outline"><RotateCcw className="w-4 h-4 mr-1.5" /> Another Sprint</Button>
                  <Link href="/author-gamification">
                    <Button><Target className="w-4 h-4 mr-1.5" /> View Goals</Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Writing area (non-focus) */}
          <Card className="mb-4">
            <CardHeader className="pb-2">
              <CardTitle className="text-base flex items-center justify-between">
                <span>Writing Area</span>
                {isRunningOrPaused && (
                  <Button variant="ghost" size="sm" onClick={() => setFocusMode(true)}>
                    <Maximize2 className="w-4 h-4 mr-1" /> Focus Mode
                  </Button>
                )}
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                ref={!focusMode ? textareaRef : undefined}
                value={text}
                onChange={(e) => setText(e.target.value)}
                placeholder={state === "idle" ? "Your writing will appear here when the sprint starts…" : "Write freely…"}
                className="min-h-48 resize-none text-base leading-relaxed"
                readOnly={state === "idle" || state === "paused" || state === "complete"}
              />
              <div className="flex items-center justify-between mt-2 text-xs text-gray-400">
                <span>{countWords(text)} total words</span>
                {isRunningOrPaused && <span className="text-primary font-medium">+{wordsWritten} this sprint</span>}
              </div>
            </CardContent>
          </Card>

          {/* Controls */}
          <div className="flex gap-3 justify-center">
            {state === "idle" && (
              <Button size="lg" onClick={startSprint} className="px-8">
                <Play className="w-5 h-5 mr-2" /> Start Sprint
              </Button>
            )}
            {isRunningOrPaused && (
              <>
                <Button size="lg" variant="outline" onClick={pauseResume} data-testid="pause-resume-btn">
                  {state === "paused" ? <><Play className="w-4 h-4 mr-1.5" /> Resume</> : <><Square className="w-4 h-4 mr-1.5" /> Pause</>}
                </Button>
                <Button size="lg" variant="destructive" onClick={stopSprint}>
                  Stop
                </Button>
              </>
            )}
          </div>

          {/* Tips */}
          {state === "idle" && (
            <Card className="mt-6 bg-gray-50 dark:bg-gray-900/50">
              <CardContent className="p-4">
                <h3 className="font-semibold mb-2 text-sm">Sprint Tips</h3>
                <ul className="text-sm text-gray-500 space-y-1.5 list-disc list-inside">
                  <li>Don't edit — just write. Corrections come later.</li>
                  <li>Use Focus Mode to eliminate all distractions.</li>
                  <li>A 25-minute Pomodoro = ~500 words for most writers.</li>
                  <li>Completed sprints count toward your daily writing streak.</li>
                </ul>
              </CardContent>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
