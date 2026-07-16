import { useState, useRef, useCallback } from "react";

interface SpeechRecognitionResultList {
  readonly length: number;
  item(index: number): SpeechRecognitionResult;
  [index: number]: SpeechRecognitionResult;
}

interface SpeechRecognitionResult {
  readonly length: number;
  item(index: number): SpeechRecognitionAlternative;
  [index: number]: SpeechRecognitionAlternative;
  readonly isFinal: boolean;
}

interface SpeechRecognitionAlternative {
  readonly transcript: string;
  readonly confidence: number;
}

interface SpeechRecognitionEvent extends Event {
  readonly results: SpeechRecognitionResultList;
  readonly resultIndex: number;
}

interface SpeechRecognitionErrorEvent extends Event {
  readonly error: string;
}

interface SpeechRecognitionInstance extends EventTarget {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start(): void;
  stop(): void;
  onresult: ((event: SpeechRecognitionEvent) => void) | null;
  onerror: ((event: SpeechRecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
}

declare global {
  interface Window {
    SpeechRecognition: new () => SpeechRecognitionInstance;
    webkitSpeechRecognition: new () => SpeechRecognitionInstance;
  }
}

export function useVoiceInput(
  onTranscript: (text: string) => void
) {
  const [isListening, setIsListening] = useState(false);
  const [voiceError, setVoiceError] = useState<string | null>(null);
  const [interimText, setInterimText] = useState("");

  const activeRef = useRef(false);
  const recognitionRef = useRef<SpeechRecognitionInstance | null>(null);
  const onTranscriptRef = useRef(onTranscript);
  onTranscriptRef.current = onTranscript;

  const [isSupported] = useState(
    () =>
      typeof window !== "undefined" &&
      ("SpeechRecognition" in window ||
        "webkitSpeechRecognition" in window)
  );

  const buildSessionRef = useRef<() => void>(() => {});

  function buildSession() {
    if (!isSupported || !activeRef.current) return;

    try { recognitionRef.current?.stop(); } catch { /* ignore */ }

    const Ctor =
      window.SpeechRecognition ?? window.webkitSpeechRecognition;

    const rec = new Ctor();
    rec.continuous = true;
    rec.interimResults = true;
    rec.lang = "en-US";

    rec.onresult = (event: SpeechRecognitionEvent) => {
      setVoiceError(null);
      let finalText = "";
      let interim = "";

      for (let i = event.resultIndex; i < event.results.length; i++) {
        const t = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalText += t;
        } else {
          interim += t;
        }
      }

      // Show live interim text as the user speaks
      setInterimText(interim);

      // Commit final text to the textarea
      if (finalText.trim()) {
        setInterimText("");
        onTranscriptRef.current(finalText.trim());
      }
    };

    rec.onerror = (event: SpeechRecognitionErrorEvent) => {
      switch (event.error) {
        case "not-allowed":
          setVoiceError("Microphone access was denied. Please allow microphone permissions and try again.");
          activeRef.current = false;
          setIsListening(false);
          break;
        case "audio-capture":
          setVoiceError("No microphone found. Please connect a microphone and try again.");
          activeRef.current = false;
          setIsListening(false);
          break;
        case "service-not-allowed":
          setVoiceError("Speech recognition service is not available. Try using Chrome or Edge.");
          activeRef.current = false;
          setIsListening(false);
          break;
        // "network", "no-speech", "aborted" are transient — let onend restart automatically
        default:
          break;
      }
    };

    rec.onend = () => {
      if (activeRef.current) {
        buildSessionRef.current();
      }
    };

    recognitionRef.current = rec;
    rec.start();
  }

  buildSessionRef.current = buildSession;

  const toggle = useCallback(() => {
    const next = !activeRef.current;
    activeRef.current = next;
    setVoiceError(null);
    setIsListening(next);

    if (next) {
      buildSessionRef.current();
    } else {
      setInterimText("");
      try { recognitionRef.current?.stop(); } catch { /* ignore */ }
      recognitionRef.current = null;
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return { isListening, isSupported, voiceError, interimText, toggle };
}
