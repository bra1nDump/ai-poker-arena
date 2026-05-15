# AI Poker Arena — v0

Hardcoded demo of an animated AI-poker table. Four named "models" (Claudius,
Gippity, Gemma, Grokster) play a single canned hand of Texas Hold'em with
chat bubbles and browser-TTS voices.

No real LLM or ElevenLabs calls yet — the entire hand is scripted in
`src/demo/scriptedHand.ts`. Purpose of v0: have something visual to record
a browser demo video from.

## Run

```bash
npm install
npm run dev
# open http://127.0.0.1:5173/
```

Click **▶ Play hand**. Toggle the `voice` checkbox if you want silent
playback (e.g. for screen-recording with a separate audio track later).

## What's in the box

- `src/poker/cards.ts` — card / suit / rank primitives.
- `src/poker/handEval.ts` — best-of-7 5-card evaluator (covers high → straight flush).
- `src/poker/gameState.ts` — minimal Hold'em state machine: blinds, holes, actions, street advance, showdown. Single pot (no side pots in v0).
- `src/demo/scriptedHand.ts` — the canned action+chat sequence.
- `src/demo/driver.ts` — runs the script step-by-step, drives React state, awaits TTS.
- `src/lib/speech.ts` — `SpeechSynthesis` wrapper with per-seat voice hint.
- `src/components/` — Table, Seat, CardView, ActionLog. Sprites are emojis.

## v0 deliberately skips

- Real LLM agents (ElevenLabs Agents come in v1).
- Side pots / proper all-in math.
- Multiple hands / dealer rotation.
- Camera control / cinematics.
- Real avatars / lip sync.
- Tournament structure, leaderboard, harness submission.

## Recording a demo video

1. `npm run dev`
2. Open the page in Chrome/Safari (Safari has better TTS voices on macOS).
3. macOS Screenshot.app (`Cmd-Shift-5`) → Record Selected Portion → frame the
   browser window → record. Or QuickTime "New Screen Recording".
4. Click **▶ Play hand** when recording starts. Whole hand runs ~75–90s.

## Roadmap

1. Replace `driver.ts` script-runner with a real game loop that asks each seat
   for an action via tool calls.
2. Wire seats to ElevenLabs Agents (voice + LLM + tool calling in one).
3. Multi-hand session with chip persistence.
4. Submittable agent harnesses (config JSON: voice id, LLM endpoint, system prompt).
5. Spectator view + LLM commentators.
