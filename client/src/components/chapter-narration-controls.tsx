import { useId } from "react";
import { Headphones, Pause, Play, Square } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { SpeechController } from "@/hooks/useSpeechSynthesis";

export function ChapterNarrationControls({ speech, content }: { speech: SpeechController; content: string }) {
  const voiceId = useId();
  const speedId = useId();
  if (!speech.isSupported) {
    return <p className="mb-6 text-sm text-muted-foreground">Chapter narration is not supported by this browser.</p>;
  }
  return (
    <section aria-label="Chapter narration" className="mb-6 rounded-xl border border-border bg-card text-card-foreground p-3 sm:p-4 font-sans">
      <div className="flex flex-wrap items-center gap-2">
        {!speech.isSpeaking ? (
          <Button className="min-h-11 gap-2" disabled={!content.trim()} onClick={() => speech.speak(content)}>
            <Headphones className="h-4 w-4" /> Listen to this chapter
          </Button>
        ) : (
          <>
            <Button className="min-h-11 gap-2" onClick={speech.isPaused ? speech.resume : speech.pause}>
              {speech.isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
              {speech.isPaused ? "Resume narration" : "Pause narration"}
            </Button>
            <Button className="min-h-11 gap-2" variant="outline" onClick={speech.cancel}>
              <Square className="h-4 w-4" /> Stop narration
            </Button>
          </>
        )}
        <span className="text-xs text-muted-foreground">Browser voice · No AI credits</span>
      </div>
      <div className="mt-3 grid min-w-0 gap-3 sm:grid-cols-[minmax(0,1fr)_8rem]">
        <div className="min-w-0">
          <label htmlFor={voiceId} className="mb-1 block text-sm font-medium">Narration voice</label>
          <select id={voiceId} className="h-11 w-full min-w-0 rounded-md border bg-background px-2 text-sm text-foreground"
            value={speech.currentVoice?.voiceURI ?? ""}
            onChange={event => {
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
      <p className="mt-2 text-xs text-muted-foreground">Voice and speed are remembered for your account in this browser. Changing them stops playback.</p>
      <p className="mt-1 text-xs text-muted-foreground">Your browser may pause audio when the screen locks or the app is in the background. Some device voices require an internet connection.</p>
      {speech.isSpeaking && <p role="status" className="mt-2 text-sm">{speech.isPaused ? "Paused" : "Reading"} · Part {speech.segmentIndex + 1} of {speech.totalSegments}</p>}
      {speech.error && <p role="alert" className="mt-2 text-sm text-destructive">{speech.error}</p>}
    </section>
  );
}
