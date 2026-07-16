import { useState, useCallback } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { runAgent } from "./services/agent";
import { useVoiceInput } from "./hooks/useVoiceInput";

function App() {
  const [input, setInput] =
    useState("");

  const [output, setOutput] =
    useState("");

  const [error, setError] =
    useState("");

  const [isLoading, setIsLoading] =
    useState(false);

  const handleVoiceTranscript = useCallback(
    (transcript: string) => {
      setInput((prev) =>
        prev ? `${prev} ${transcript}` : transcript
      );
    },
    []
  );

  const { isListening, isSupported, voiceError, interimText, toggle: toggleVoice } =
    useVoiceInput(handleVoiceTranscript);

  const handleSubmit =
    async () => {
      if (!input.trim()) {
        setError(
          "Please enter a prompt first."
        );
        return;
      }

      setIsLoading(true);
      setError("");

      try {
        const result =
          await runAgent(input);
        setOutput(result);
      } catch (err) {
        const message =
          err instanceof Error
            ? err.message
            : "Request failed";
        setError(message);
      } finally {
        setIsLoading(false);
      }
    };

  return (
    <div className="app-shell">
      <div className="app-card">
        <h1>
          Nexa AI
        </h1>

        <section className="response-section">
          <div className="response-header">
            <span className="model-dot" />
            <p>Gemini-style response</p>
          </div>

          <div className="output-panel">
            {output ? (
              <Markdown
                remarkPlugins={[
                  remarkGfm,
                ]}
              >
                {output}
              </Markdown>
            ) : (
              <p className="placeholder-text">
                AI response will
                appear here.
              </p>
            )}
          </div>
        </section>

        <p className="subtitle">
          Paste code, ask for a
          review, and get
          practical guidance.
        </p>

        <textarea
          className="prompt-input"
          rows={2}
          value={input}
          onChange={(e) =>
            setInput(
              e.target.value
            )
          }
          placeholder="Example: Review this React component for performance and reliability issues."
        />

        <div className="button-row">
          <button
            className="ask-button"
            onClick={handleSubmit}
            disabled={isLoading}
          >
            {isLoading
              ? "Thinking..."
              : "Ask AI"}
          </button>

          {isSupported && (
            <button
              className={`mic-button${isListening ? " listening" : ""}`}
              onClick={toggleVoice}
              title={isListening ? "Stop recording" : "Speak your prompt"}
              aria-label={isListening ? "Stop recording" : "Start voice input"}
              disabled={isLoading}
            >
              {isListening ? (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <rect x="6" y="6" width="12" height="12" rx="2" />
                </svg>
              ) : (
                <svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                  <path d="M12 1a4 4 0 0 1 4 4v6a4 4 0 0 1-8 0V5a4 4 0 0 1 4-4zm6.364 9.05a.75.75 0 0 1 .743.648l.007.102A7.002 7.002 0 0 1 12.75 17.93V21h2.5a.75.75 0 0 1 0 1.5h-6.5a.75.75 0 0 1 0-1.5h2.5v-3.07A7.002 7.002 0 0 1 4.886 10.8a.75.75 0 0 1 1.493.1A5.5 5.5 0 0 0 17.5 11a.75.75 0 0 1 .864-.95z"/>
                </svg>
              )}
              <span>{isListening ? "Stop" : "Speak"}</span>
            </button>
          )}
        </div>

        {interimText && (
          <p className="interim-text">
            🎤 {interimText}
          </p>
        )}

        {voiceError ? (
          <p className="error-text">
            🎤 {voiceError}
          </p>
        ) : null}

        {error ? (
          <p className="error-text">
            {error}
          </p>
        ) : null}

        
      </div>
    </div>
  );
}

export default App;