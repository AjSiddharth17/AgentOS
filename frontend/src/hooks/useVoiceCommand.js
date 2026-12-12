import { useCallback, useEffect, useRef, useState } from "react";

export function useVoiceCommand({ onFinalStop } = {}) {
  const SpeechRecognition =
    typeof window !== "undefined"
      ? window.SpeechRecognition || window.webkitSpeechRecognition
      : null;

  const isSupported = Boolean(SpeechRecognition);
  const [isListening, setIsListening] = useState(false);
  const [interimTranscript, setInterimTranscript] = useState("");
  const [finalTranscript, setFinalTranscript] = useState("");
  const [error, setError] = useState(null);

  const recognitionRef = useRef(null);
  const accumulatedRef = useRef("");
  const interimRef = useRef("");
  const manualStopRef = useRef(false);
  const onFinalStopRef = useRef(onFinalStop);

  useEffect(() => {
    onFinalStopRef.current = onFinalStop;
  }, [onFinalStop]);

  const stop = useCallback(() => {
    manualStopRef.current = true;
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {
        // Ignore if already stopped
      }
    }
  }, []);

  const start = useCallback(() => {
    if (!SpeechRecognition) {
      setError("SpeechRecognition API is not supported in this browser.");
      return;
    }

    setError(null);
    accumulatedRef.current = "";
    interimRef.current = "";
    setFinalTranscript("");
    setInterimTranscript("");
    manualStopRef.current = false;

    const recognition = new SpeechRecognition();
    recognition.lang = "en-US";
    recognition.continuous = true;
    recognition.interimResults = true;

    recognition.onstart = () => {
      setIsListening(true);
    };

    recognition.onresult = (event) => {
      let interim = "";
      let committed = accumulatedRef.current;

      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        const piece = result[0]?.transcript || "";
        if (result.isFinal) {
          committed = `${committed} ${piece}`.trim();
        } else {
          interim = `${interim} ${piece}`.trim();
        }
      }

      accumulatedRef.current = committed;
      interimRef.current = interim;
      setFinalTranscript(committed);
      setInterimTranscript(interim);
    };

    recognition.onerror = (event) => {
      if (event.error === "no-speech" && !manualStopRef.current) {
        return;
      }
      if (event.error !== "aborted") {
        setError(`Voice error: ${event.error}`);
      }
      setIsListening(false);
    };

    recognition.onend = () => {
      setIsListening(false);
      const combined = `${accumulatedRef.current} ${interimRef.current}`.trim();
      setInterimTranscript("");
      if (combined) {
        setFinalTranscript(combined);
        onFinalStopRef.current?.(combined);
      }
      recognitionRef.current = null;
    };

    recognitionRef.current = recognition;
    try {
      recognition.start();
    } catch (err) {
      setError(err.message || "Could not start microphone.");
      setIsListening(false);
    }
  }, [SpeechRecognition]);

  const toggle = useCallback(() => {
    if (isListening) {
      stop();
    } else {
      start();
    }
  }, [isListening, start, stop]);

  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch {
          // Ignore cleanup errors
        }
      }
    };
  }, []);

  return {
    isSupported,
    isListening,
    interimTranscript,
    finalTranscript,
    error,
    start,
    stop,
    toggle,
  };
}
