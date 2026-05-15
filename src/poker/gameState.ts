import { parseCard } from "./cards";
import type { Card } from "./cards";
import { bestOf7, compareScore } from "./handEval";
import type { EvalResult } from "./handEval";

export type Street = "preflop" | "flop" | "turn" | "river" | "showdown" | "done";

export type ActionKind = "fold" | "check" | "call" | "bet" | "raise" | "allin";

export interface PokerAction {
  kind: ActionKind;
  amount?: number; // total bet to match this street, not the delta
}

export interface SeatState {
  id: number;
  name: string;
  emoji: string;
  modelLabel: string;
  voice: string; // SpeechSynthesis voice hint
  chips: number;
  bet: number; // chips put in *this* street
  totalIn: number; // total chips put into pot this hand
  hole?: [Card, Card];
  folded: boolean;
  allIn: boolean;
}

export interface GameState {
  seats: SeatState[];
  community: Card[];
  pot: number;
  street: Street;
  toAct: number | null;
  currentBet: number; // largest bet on this street
  smallBlind: number;
  bigBlind: number;
  dealerSeat: number;
  log: string[];
  winners: { seatId: number; share: number; hand?: EvalResult }[];
}

export function createInitialState(): GameState {
  const seats: SeatState[] = [
    {
      id: 0,
      name: "Claudius",
      emoji: "🟧",
      modelLabel: "Claude Opus 4.7",
      voice: "Daniel",
      chips: 1000,
      bet: 0,
      totalIn: 0,
      folded: false,
      allIn: false,
    },
    {
      id: 1,
      name: "Gippity",
      emoji: "🟩",
      modelLabel: "GPT-5.2",
      voice: "Samantha",
      chips: 1000,
      bet: 0,
      totalIn: 0,
      folded: false,
      allIn: false,
    },
    {
      id: 2,
      name: "Gemma",
      emoji: "🟦",
      modelLabel: "Gemini 3",
      voice: "Karen",
      chips: 1000,
      bet: 0,
      totalIn: 0,
      folded: false,
      allIn: false,
    },
    {
      id: 3,
      name: "Grokster",
      emoji: "🟪",
      modelLabel: "Grok 4",
      voice: "Fred",
      chips: 1000,
      bet: 0,
      totalIn: 0,
      folded: false,
      allIn: false,
    },
  ];

  return {
    seats,
    community: [],
    pot: 0,
    street: "preflop",
    toAct: null,
    currentBet: 0,
    smallBlind: 10,
    bigBlind: 20,
    dealerSeat: 0,
    log: [],
    winners: [],
  };
}

export function postBlinds(state: GameState): GameState {
  const s = clone(state);
  const sbSeat = s.seats[(s.dealerSeat + 1) % s.seats.length];
  const bbSeat = s.seats[(s.dealerSeat + 2) % s.seats.length];
  sbSeat.chips -= s.smallBlind;
  sbSeat.bet = s.smallBlind;
  sbSeat.totalIn = s.smallBlind;
  bbSeat.chips -= s.bigBlind;
  bbSeat.bet = s.bigBlind;
  bbSeat.totalIn = s.bigBlind;
  s.pot = s.smallBlind + s.bigBlind;
  s.currentBet = s.bigBlind;
  s.toAct = (s.dealerSeat + 3) % s.seats.length;
  s.log.push(`${sbSeat.name} posts SB ${s.smallBlind}`);
  s.log.push(`${bbSeat.name} posts BB ${s.bigBlind}`);
  return s;
}

export function dealHoles(
  state: GameState,
  holes: Record<number, [string, string]>
): GameState {
  const s = clone(state);
  for (const seat of s.seats) {
    const h = holes[seat.id];
    if (!h) continue;
    seat.hole = [parseCard(h[0]), parseCard(h[1])];
  }
  s.log.push("Hole cards dealt");
  return s;
}

export function applyAction(
  state: GameState,
  seatId: number,
  action: PokerAction
): GameState {
  const s = clone(state);
  const seat = s.seats[seatId];

  switch (action.kind) {
    case "fold": {
      seat.folded = true;
      s.log.push(`${seat.name} folds`);
      break;
    }
    case "check": {
      s.log.push(`${seat.name} checks`);
      break;
    }
    case "call": {
      const toCall = s.currentBet - seat.bet;
      const paid = Math.min(toCall, seat.chips);
      seat.chips -= paid;
      seat.bet += paid;
      seat.totalIn += paid;
      s.pot += paid;
      if (seat.chips === 0) seat.allIn = true;
      s.log.push(`${seat.name} calls ${paid}`);
      break;
    }
    case "bet":
    case "raise": {
      const target = action.amount!;
      const delta = target - seat.bet;
      seat.chips -= delta;
      seat.bet = target;
      seat.totalIn += delta;
      s.pot += delta;
      s.currentBet = target;
      if (seat.chips === 0) seat.allIn = true;
      s.log.push(
        `${seat.name} ${action.kind === "bet" ? "bets" : "raises to"} ${target}`
      );
      break;
    }
    case "allin": {
      const delta = seat.chips;
      seat.bet += delta;
      seat.totalIn += delta;
      seat.chips = 0;
      seat.allIn = true;
      s.pot += delta;
      if (seat.bet > s.currentBet) s.currentBet = seat.bet;
      s.log.push(`${seat.name} goes all-in for ${seat.bet}`);
      break;
    }
  }
  return s;
}

export function advanceStreet(
  state: GameState,
  nextStreet: Street,
  newCards: string[]
): GameState {
  const s = clone(state);
  for (const seat of s.seats) seat.bet = 0;
  s.currentBet = 0;
  s.street = nextStreet;
  for (const c of newCards) s.community.push(parseCard(c));
  if (nextStreet === "flop") s.log.push(`*** FLOP *** ${newCards.join(" ")}`);
  else if (nextStreet === "turn")
    s.log.push(`*** TURN *** ${newCards.join(" ")}`);
  else if (nextStreet === "river")
    s.log.push(`*** RIVER *** ${newCards.join(" ")}`);
  s.toAct = (s.dealerSeat + 1) % s.seats.length;
  return s;
}

export function showdown(state: GameState): GameState {
  const s = clone(state);
  s.street = "showdown";
  const alive = s.seats.filter((p) => !p.folded);
  if (alive.length === 1) {
    alive[0].chips += s.pot;
    s.winners = [{ seatId: alive[0].id, share: s.pot }];
    s.log.push(`${alive[0].name} wins ${s.pot} (uncontested)`);
    s.pot = 0;
    s.street = "done";
    return s;
  }
  let best: EvalResult | null = null;
  let bestSeats: SeatState[] = [];
  for (const seat of alive) {
    if (!seat.hole) continue;
    const all = [...seat.hole, ...s.community];
    const e = bestOf7(all);
    if (!best || compareScore(e.score, best.score) > 0) {
      best = e;
      bestSeats = [seat];
    } else if (compareScore(e.score, best.score) === 0) {
      bestSeats.push(seat);
    }
  }
  const share = Math.floor(s.pot / bestSeats.length);
  for (const w of bestSeats) {
    w.chips += share;
    s.winners.push({
      seatId: w.id,
      share,
      hand: best!,
    });
    s.log.push(`${w.name} wins ${share} with ${best!.rankName}`);
  }
  s.pot = 0;
  s.street = "done";
  return s;
}

function clone<T>(x: T): T {
  return JSON.parse(JSON.stringify(x));
}
