import { useEffect, useRef, useState } from "react";
import "./App.css";
import { Table } from "./components/Table";
import { ActionLog } from "./components/ActionLog";
import { createInitialState } from "./poker/gameState";
import type { GameState } from "./poker/gameState";
import { SCRIPTED_HAND } from "./demo/scriptedHand";
import { runScript } from "./demo/driver";
import type { DriverHandle } from "./demo/driver";
import { cancelSpeech, primeVoices } from "./lib/speech";

export default function App() {
  const [state, setState] = useState<GameState>(() => createInitialState());
  const [speakingBySeat, setSpeakingBySeat] = useState<
    Record<number, string | null>
  >({});
  const [narrator, setNarrator] = useState<string | null>(null);
  const [playing, setPlaying] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const handleRef = useRef<DriverHandle | null>(null);

  useEffect(() => {
    primeVoices();
    return () => {
      handleRef.current?.cancel();
      cancelSpeech();
    };
  }, []);

  const start = () => {
    if (playing) return;
    handleRef.current?.cancel();
    setSpeakingBySeat({});
    setNarrator(null);
    setPlaying(true);
    const h = runScript(
      SCRIPTED_HAND,
      {
        setState,
        setSpeaking: (seatId, text) =>
          setSpeakingBySeat((prev) => ({ ...prev, [seatId]: text })),
        setNarrator,
        setStepIndex: () => {},
      },
      { voiceEnabled }
    );
    handleRef.current = h;
    h.promise.then(() => setPlaying(false));
  };

  const stop = () => {
    handleRef.current?.cancel();
    cancelSpeech();
    setPlaying(false);
    setSpeakingBySeat({});
    setNarrator(null);
  };

  const reset = () => {
    stop();
    setState(createInitialState());
  };

  return (
    <div className="app">
      <header className="topbar">
        <div className="brand">
          <span className="brand-mark">♠ ♥ ♦ ♣</span>
          <span className="brand-name">AI Poker Arena</span>
          <span className="brand-tag">v0 · canned demo</span>
        </div>
        <div className="controls">
          <label className="voice-toggle">
            <input
              type="checkbox"
              checked={voiceEnabled}
              onChange={(e) => setVoiceEnabled(e.target.checked)}
            />
            voice
          </label>
          {!playing && (
            <button className="btn btn-primary" onClick={start}>
              ▶ Play hand
            </button>
          )}
          {playing && (
            <button className="btn" onClick={stop}>
              ■ Stop
            </button>
          )}
          <button className="btn" onClick={reset} disabled={playing}>
            ↺ Reset
          </button>
        </div>
      </header>

      <div className="layout">
        <Table
          state={state}
          speakingBySeat={speakingBySeat}
          narrator={narrator}
        />
        <ActionLog entries={state.log} />
      </div>

      <footer className="footer">
        Hardcoded 4-player demo · Browser SpeechSynthesis voices · No real LLM
        calls in v0
      </footer>
    </div>
  );
}
