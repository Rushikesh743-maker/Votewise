import { Mic, MicOff } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useVoiceInput } from "@/hooks/useVoiceInput";

interface MicButtonProps {
  /** Called once a final transcript is recognised. */
  onTranscript: (text: string) => void;
  lang?: string;
  className?: string;
}

/** Reusable microphone toggle that streams Web Speech API results. */
export function MicButton({ onTranscript, lang = "en-IN", className }: MicButtonProps) {
  const { supported, listening, start, stop, error } = useVoiceInput({ lang, onFinal: onTranscript });
  if (!supported) return null;
  return (
    <Button
      type="button"
      variant={listening ? "default" : "outline"}
      size="icon"
      aria-label={listening ? "Stop listening" : "Start voice input"}
      aria-pressed={listening}
      title={error ?? (listening ? "Listening…" : "Voice input")}
      className={className}
      onClick={() => (listening ? stop() : start())}
    >
      {listening ? <MicOff className="h-4 w-4" /> : <Mic className="h-4 w-4" />}
    </Button>
  );
}
