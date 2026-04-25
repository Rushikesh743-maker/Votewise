// Web Speech API wrapper for voice input. Returns a stable API surface so
// components don't have to care about browser prefixing or graceful fallback.
import { useCallback, useEffect, useRef, useState } from "react";

// Minimal type shims — TS lib doesn't include the Web Speech API by default.
interface SpeechRecognitionResultLike { transcript: string }
interface SpeechRecognitionAlternativeLike { 0: SpeechRecognitionResultLike; isFinal: boolean }
interface SpeechRecognitionEventLike { results: ArrayLike<SpeechRecognitionAlternativeLike> }
interface SpeechRecognitionLike {
  lang: string;
  continuous: boolean;
  interimResults: boolean;
  onresult: ((e: SpeechRecognitionEventLike) => void) | null;
  onerror: ((e: { error: string }) => void) | null;
  onend: (() => void) | null;
  start: () => void;
  stop: () => void;
}

function getRecognitionCtor(): (new () => SpeechRecognitionLike) | null {
  if (typeof window === "undefined") return null;
  const w = window as unknown as {
    SpeechRecognition?: new () => SpeechRecognitionLike;
    webkitSpeechRecognition?: new () => SpeechRecognitionLike;
  };
  return w.SpeechRecognition ?? w.webkitSpeechRecognition ?? null;
}

export interface UseVoiceInputOptions {
  lang?: string;
  onFinal?: (transcript: string) => void;
}

export function useVoiceInput({ lang = "en-IN", onFinal }: UseVoiceInputOptions = {}) {
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const [transcript, setTranscript] = useState("");
  const [error, setError] = useState<string | null>(null);
  const ref = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => { setSupported(getRecognitionCtor() !== null); }, []);

  const start = useCallback(() => {
    setError(null);
    setTranscript("");
    const Ctor = getRecognitionCtor();
    if (!Ctor) { setError("Voice input is not supported in this browser."); return; }
    const r = new Ctor();
    r.lang = lang;
    r.continuous = false;
    r.interimResults = true;
    r.onresult = (e) => {
      let interim = "";
      let final = "";
      for (let i = 0; i < e.results.length; i++) {
        const res = e.results[i]!;
        if (res.isFinal) final += res[0].transcript;
        else interim += res[0].transcript;
      }
      const text = (final || interim).trim();
      setTranscript(text);
      if (final && onFinal) onFinal(final.trim());
    };
    r.onerror = (e) => { setError(e.error || "Microphone error"); setListening(false); };
    r.onend = () => setListening(false);
    ref.current = r;
    try { r.start(); setListening(true); } catch { setError("Could not start microphone"); }
  }, [lang, onFinal]);

  const stop = useCallback(() => {
    try { ref.current?.stop(); } catch { /* ignore */ }
    setListening(false);
  }, []);

  return { supported, listening, transcript, error, start, stop };
}
