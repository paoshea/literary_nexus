import { useState, useEffect, useCallback } from "react";
import { BookInstructionsExcludedNotice } from "@/components/book-instruction-scope-notice";
import { useSpeechRecognition, type SpeechController } from "@/hooks/useSpeechSynthesis";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import {
  Volume2,
  VolumeX,
  Mic,
  MicOff,
  Play,
  Pause,
  Square,
  SkipBack,
  SkipForward,
  Settings,
  X
} from "lucide-react";

interface VoiceReaderControlsProps {
  commandsOnly?: boolean;
  speech: SpeechController;
  content: string;
  onNavigate?: (action: 'next_page' | 'prev_page' | 'next_chapter' | 'prev_chapter') => void;
  onBookmark?: () => void;
  onSearch?: (query: string) => void;
  className?: string;
}

export function VoiceReaderControls({
  commandsOnly = false,
  speech,
  content,
  onNavigate,
  onBookmark,
  onSearch,
  className = ""
}: VoiceReaderControlsProps) {
  const { toast } = useToast();
  const [isActive, setIsActive] = useState(false);
  const [lastCommand, setLastCommand] = useState<string>("");

  const {
    isSpeaking,
    isPaused,
    isSupported: ttsSupported,
    speak,
    pause,
    resume,
    cancel,
    rate,
    setRate,
  } = speech;

  const {
    isListening,
    transcript,
    isSupported: sttSupported,
    startListening,
    stopListening,
    resetTranscript,
  } = useSpeechRecognition();

  useEffect(() => {
    stopListening();
  }, [content, stopListening]);

  const processCommand = useCallback((command: string) => {
    const lowerCommand = command.toLowerCase().trim();
    setLastCommand(command);

    if (lowerCommand.includes('read') || lowerCommand.includes('play')) {
      if (content) {
        speak(content);
        toast({ title: "Reading", description: "Started reading the content." });
      }
    } else if (lowerCommand.includes('stop') || lowerCommand.includes('cancel')) {
      cancel();
      toast({ title: "Stopped", description: "Reading stopped." });
    } else if (lowerCommand.includes('pause')) {
      pause();
      toast({ title: "Paused", description: "Reading paused." });
    } else if (lowerCommand.includes('resume') || lowerCommand.includes('continue')) {
      resume();
      toast({ title: "Resumed", description: "Reading resumed." });
    } else if (lowerCommand.includes('next page')) {
      onNavigate?.('next_page');
      toast({ title: "Navigation", description: "Going to next page." });
    } else if (lowerCommand.includes('previous page') || lowerCommand.includes('back')) {
      onNavigate?.('prev_page');
      toast({ title: "Navigation", description: "Going to previous page." });
    } else if (lowerCommand.includes('next chapter') || lowerCommand.includes('next section')) {
      onNavigate?.('next_chapter');
      toast({ title: "Navigation", description: "Going to next chapter." });
    } else if (lowerCommand.includes('previous chapter') || lowerCommand.includes('previous section')) {
      onNavigate?.('prev_chapter');
      toast({ title: "Navigation", description: "Going to previous chapter." });
    } else if (lowerCommand.includes('bookmark')) {
      onBookmark?.();
      toast({ title: "Bookmark", description: "Bookmark created." });
    } else if (lowerCommand.includes('faster')) {
      const nextRate = Math.min(rate + 0.25, 1.5);
      setRate(nextRate);
      toast({ title: "Speed", description: `Speed set to ${nextRate}x. Press Read to start again.` });
    } else if (lowerCommand.includes('slower')) {
      const nextRate = Math.max(rate - 0.25, 0.75);
      setRate(nextRate);
      toast({ title: "Speed", description: `Speed set to ${nextRate}x. Press Read to start again.` });
    } else if (lowerCommand.includes('search')) {
      const searchQuery = lowerCommand.replace(/search\s*(for)?/i, '').trim();
      if (searchQuery) {
        onSearch?.(searchQuery);
        toast({ title: "Searching", description: `Searching for: ${searchQuery}` });
      }
    } else {
      toast({ 
        title: "Unknown Command", 
        description: `"${command}" - Try "read", "stop", "next page", etc.`,
        variant: "destructive"
      });
    }
  }, [content, speak, pause, resume, cancel, rate, setRate, onNavigate, onBookmark, onSearch, toast]);

  const toggleListening = () => {
    if (isListening) {
      stopListening();
    } else {
      startListening({
        onResult: (text, isFinal) => {
          if (isFinal && text.trim()) {
            processCommand(text);
          }
        },
        onError: (error) => {
          toast({
            title: "Voice Error",
            description: "Could not recognize speech. Please try again.",
            variant: "destructive",
          });
        },
        continuous: true,
      });
    }
  };

  if (!ttsSupported && !sttSupported) {
    return null;
  }

  if (commandsOnly) {
    if (!sttSupported) return null;
    return (
      <div className="mt-3 space-y-2">
        <Button variant="outline" className="min-h-11 gap-2" onClick={toggleListening}>
          {isListening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
          {isListening ? "Stop voice commands" : "Voice commands"}
        </Button>
        <p className="text-xs text-muted-foreground">Say “read”, “pause”, “resume”, “stop”, “previous section”, “next section”, “faster” or “slower”.</p>
        {isListening && <p role="status" className="text-xs text-muted-foreground">Listening for commands… {transcript}</p>}
      </div>
    );
  }

  if (!isActive) {
    return (
      <div className="flex flex-col gap-2">
      <BookInstructionsExcludedNotice />
      <Button
        variant="outline"
        size="sm"
        onClick={() => setIsActive(true)}
        className={`reader-secondary-control gap-2 ${className}`}
      >
        <Volume2 className="h-4 w-4" />
        Voice Controls
      </Button>
      </div>
    );
  }

  return (
    <div className={`flex flex-col gap-2 p-3 bg-background border rounded-lg shadow-sm ${className}`}>
      <BookInstructionsExcludedNotice />
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Volume2 className="h-4 w-4 text-primary" />
          <span className="text-sm font-medium">Voice Controls</span>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            setIsActive(false);
            cancel();
            stopListening();
          }}
          className="h-6 w-6 p-0"
        >
          <X className="h-4 w-4" />
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        {sttSupported && (
          <Button
            variant={isListening ? "destructive" : "secondary"}
            size="sm"
            onClick={toggleListening}
            className="gap-1"
          >
            {isListening ? (
              <>
                <MicOff className="h-4 w-4" />
                Stop voice commands
              </>
            ) : (
              <>
                <Mic className="h-4 w-4" />
                Voice commands
              </>
            )}
          </Button>
        )}

        {ttsSupported && (
          <>
            {!isSpeaking ? (
              <Button
                variant="default"
                size="sm"
                onClick={() => content && speak(content)}
                className="gap-1"
              >
                <Play className="h-4 w-4" />
                Read
              </Button>
            ) : (
              <>
                <Button
                  variant="secondary"
                  size="sm"
                  onClick={isPaused ? resume : pause}
                  className="gap-1"
                >
                  {isPaused ? (
                    <>
                      <Play className="h-4 w-4" />
                      Resume
                    </>
                  ) : (
                    <>
                      <Pause className="h-4 w-4" />
                      Pause
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={cancel}
                  className="gap-1"
                >
                  <Square className="h-4 w-4" />
                  Stop
                </Button>
              </>
            )}
          </>
        )}

        {onNavigate && (
          <>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('prev_page')}
              className="gap-1"
            >
              <SkipBack className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="sm"
              onClick={() => onNavigate('next_page')}
              className="gap-1"
            >
              <SkipForward className="h-4 w-4" />
            </Button>
          </>
        )}
      </div>

      {isListening && (
        <div className="flex items-center gap-2 text-xs">
          <div className="animate-pulse w-2 h-2 bg-red-500 rounded-full" />
          <span className="text-muted-foreground">Listening for commands...</span>
        </div>
      )}

      {transcript && (
        <div className="text-xs text-muted-foreground">
          Heard: "{transcript}"
        </div>
      )}

      {lastCommand && (
        <div className="text-xs">
          <Badge variant="outline" className="text-xs">
            Last: {lastCommand}
          </Badge>
        </div>
      )}

      <div className="text-xs text-muted-foreground mt-1">
        Say: "read", "stop", "pause", "next page", "bookmark", "faster", "slower"
      </div>
    </div>
  );
}

export default VoiceReaderControls;
