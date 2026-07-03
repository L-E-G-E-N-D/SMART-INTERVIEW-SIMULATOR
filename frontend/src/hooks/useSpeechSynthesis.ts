import { useState, useEffect, useCallback, useRef } from 'react';

export interface SpeakOptions {
  onStart?: () => void;
  onEnd?: () => void;
  onError?: (err: any) => void;
}

export interface UseSpeechSynthesisReturn {
  supported: boolean;
  isSpeaking: boolean;
  speak: (text: string, options?: SpeakOptions) => void;
  cancel: () => void;
  pause: () => void;
  resume: () => void;
}

export const useSpeechSynthesis = (): UseSpeechSynthesisReturn => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const supported = typeof window !== 'undefined' && !!window.speechSynthesis;
  const synthRef = useRef<SpeechSynthesis | null>(null);
  const activeUtteranceRef = useRef<SpeechSynthesisUtterance | null>(null);

  useEffect(() => {
    if (supported) {
      synthRef.current = window.speechSynthesis;
    }
    return () => {
      if (synthRef.current) {
        synthRef.current.cancel();
      }
    };
  }, [supported]);

  const speak = useCallback((text: string, options?: SpeakOptions) => {
    if (!supported || !synthRef.current) return;

    // Cancel any ongoing speaking before starting a new one
    synthRef.current.cancel();

    // Clean text: remove links or clean markdown formatting to make speech sound natural
    let cleanText = text
      .replace(/\[([^\]]+)\]\(([^)]+)\)/g, '$1') // Remove markdown link syntax keep text
      .replace(/[*_`#]/g, '') // Remove simple markdown decorations
      .replace(/INTERVIEW_FINISHED/g, '') // Hide system finishing tokens
      .trim();

    if (!cleanText) return;

    const utterance = new SpeechSynthesisUtterance(cleanText);
    activeUtteranceRef.current = utterance;

    // Voice selection setup: try to get a premium/natural English voice
    const voices = synthRef.current.getVoices();
    let selectedVoice = voices.find(
      (v) =>
        (v.name.includes('Google') || v.name.includes('Natural')) &&
        v.lang.startsWith('en')
    );

    if (!selectedVoice) {
      selectedVoice = voices.find((v) => v.lang.startsWith('en-US')) || voices.find((v) => v.lang.startsWith('en')) || voices[0];
    }

    if (selectedVoice) {
      utterance.voice = selectedVoice;
    }

    utterance.rate = 1.05; // Slightly faster to feel professional
    utterance.pitch = 1.0;

    utterance.onstart = () => {
      setIsSpeaking(true);
      if (options?.onStart) options.onStart();
    };

    utterance.onend = () => {
      setIsSpeaking(false);
      activeUtteranceRef.current = null;
      if (options?.onEnd) options.onEnd();
    };

    utterance.onerror = (err) => {
      console.error('[SpeechSynthesis] utterance error:', err);
      setIsSpeaking(false);
      activeUtteranceRef.current = null;
      if (options?.onError) options.onError(err);
    };

    synthRef.current.speak(utterance);
  }, [supported]);

  const cancel = useCallback(() => {
    if (!supported || !synthRef.current) return;
    synthRef.current.cancel();
    setIsSpeaking(false);
    activeUtteranceRef.current = null;
  }, [supported]);

  const pause = useCallback(() => {
    if (!supported || !synthRef.current) return;
    synthRef.current.pause();
  }, [supported]);

  const resume = useCallback(() => {
    if (!supported || !synthRef.current) return;
    synthRef.current.resume();
  }, [supported]);

  return {
    supported,
    isSpeaking,
    speak,
    cancel,
    pause,
    resume,
  };
};
