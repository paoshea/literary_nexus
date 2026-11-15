import { useId } from "react";
import { createPortal } from "react-dom";
import { Headphones, Pause, Play, Square, SkipBack, SkipForward } from "lucide-react";
import { Button } from "@/components/ui/button";
import { VoiceReaderControls } from "@/components/VoiceReaderControls";
import type { SpeechController } from "@/hooks/useSpeechSynthesis";

interface Props {
  speech: SpeechController;
  content: string;
  title?: string;
  onPrevious?: () => void;
  onNext?: () => void;
  onBookmark?: () => void;
  onSearch?: (query: string) => void;
}

export function ChapterNarrationControls({ speech, content, title, onPrevious, onNext, onBookmark, onSearch }: Props) {
  const voiceId = useId();
  const speedId = useId();
  const active = speech.isSpeaking || speech.isPaused;
  const navigate = (callback?: () => void) => {
    speech.cancel();
    callback?.();
  };
  if (!speech.isSupported) {
    return <p className="mb-6 text-sm text-muted-foreground">Section narration is not supported by this browser.</p>;
  }
  return (
    <section aria-label="Chapter narration" className="mb-6 rounded-xl border border-border bg-card text-card-foreground p-3 sm:p-4 font-sans">
      <div className="flex items-center gap-1 sm:gap-2">
        <Button aria-label="Previous section" variant="outline" className="h-11 w-11 shrink-0 p-0"
          disabled={!onPrevious} onClick={() => navigate(onPrevious)}><SkipBack className="h-4 w-4" /></Button>
        <Button className="min-h-11 gap-2 px-3" disabled={!content.trim()}
          onClick={active ? (speech.isPaused ? speech.resume : speech.pause) : () => speech.speak(content)}>
          {active ? (speech.isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />) : <Headphones className="h-4 w-4" />}
          {active ? (speech.isPaused ? "Resume" : "Pause") : "Listen"}
        </Button>
        <Button className="min-h-11 gap-2 px-3" variant="outline" disabled={!active} onClick={speech.cancel}>
          <Square className="h-4 w-4" /> Stop
        </Button>
        <Button aria-label="Next section" variant="outline" className="h-11 w-11 shrink-0 p-0"
          disabled={!onNext} onClick={() => navigate(onNext)}><SkipForward className="h-4 w-4" /></Button>
      </div>
      <details className="mt-3">
        <summary className="w-fit cursor-pointer rounded text-sm font-medium focus-visible:outline focus-visible:outline-2">Settings</summary>
        <div className="mt-3 grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
          <div className="min-w-0">
            <label htmlFor={voiceId} className="mb-1 block text-sm font-medium">Narration voice</label>
            <select id={voiceId} className="h-11 w-full min-w-0 rounded-md border bg-background px-2 text-sm text-foreground"
              value={speech.currentVoice?.voiceURI ?? ""} onChange={event => {
                const voice = speech.voices.find(v => v.voiceURI === event.target.value);
                if (voice) speech.setVoice(voice);
              }}>
              {!speech.voices.length && <option value="">System default voice</option>}
              {speech.voices.map(voice => <option key={voice.voiceURI} value={voice.voiceURI}>{voice.name} ({voice.lang})</option>)}
            </select>
          </div>
          <div>
            <label htmlFor={speedId} className="mb-1 block text-sm font-medium">Speed</label>
            <select id={speedId} className="h-11 w-full rounded-md border bg-background px-2 text-sm text-foreground"
              value={speech.rate} onChange={event => speech.setRate(Number(event.target.value))}>
              {[0.75, 1, 1.25, 1.5].map(rate => <option key={rate} value={rate}>{rate}x</option>)}
            </select>
          </div>
        </div>
        <VoiceReaderControls commandsOnly speech={speech} content={content}
          onNavigate={action => navigate(action.startsWith("next") ? onNext : onPrevious)}
          onBookmark={onBookmark} onSearch={onSearch} />
        <p className="mt-3 text-xs text-muted-foreground">Browser voice · No AI credits. Voice and speed are saved for your account in this browser; changes stop playback. Screen locking may pause audio. Some voices need internet.</p>
      </details>
      {active && <p role="status" className="mt-2 text-sm">{speech.isPaused ? "Paused" : "Reading"} · Part {speech.segmentIndex + 1} of {speech.totalSegments}</p>}
      {speech.error && <p role="alert" className="mt-2 text-sm text-destructive">{speech.error}</p>}
      {active && createPortal(
        <aside aria-label="Narration mini-player" className="narration-mini-player flex items-center gap-2 rounded-xl border border-border bg-card p-3 font-sans text-card-foreground shadow-lg">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">{title || "Section narration"}</p>
            <p className="text-xs text-muted-foreground">{speech.isPaused ? "Paused" : "Reading"}</p>
          </div>
          <Button aria-label={speech.isPaused ? "Resume narration" : "Pause narration"} className="h-11 w-11 shrink-0 p-0"
            onClick={speech.isPaused ? speech.resume : speech.pause}>
            {speech.isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
          </Button>
          <Button aria-label="Stop narration" variant="outline" className="h-11 w-11 shrink-0 p-0" onClick={speech.cancel}><Square className="h-4 w-4" /></Button>
        </aside>, document.body)}
    </section>
  );
}
