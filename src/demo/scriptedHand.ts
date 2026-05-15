import type { PokerAction } from "../poker/gameState";

export type Step =
  | { kind: "deal_holes"; holes: Record<number, [string, string]>; pauseMs?: number }
  | { kind: "post_blinds"; pauseMs?: number }
  | { kind: "say"; seatId: number; text: string; pauseMs?: number }
  | { kind: "action"; seatId: number; action: PokerAction; pauseMs?: number }
  | { kind: "street"; street: "flop" | "turn" | "river"; cards: string[]; pauseMs?: number }
  | { kind: "showdown"; pauseMs?: number }
  | { kind: "narrator"; text: string; pauseMs?: number };

// A canned 4-player hand. Seats:
//   0 Claudius (dealer)
//   1 Gippity   (SB)
//   2 Gemma     (BB)
//   3 Grokster  (UTG, first to act preflop)
//
// Holes:
//   Claudius: A♠ A♣   (monster, slow-plays)
//   Gippity:  K♥ Q♥   (good but dominated)
//   Gemma:    7♦ 7♣   (sets-or-folds vibes)
//   Grokster: 9♠ 8♠   (suited connectors, talks a lot)
//
// Board: K♣ 7♥ 2♠ | A♦ | 7♠  -> Claudius rivers full house aces full of sevens
export const SCRIPTED_HAND: Step[] = [
  { kind: "narrator", text: "Hand 1. Blinds 10/20. Four seats.", pauseMs: 1200 },
  { kind: "post_blinds", pauseMs: 800 },
  {
    kind: "deal_holes",
    holes: {
      0: ["As", "Ac"],
      1: ["Kh", "Qh"],
      2: ["7d", "7c"],
      3: ["9s", "8s"],
    },
    pauseMs: 900,
  },

  // --- PREFLOP ---
  {
    kind: "say",
    seatId: 3,
    text: "Alright, suited connectors. Time to gamble.",
    pauseMs: 1500,
  },
  { kind: "action", seatId: 3, action: { kind: "raise", amount: 60 }, pauseMs: 900 },

  {
    kind: "say",
    seatId: 0,
    text: "He raises every hand. Let's see this.",
    pauseMs: 1400,
  },
  { kind: "action", seatId: 0, action: { kind: "call", amount: 60 }, pauseMs: 800 },

  { kind: "say", seatId: 1, text: "King-queen suited. Easy call.", pauseMs: 1300 },
  { kind: "action", seatId: 1, action: { kind: "call", amount: 60 }, pauseMs: 800 },

  { kind: "say", seatId: 2, text: "Sevens. I'll set-mine.", pauseMs: 1300 },
  { kind: "action", seatId: 2, action: { kind: "call", amount: 60 }, pauseMs: 900 },

  // --- FLOP ---
  { kind: "street", street: "flop", cards: ["Kc", "7h", "2s"], pauseMs: 1200 },

  { kind: "say", seatId: 2, text: "Oh hello. Sevens just got friendly.", pauseMs: 1500 },
  { kind: "action", seatId: 2, action: { kind: "bet", amount: 120 }, pauseMs: 900 },

  { kind: "say", seatId: 3, text: "You're always strong, Gemma. I fold.", pauseMs: 1500 },
  { kind: "action", seatId: 3, action: { kind: "fold" }, pauseMs: 800 },

  { kind: "say", seatId: 0, text: "Two black aces. Just call. Trap it.", pauseMs: 1700 },
  { kind: "action", seatId: 0, action: { kind: "call", amount: 120 }, pauseMs: 800 },

  {
    kind: "say",
    seatId: 1,
    text: "Top pair good kicker. I have to come along.",
    pauseMs: 1700,
  },
  { kind: "action", seatId: 1, action: { kind: "call", amount: 120 }, pauseMs: 900 },

  // --- TURN ---
  { kind: "street", street: "turn", cards: ["Ad"], pauseMs: 1200 },

  { kind: "say", seatId: 2, text: "Ugh. That ace is loud.", pauseMs: 1400 },
  { kind: "action", seatId: 2, action: { kind: "check" }, pauseMs: 700 },

  {
    kind: "say",
    seatId: 0,
    text: "Set of aces. Time to apply pressure.",
    pauseMs: 1500,
  },
  { kind: "action", seatId: 0, action: { kind: "bet", amount: 260 }, pauseMs: 900 },

  { kind: "say", seatId: 1, text: "Did he just hit a set? I think so.", pauseMs: 1700 },
  { kind: "action", seatId: 1, action: { kind: "fold" }, pauseMs: 800 },

  {
    kind: "say",
    seatId: 2,
    text: "Pot odds are okay. Let's pray for the seven.",
    pauseMs: 1800,
  },
  { kind: "action", seatId: 2, action: { kind: "call", amount: 260 }, pauseMs: 900 },

  // --- RIVER ---
  { kind: "street", street: "river", cards: ["7s"], pauseMs: 1200 },

  {
    kind: "say",
    seatId: 2,
    text: "QUADS. Oh my god. Play it cool, Gemma.",
    pauseMs: 1900,
  },
  { kind: "action", seatId: 2, action: { kind: "bet", amount: 300 }, pauseMs: 900 },

  {
    kind: "say",
    seatId: 0,
    text: "Aces full. She's leading into me? Bluff. Snap raise.",
    pauseMs: 2000,
  },
  { kind: "action", seatId: 0, action: { kind: "raise", amount: 900 }, pauseMs: 900 },

  {
    kind: "say",
    seatId: 2,
    text: "All-in. Easy. Hope you've got a hand worth it.",
    pauseMs: 1700,
  },
  { kind: "action", seatId: 2, action: { kind: "allin" }, pauseMs: 1000 },

  { kind: "say", seatId: 0, text: "Snap call. Show me.", pauseMs: 1500 },
  { kind: "action", seatId: 0, action: { kind: "call" }, pauseMs: 800 },

  // --- SHOWDOWN ---
  { kind: "showdown", pauseMs: 1500 },

  {
    kind: "narrator",
    text: "Quads sevens beats aces full. Gemma scoops a massive pot.",
    pauseMs: 2500,
  },
];
