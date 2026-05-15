import {
  advanceStreet,
  applyAction,
  createInitialState,
  dealHoles,
  postBlinds,
  showdown,
} from "../poker/gameState";
import type { GameState } from "../poker/gameState";
import type { Step } from "./scriptedHand";
import { cancelSpeech, speak } from "../lib/speech";

export interface DriverCallbacks {
  setState: (s: GameState) => void;
  setSpeaking: (seatId: number, text: string | null) => void;
  setNarrator: (text: string | null) => void;
  setStepIndex: (i: number) => void;
}

export interface DriverHandle {
  cancel: () => void;
  promise: Promise<void>;
}

const sleep = (ms: number) =>
  new Promise<void>((res) => setTimeout(res, ms));

export function runScript(
  steps: Step[],
  cb: DriverCallbacks,
  opts: { voiceEnabled: boolean } = { voiceEnabled: true }
): DriverHandle {
  let canceled = false;
  let state = createInitialState();
  cb.setState(state);

  const promise = (async () => {
    for (let i = 0; i < steps.length; i++) {
      if (canceled) return;
      cb.setStepIndex(i);
      const step = steps[i];

      switch (step.kind) {
        case "post_blinds": {
          state = postBlinds(state);
          cb.setState(state);
          break;
        }
        case "deal_holes": {
          state = dealHoles(state, step.holes);
          cb.setState(state);
          break;
        }
        case "say": {
          cb.setSpeaking(step.seatId, step.text);
          const voice = state.seats[step.seatId].voice;
          if (opts.voiceEnabled) {
            await speak(step.text, voice);
          } else {
            await sleep(Math.max(900, step.text.length * 45));
          }
          if (canceled) return;
          cb.setSpeaking(step.seatId, null);
          break;
        }
        case "action": {
          state = applyAction(state, step.seatId, step.action);
          cb.setState(state);
          break;
        }
        case "street": {
          state = advanceStreet(state, step.street, step.cards);
          cb.setState(state);
          break;
        }
        case "showdown": {
          state = showdown(state);
          cb.setState(state);
          break;
        }
        case "narrator": {
          cb.setNarrator(step.text);
          if (opts.voiceEnabled) {
            await speak(step.text, "Alex");
          } else {
            await sleep(Math.max(900, step.text.length * 40));
          }
          if (canceled) return;
          cb.setNarrator(null);
          break;
        }
      }

      const pause = step.pauseMs ?? 600;
      await sleep(pause);
    }
  })();

  return {
    cancel: () => {
      canceled = true;
      cancelSpeech();
    },
    promise,
  };
}
