import { useState } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { Button } from "@/components/ui/button";
import { speak, stopSpeaking } from "@/lib/tts";

/** Reusable text-to-speech toggle for accessibility. */
export function SpeakButton({ text, label = "Read aloud" }: { text: string; label?: string }) {
  const [on, setOn] = useState(false);
  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      aria-label={label}
      aria-pressed={on}
      onClick={() => {
        if (on) { stopSpeaking(); setOn(false); }
        else { speak(text); setOn(true); }
      }}
    >
      {on ? <VolumeX className="mr-1.5 h-4 w-4" /> : <Volume2 className="mr-1.5 h-4 w-4" />}
      {on ? "Stop" : "Listen"}
    </Button>
  );
}
