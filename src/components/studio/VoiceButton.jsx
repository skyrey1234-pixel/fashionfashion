import React, { useRef, useState } from "react";
import { Mic, Square } from "lucide-react";

const SpeechRecognition = typeof window !== "undefined" && (window.SpeechRecognition || window.webkitSpeechRecognition);

/** Mic button: streams live text via onText(text), then calls onDone(text) when you stop talking. */
export default function VoiceButton({ onText, onDone, disabled, className = "" }) {
  const [listening, setListening] = useState(false);
  const recRef = useRef(null);
  if (!SpeechRecognition) return null;

  const toggle = () => {
    if (listening) return recRef.current?.stop();
    const rec = new SpeechRecognition();
    rec.lang = navigator.language || "en-US";
    rec.interimResults = true;
    let text = "";
    rec.onresult = (e) => {
      text = Array.from(e.results).map((r) => r[0].transcript).join("");
      onText(text);
    };
    rec.onend = () => {
      setListening(false);
      if (text.trim()) onDone(text.trim());
    };
    rec.onerror = () => setListening(false);
    recRef.current = rec;
    rec.start();
    setListening(true);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      disabled={disabled}
      aria-label={listening ? "Stop listening" : "Speak your design"}
      className={`rounded-full flex items-center justify-center transition-colors disabled:opacity-30 ${
        listening ? "bg-red-700 text-white animate-pulse" : "text-stone-500 hover:text-stone-900"
      } ${className}`}
    >
      {listening ? <Square className="w-3.5 h-3.5" /> : <Mic className="w-4 h-4" />}
    </button>
  );
}