import { useState, useEffect, useCallback } from "react";
import { useSpeechSynthesis } from "@/hooks/useSpeechSynthesis";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Slider } from "@/components/ui/slider";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Volume2,
  VolumeX,
  Settings,
  ChevronUp,
  ChevronDown,
  Minimize2,
  Maximize2
} from "lucide-react";

interface AudiobookPlayerProps {
  content: string;
  title?: string;
  chapterTitle?: string;
  onChapterChange?: (direction: 'prev' | 'next') => void;
  onPositionChange?: (position: number) => void;
  minimized?: boolean;
  onMinimizeToggle?: () => void;
}

export function AudiobookPlayer({
  content,
  title,
  chapterTitle,
  onChapterChange,
  onPositionChange,
  minimized = false,
  onMinimizeToggle
}: AudiobookPlayerProps) {
  const {
    isSpeaking,
    isPaused,
    isSupported,
    voices,
    currentVoice,
    rate,
    pitch,
    volume,
    speak,
    pause,
    resume,
    cancel,
    setVoice,
    setRate,
    setVolume,
  } = useSpeechSynthesis();

  const [progress, setProgress] = useState(0);
  const [showSettings, setShowSettings] = useState(false);
  const [sentences, setSentences] = useState<string[]>([]);
  const [currentSentenceIndex, setCurrentSentenceIndex] = useState(0);

  useEffect(() => {
    if (content) {
      const splitSentences = content
        .split(/(?<=[.!?])\s+/)
        .filter(s => s.trim().length > 0);
      setSentences(splitSentences);
    }
  }, [content]);

  const updateProgress = useCallback(() => {
    if (sentences.length > 0) {
      const newProgress = ((currentSentenceIndex + 1) / sentences.length) * 100;
      setProgress(newProgress);
      onPositionChange?.(newProgress);
    }
  }, [currentSentenceIndex, sentences.length, onPositionChange]);

  useEffect(() => {
    updateProgress();
  }, [currentSentenceIndex, updateProgress]);

  const speakFromIndex = useCallback((index: number) => {
    if (index >= sentences.length) {
      cancel();
      setCurrentSentenceIndex(0);
      return;
    }

    setCurrentSentenceIndex(index);
    
    speak(sentences[index], {
      onEnd: () => {
        speakFromIndex(index + 1);
      },
      onError: () => {
        console.error('Speech error at sentence', index);
      }
    });
  }, [sentences, speak, cancel]);

  const handlePlay = () => {
    if (isPaused) {
      resume();
    } else if (!isSpeaking) {
      speakFromIndex(currentSentenceIndex);
    }
  };

  const handlePause = () => {
    pause();
  };

  const handleStop = () => {
    cancel();
    setCurrentSentenceIndex(0);
    setProgress(0);
  };

  const handleSkipBack = () => {
    cancel();
    const newIndex = Math.max(0, currentSentenceIndex - 1);
    setCurrentSentenceIndex(newIndex);
    speakFromIndex(newIndex);
  };

  const handleSkipForward = () => {
    cancel();
    const newIndex = Math.min(sentences.length - 1, currentSentenceIndex + 1);
    setCurrentSentenceIndex(newIndex);
    speakFromIndex(newIndex);
  };

  if (!isSupported) {
    return (
      <Card className="bg-muted/50">
        <CardContent className="p-4 text-center text-muted-foreground">
          <VolumeX className="h-8 w-8 mx-auto mb-2 opacity-50" />
          <p className="text-sm">Audio playback not supported in this browser</p>
        </CardContent>
      </Card>
    );
  }

  if (minimized) {
    return (
      <Card className="fixed bottom-4 right-4 z-50 shadow-lg w-80">
        <CardContent className="p-3">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Button
                size="sm"
                variant={isSpeaking && !isPaused ? "secondary" : "default"}
                onClick={isSpeaking && !isPaused ? handlePause : handlePlay}
                className="h-8 w-8 p-0"
              >
                {isSpeaking && !isPaused ? (
                  <Pause className="h-4 w-4" />
                ) : (
                  <Play className="h-4 w-4" />
                )}
              </Button>
              <div className="min-w-0">
                <p className="text-sm font-medium truncate">{title || 'Audiobook'}</p>
                <p className="text-xs text-muted-foreground truncate">{chapterTitle}</p>
              </div>
            </div>
            <div className="flex items-center gap-1">
              <Button
                size="sm"
                variant="ghost"
                onClick={handleStop}
                className="h-8 w-8 p-0"
              >
                <Square className="h-4 w-4" />
              </Button>
              <Button
                size="sm"
                variant="ghost"
                onClick={onMinimizeToggle}
                className="h-8 w-8 p-0"
              >
                <Maximize2 className="h-4 w-4" />
              </Button>
            </div>
          </div>
          <Progress value={progress} className="h-1 mt-2" />
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardContent className="p-4 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            {title && <h4 className="font-medium">{title}</h4>}
            {chapterTitle && (
              <p className="text-sm text-muted-foreground">{chapterTitle}</p>
            )}
          </div>
          <div className="flex items-center gap-2">
            {isSpeaking && (
              <Badge variant="secondary" className="text-xs">
                {isPaused ? 'Paused' : 'Playing'}
              </Badge>
            )}
            {onMinimizeToggle && (
              <Button
                size="sm"
                variant="ghost"
                onClick={onMinimizeToggle}
                className="h-8 w-8 p-0"
              >
                <Minimize2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        </div>

        <div className="space-y-2">
          <Progress value={progress} className="h-2" />
          <div className="flex justify-between text-xs text-muted-foreground">
            <span>Sentence {currentSentenceIndex + 1} of {sentences.length}</span>
            <span>{Math.round(progress)}%</span>
          </div>
        </div>

        <div className="flex items-center justify-center gap-2">
          {onChapterChange && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onChapterChange('prev')}
              className="h-10 w-10 p-0"
            >
              <SkipBack className="h-4 w-4" />
            </Button>
          )}
          
          <Button
            size="sm"
            variant="outline"
            onClick={handleSkipBack}
            disabled={currentSentenceIndex === 0}
            className="h-10 w-10 p-0"
          >
            <ChevronUp className="h-4 w-4 rotate-[-90deg]" />
          </Button>

          <Button
            size="lg"
            variant={isSpeaking && !isPaused ? "secondary" : "default"}
            onClick={isSpeaking && !isPaused ? handlePause : handlePlay}
            className="h-14 w-14 rounded-full"
          >
            {isSpeaking && !isPaused ? (
              <Pause className="h-6 w-6" />
            ) : (
              <Play className="h-6 w-6 ml-0.5" />
            )}
          </Button>

          <Button
            size="sm"
            variant="outline"
            onClick={handleSkipForward}
            disabled={currentSentenceIndex >= sentences.length - 1}
            className="h-10 w-10 p-0"
          >
            <ChevronUp className="h-4 w-4 rotate-90" />
          </Button>

          {onChapterChange && (
            <Button
              size="sm"
              variant="outline"
              onClick={() => onChapterChange('next')}
              className="h-10 w-10 p-0"
            >
              <SkipForward className="h-4 w-4" />
            </Button>
          )}

          <Button
            size="sm"
            variant="outline"
            onClick={handleStop}
            disabled={!isSpeaking && currentSentenceIndex === 0}
            className="h-10 w-10 p-0"
          >
            <Square className="h-4 w-4" />
          </Button>
        </div>

        <div className="flex items-center justify-between">
          <Button
            size="sm"
            variant="ghost"
            onClick={() => setShowSettings(!showSettings)}
            className="text-xs"
          >
            <Settings className="h-4 w-4 mr-1" />
            Settings
            {showSettings ? (
              <ChevronUp className="h-3 w-3 ml-1" />
            ) : (
              <ChevronDown className="h-3 w-3 ml-1" />
            )}
          </Button>

          <div className="flex items-center gap-2">
            <Volume2 className="h-4 w-4 text-muted-foreground" />
            <Slider
              value={[volume]}
              onValueChange={([v]) => setVolume(v)}
              max={1}
              step={0.1}
              className="w-20"
            />
          </div>
        </div>

        {showSettings && (
          <div className="space-y-4 pt-4 border-t">
            <div className="space-y-2">
              <label className="text-sm font-medium">Voice</label>
              <Select
                value={currentVoice?.voiceURI || ''}
                onValueChange={(uri) => {
                  const voice = voices.find(v => v.voiceURI === uri);
                  if (voice) setVoice(voice);
                }}
              >
                <SelectTrigger className="h-9">
                  <SelectValue placeholder="Select voice" />
                </SelectTrigger>
                <SelectContent className="max-h-[200px]">
                  {voices.map((voice) => (
                    <SelectItem key={voice.voiceURI} value={voice.voiceURI}>
                      {voice.name} ({voice.lang})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <div className="flex justify-between text-sm">
                <span>Speed</span>
                <span className="text-muted-foreground">{rate}x</span>
              </div>
              <Slider
                value={[rate]}
                onValueChange={([r]) => setRate(r)}
                min={0.5}
                max={2}
                step={0.25}
              />
            </div>
          </div>
        )}

        {sentences.length > 0 && currentSentenceIndex < sentences.length && (
          <div className="p-3 bg-muted/50 rounded-lg">
            <p className="text-sm text-muted-foreground mb-1">Currently reading:</p>
            <p className="text-sm italic">"{sentences[currentSentenceIndex]}"</p>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default AudiobookPlayer;
