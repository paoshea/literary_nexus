import { useState, useEffect, useCallback, useRef } from 'react';
import { BrowserNarrator, narrationRate, preferredVoice, type NarrationOptions, type NarrationStatus } from "@/lib/browser-narration";

export interface VoiceProfile {
  id: string;
  name: string;
  voiceURI: string;
  lang: string;
  rate: number;
  pitch: number;
  volume: number;
  isDefault: boolean;
}

export interface SpeechState {
  isSpeaking: boolean;
  isPaused: boolean;
  isSupported: boolean;
  voices: SpeechSynthesisVoice[];
  currentVoice: SpeechSynthesisVoice | null;
  rate: number;
  pitch: number;
  volume: number;
}

export function useSpeechSynthesis({ userId, scopeKey }: { userId?: string; scopeKey?: string } = {}) {
  const [state, setState] = useState<SpeechState>({
    isSpeaking: false,
    isPaused: false,
    isSupported: typeof window !== 'undefined' && 'speechSynthesis' in window,
    voices: [],
    currentVoice: null,
    rate: 1,
    pitch: 1,
    volume: 1,
  });

  const [playback, setPlayback] = useState<NarrationStatus>({
    isSpeaking: false, isPaused: false, error: null, segmentIndex: 0, totalSegments: 0,
  });
  const narrator = useRef<BrowserNarrator | null>(null);
  const saved = useRef<{ voiceURI?: string; rate: number }>({ rate: 1 });
  const storageKey = userId ? `bookbridge:narration:${encodeURIComponent(userId)}` : null;

  useEffect(() => {
    if (!state.isSupported) return;
    try {
      const value = storageKey ? JSON.parse(localStorage.getItem(storageKey) || "{}") : {};
      saved.current = { voiceURI: typeof value?.voiceURI === "string" ? value.voiceURI : undefined, rate: narrationRate(value?.rate ?? 1) };
    } catch {
      saved.current = { rate: 1 };
    }
    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      setState(prev => ({
        ...prev, voices: availableVoices, rate: saved.current.rate,
        currentVoice: preferredVoice(availableVoices, saved.current.voiceURI, navigator.language),
      }));
    };
    loadVoices();
    window.speechSynthesis.addEventListener("voiceschanged", loadVoices);
    return () => {
      window.speechSynthesis.removeEventListener("voiceschanged", loadVoices);
    };
  }, [state.isSupported, storageKey]);

  useEffect(() => {
    if (!state.isSupported) return;
    const session = new BrowserNarrator(window.speechSynthesis, setPlayback);
    narrator.current = session;
    const stop = () => session.stop();
    window.addEventListener("pagehide", stop);
    window.addEventListener("beforeunload", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      window.removeEventListener("beforeunload", stop);
      session.stop(false);
      narrator.current = null;
    };
  }, [state.isSupported]);

  const cancel = useCallback(() => narrator.current?.stop(), []);
  useEffect(() => { cancel(); }, [scopeKey, userId, cancel]);

  const speak = useCallback((text: string, options?: NarrationOptions) => {
    narrator.current?.speak(text, {
      voice: state.currentVoice, rate: state.rate, pitch: state.pitch, volume: state.volume, ...options,
    });
  }, [state.currentVoice, state.rate, state.pitch, state.volume]);
  const pause = useCallback(() => narrator.current?.pause(), []);
  const resume = useCallback(() => narrator.current?.resume(), []);
  const persist = useCallback(() => {
    if (storageKey) {
      try { localStorage.setItem(storageKey, JSON.stringify(saved.current)); } catch { /* Browser storage may be disabled. */ }
    }
  }, [storageKey]);
  const setVoice = useCallback((voice: SpeechSynthesisVoice) => {
    cancel();
    saved.current.voiceURI = voice.voiceURI;
    persist();
    setState(prev => ({ ...prev, currentVoice: voice }));
  }, [cancel, persist]);

  const setRate = useCallback((rate: number) => {
    cancel();
    saved.current.rate = narrationRate(rate);
    persist();
    setState(prev => ({ ...prev, rate: saved.current.rate }));
  }, [cancel, persist]);

  const setPitch = useCallback((pitch: number) => {
    setState(prev => ({ ...prev, pitch: Math.max(0, Math.min(2, pitch)) }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    setState(prev => ({ ...prev, volume: Math.max(0, Math.min(1, volume)) }));
  }, []);

  return {
    ...state,
    ...playback,
    speak,
    pause,
    resume,
    cancel,
    setVoice,
    setRate,
    setPitch,
    setVolume,
  };
}

export type SpeechController = ReturnType<typeof useSpeechSynthesis>;

export function useSpeechRecognition() {
  const [isListening, setIsListening] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [isSupported, setIsSupported] = useState(false);
  const recognitionRef = useRef<any>(null);

  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    setIsSupported(!!SpeechRecognition);

    if (SpeechRecognition) {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = false;
      recognitionRef.current.interimResults = true;
      recognitionRef.current.lang = 'en-US';
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  const startListening = useCallback((options?: {
    onResult?: (transcript: string, isFinal: boolean) => void;
    onError?: (error: any) => void;
    onEnd?: () => void;
    continuous?: boolean;
    lang?: string;
  }) => {
    if (!recognitionRef.current) return;

    recognitionRef.current.continuous = options?.continuous ?? false;
    recognitionRef.current.lang = options?.lang ?? 'en-US';

    recognitionRef.current.onresult = (event: any) => {
      let finalTranscript = '';
      let interimTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const result = event.results[i];
        if (result.isFinal) {
          finalTranscript += result[0].transcript;
        } else {
          interimTranscript += result[0].transcript;
        }
      }

      const currentTranscript = finalTranscript || interimTranscript;
      setTranscript(currentTranscript);
      options?.onResult?.(currentTranscript, !!finalTranscript);
    };

    recognitionRef.current.onerror = (event: any) => {
      setIsListening(false);
      options?.onError?.(event);
    };

    recognitionRef.current.onend = () => {
      setIsListening(false);
      options?.onEnd?.();
    };

    recognitionRef.current.start();
    setIsListening(true);
    setTranscript('');
  }, []);

  const stopListening = useCallback(() => {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setIsListening(false);
  }, []);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  return {
    isListening,
    transcript,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
  };
}
