/** Browser speech only. No network, provider, or database dependencies. */
export function narrationChunks(content: string, limit = 200): string[] {
  let text = content;
  if (typeof DOMParser !== "undefined") {
    const doc = new DOMParser().parseFromString(
      content.replace(/<\/(?:p|div|h[1-6]|li|blockquote)>|<br\s*\/?>/gi, "$&\n"),
      "text/html",
    );
    doc.querySelectorAll("script, style, noscript").forEach(node => node.remove());
    text = doc.body.textContent || "";
  }
  const chunks: string[] = [];
  for (const paragraph of text.split(/\n+/)) {
    let remaining = paragraph.replace(/\s+/g, " ").trim();
    while (remaining.length > limit) {
      const prefix = remaining.slice(0, limit + 1);
      const sentence = [...prefix.matchAll(/[.!?;]\s+/g)].at(-1);
      const boundary = sentence ? sentence.index! + 1 : prefix.lastIndexOf(" ");
      const end = boundary > 0 ? boundary : limit;
      chunks.push(remaining.slice(0, end).trim());
      remaining = remaining.slice(end).trim();
    }
    if (remaining) chunks.push(remaining);
  }
  return chunks;
}

export function narrationRate(value: number): number {
  return Number.isFinite(value) ? Math.max(0.75, Math.min(1.5, value)) : 1;
}

export function preferredVoice(
  voices: SpeechSynthesisVoice[], savedURI?: string, language = "en",
): SpeechSynthesisVoice | null {
  const saved = voices.find(v => v.voiceURI === savedURI);
  if (saved) return saved;
  const matching = voices.filter(v => v.lang.split("-")[0] === language.split("-")[0]);
  return matching.find(v => /natural|neural|enhanced|premium/i.test(v.name))
    || matching.find(v => v.default)
    || matching[0]
    || voices.find(v => v.default)
    || voices[0] || null;
}

export interface NarrationStatus {
  isSpeaking: boolean;
  isPaused: boolean;
  error: string | null;
  segmentIndex: number;
  totalSegments: number;
}

export interface NarrationOptions {
  voice?: SpeechSynthesisVoice | null;
  rate?: number;
  pitch?: number;
  volume?: number;
  onEnd?: () => void;
  onError?: (event: SpeechSynthesisErrorEvent) => void;
  onBoundary?: (event: SpeechSynthesisEvent) => void;
}

/** One session owns the native queue. Late events cannot restart cancelled speech. */
export class BrowserNarrator {
  private generation = 0;
  private chunks: string[] = [];
  private index = 0;
  private paused = false;
  private active = false;
  private utterance: SpeechSynthesisUtterance | null = null;
  private startTimer: ReturnType<typeof setTimeout> | undefined;
  private options: NarrationOptions = {};

  constructor(
    private synth: SpeechSynthesis,
    private update: (status: NarrationStatus) => void,
    private createUtterance = (text: string) => new SpeechSynthesisUtterance(text),
    private startTimeoutMs = 15_000,
  ) {}

  private clearStartTimer() {
    clearTimeout(this.startTimer);
    this.startTimer = undefined;
  }

  private watchForStart(generation: number, utterance: SpeechSynthesisUtterance) {
    this.clearStartTimer();
    this.startTimer = setTimeout(() => {
      if (generation !== this.generation || this.utterance !== utterance || this.paused) return;
      this.stop(false);
      this.report("Your browser did not start narration. Try a different voice or keep this page in the foreground.");
    }, this.startTimeoutMs);
    this.startTimer.unref?.();
  }

  private report(error: string | null = null) {
    this.update({
      isSpeaking: this.active, isPaused: this.paused, error,
      segmentIndex: this.active ? this.index : 0, totalSegments: this.chunks.length,
    });
  }

  stop(notify = true) {
    ++this.generation;
    this.clearStartTimer();
    this.active = false;
    this.paused = false;
    this.utterance = null;
    this.synth.cancel();
    if (notify) this.report();
  }

  speak(content: string, options: NarrationOptions = {}) {
    this.stop(false);
    this.chunks = narrationChunks(content);
    this.index = 0;
    this.options = options;
    this.active = this.chunks.length > 0;
    this.report(this.active ? null : "This chapter has no text to read.");
    if (this.active) this.next(this.generation);
  }

  private next(generation: number) {
    if (generation !== this.generation || !this.active || this.paused) return;
    if (this.index >= this.chunks.length) {
      this.active = false;
      this.report();
      this.options.onEnd?.();
      return;
    }
    const utterance = this.createUtterance(this.chunks[this.index]);
    this.utterance = utterance; // Retain the native utterance until its end event.
    utterance.voice = this.options.voice ?? null;
    utterance.rate = narrationRate(this.options.rate ?? 1);
    utterance.pitch = this.options.pitch ?? 1;
    utterance.volume = this.options.volume ?? 1;
    let started = false;
    utterance.onstart = () => {
      if (generation !== this.generation || this.utterance !== utterance) return;
      started = true;
      this.clearStartTimer();
    };
    utterance.onresume = () => {
      if (generation === this.generation && this.utterance === utterance && !started) {
        this.watchForStart(generation, utterance);
      }
    };
    utterance.onboundary = event => {
      if (generation === this.generation) this.options.onBoundary?.(event);
    };
    utterance.onend = () => {
      if (generation !== this.generation || this.utterance !== utterance) return;
      this.clearStartTimer();
      this.utterance = null;
      ++this.index;
      this.next(generation);
    };
    utterance.onerror = event => {
      if (generation !== this.generation || this.utterance !== utterance) return;
      this.stop(false);
      this.report("Narration stopped. Try another device voice, then listen again.");
      this.options.onError?.(event);
    };
    this.report();
    try {
      this.watchForStart(generation, utterance);
      this.synth.speak(utterance);
    } catch {
      this.stop(false);
      this.report("Your browser could not start narration. Try another voice.");
    }
  }

  pause() {
    if (!this.active) return;
    this.paused = true;
    this.clearStartTimer();
    this.synth.pause();
    this.report();
  }

  resume() {
    if (!this.active || !this.paused) return;
    this.paused = false;
    if (this.utterance) this.synth.resume();
    else this.next(this.generation);
    this.report();
  }
}
