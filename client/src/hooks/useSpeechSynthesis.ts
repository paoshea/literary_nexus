import { useState, useEffect, useCallback, useRef } from 'react';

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

export function useSpeechSynthesis() {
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

  const utteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (!state.isSupported) return;

    const loadVoices = () => {
      const availableVoices = window.speechSynthesis.getVoices();
      if (availableVoices.length > 0) {
        setState(prev => ({
          ...prev,
          voices: availableVoices,
          currentVoice: prev.currentVoice || availableVoices.find(v => v.default) || availableVoices[0],
        }));
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => {
      window.speechSynthesis.onvoiceschanged = null;
    };
  }, [state.isSupported]);

  const speak = useCallback((text: string, options?: Partial<{
    voice: SpeechSynthesisVoice;
    rate: number;
    pitch: number;
    volume: number;
    onEnd: () => void;
    onError: (error: SpeechSynthesisErrorEvent) => void;
    onBoundary: (event: SpeechSynthesisEvent) => void;
  }>) => {
    if (!state.isSupported) return;

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = options?.voice || state.currentVoice;
    utterance.rate = options?.rate ?? state.rate;
    utterance.pitch = options?.pitch ?? state.pitch;
    utterance.volume = options?.volume ?? state.volume;

    utterance.onstart = () => {
      setState(prev => ({ ...prev, isSpeaking: true, isPaused: false }));
    };

    utterance.onend = () => {
      setState(prev => ({ ...prev, isSpeaking: false, isPaused: false }));
      options?.onEnd?.();
    };

    utterance.onerror = (event) => {
      setState(prev => ({ ...prev, isSpeaking: false, isPaused: false }));
      options?.onError?.(event);
    };

    utterance.onpause = () => {
      setState(prev => ({ ...prev, isPaused: true }));
    };

    utterance.onresume = () => {
      setState(prev => ({ ...prev, isPaused: false }));
    };

    if (options?.onBoundary) {
      utterance.onboundary = options.onBoundary;
    }

    utteranceRef.current = utterance;
    window.speechSynthesis.speak(utterance);
  }, [state.isSupported, state.currentVoice, state.rate, state.pitch, state.volume]);

  const pause = useCallback(() => {
    if (!state.isSupported) return;
    window.speechSynthesis.pause();
  }, [state.isSupported]);

  const resume = useCallback(() => {
    if (!state.isSupported) return;
    window.speechSynthesis.resume();
  }, [state.isSupported]);

  const cancel = useCallback(() => {
    if (!state.isSupported) return;
    window.speechSynthesis.cancel();
    setState(prev => ({ ...prev, isSpeaking: false, isPaused: false }));
  }, [state.isSupported]);

  const setVoice = useCallback((voice: SpeechSynthesisVoice) => {
    setState(prev => ({ ...prev, currentVoice: voice }));
  }, []);

  const setRate = useCallback((rate: number) => {
    setState(prev => ({ ...prev, rate: Math.max(0.1, Math.min(10, rate)) }));
  }, []);

  const setPitch = useCallback((pitch: number) => {
    setState(prev => ({ ...prev, pitch: Math.max(0, Math.min(2, pitch)) }));
  }, []);

  const setVolume = useCallback((volume: number) => {
    setState(prev => ({ ...prev, volume: Math.max(0, Math.min(1, volume)) }));
  }, []);

  return {
    ...state,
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
