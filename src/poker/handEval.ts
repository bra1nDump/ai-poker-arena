import { RANK_VALUE } from "./cards";
import type { Card } from "./cards";

export type HandCategory =
  | "high"
  | "pair"
  | "two_pair"
  | "trips"
  | "straight"
  | "flush"
  | "full_house"
  | "quads"
  | "straight_flush";

const CATEGORY_RANK: Record<HandCategory, number> = {
  high: 0,
  pair: 1,
  two_pair: 2,
  trips: 3,
  straight: 4,
  flush: 5,
  full_house: 6,
  quads: 7,
  straight_flush: 8,
};

export interface EvalResult {
  category: HandCategory;
  rankName: string;
  score: number[]; // tuple, compared lexicographically
}

function combinations<T>(arr: T[], k: number): T[][] {
  const out: T[][] = [];
  const n = arr.length;
  const rec = (start: number, picked: T[]) => {
    if (picked.length === k) {
      out.push(picked.slice());
      return;
    }
    for (let i = start; i < n; i++) {
      picked.push(arr[i]);
      rec(i + 1, picked);
      picked.pop();
    }
  };
  rec(0, []);
  return out;
}

function eval5(cards: Card[]): EvalResult {
  const values = cards.map((c) => RANK_VALUE[c.rank]).sort((a, b) => b - a);
  const suits = cards.map((c) => c.suit);

  const isFlush = suits.every((s) => s === suits[0]);

  // Count ranks
  const counts = new Map<number, number>();
  for (const v of values) counts.set(v, (counts.get(v) ?? 0) + 1);
  // Sorted by count desc then value desc
  const grouped = Array.from(counts.entries()).sort((a, b) => {
    if (b[1] !== a[1]) return b[1] - a[1];
    return b[0] - a[0];
  });
  const countsOnly = grouped.map(([, c]) => c).join("");

  // Straight detection (including wheel A-2-3-4-5)
  const unique = Array.from(new Set(values)).sort((a, b) => b - a);
  let straightHigh = 0;
  if (unique.length === 5) {
    if (unique[0] - unique[4] === 4) straightHigh = unique[0];
    else if (
      unique[0] === 14 &&
      unique[1] === 5 &&
      unique[2] === 4 &&
      unique[3] === 3 &&
      unique[4] === 2
    )
      straightHigh = 5;
  }

  if (isFlush && straightHigh > 0)
    return {
      category: "straight_flush",
      rankName: "Straight Flush",
      score: [CATEGORY_RANK.straight_flush, straightHigh],
    };
  if (countsOnly === "41")
    return {
      category: "quads",
      rankName: "Four of a Kind",
      score: [CATEGORY_RANK.quads, grouped[0][0], grouped[1][0]],
    };
  if (countsOnly === "32")
    return {
      category: "full_house",
      rankName: "Full House",
      score: [CATEGORY_RANK.full_house, grouped[0][0], grouped[1][0]],
    };
  if (isFlush)
    return {
      category: "flush",
      rankName: "Flush",
      score: [CATEGORY_RANK.flush, ...values],
    };
  if (straightHigh > 0)
    return {
      category: "straight",
      rankName: "Straight",
      score: [CATEGORY_RANK.straight, straightHigh],
    };
  if (countsOnly === "311")
    return {
      category: "trips",
      rankName: "Three of a Kind",
      score: [
        CATEGORY_RANK.trips,
        grouped[0][0],
        grouped[1][0],
        grouped[2][0],
      ],
    };
  if (countsOnly === "221")
    return {
      category: "two_pair",
      rankName: "Two Pair",
      score: [
        CATEGORY_RANK.two_pair,
        grouped[0][0],
        grouped[1][0],
        grouped[2][0],
      ],
    };
  if (countsOnly === "2111")
    return {
      category: "pair",
      rankName: "Pair",
      score: [
        CATEGORY_RANK.pair,
        grouped[0][0],
        grouped[1][0],
        grouped[2][0],
        grouped[3][0],
      ],
    };
  return {
    category: "high",
    rankName: "High Card",
    score: [CATEGORY_RANK.high, ...values],
  };
}

export function bestOf7(cards: Card[]): EvalResult {
  let best: EvalResult | null = null;
  for (const five of combinations(cards, 5)) {
    const e = eval5(five);
    if (!best || compareScore(e.score, best.score) > 0) best = e;
  }
  return best!;
}

export function compareScore(a: number[], b: number[]): number {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    const av = a[i] ?? 0;
    const bv = b[i] ?? 0;
    if (av !== bv) return av - bv;
  }
  return 0;
}
