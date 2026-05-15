export type Suit = "s" | "h" | "d" | "c";
export type Rank =
  | "2"
  | "3"
  | "4"
  | "5"
  | "6"
  | "7"
  | "8"
  | "9"
  | "T"
  | "J"
  | "Q"
  | "K"
  | "A";

export interface Card {
  rank: Rank;
  suit: Suit;
}

export const SUITS: Suit[] = ["s", "h", "d", "c"];
export const RANKS: Rank[] = [
  "2",
  "3",
  "4",
  "5",
  "6",
  "7",
  "8",
  "9",
  "T",
  "J",
  "Q",
  "K",
  "A",
];

export const RANK_VALUE: Record<Rank, number> = {
  "2": 2,
  "3": 3,
  "4": 4,
  "5": 5,
  "6": 6,
  "7": 7,
  "8": 8,
  "9": 9,
  T: 10,
  J: 11,
  Q: 12,
  K: 13,
  A: 14,
};

export const SUIT_GLYPH: Record<Suit, string> = {
  s: "♠",
  h: "♥",
  d: "♦",
  c: "♣",
};

export const SUIT_COLOR: Record<Suit, string> = {
  s: "#111",
  c: "#111",
  h: "#c0392b",
  d: "#c0392b",
};

export function cardStr(c: Card): string {
  return `${c.rank}${SUIT_GLYPH[c.suit]}`;
}

export function parseCard(s: string): Card {
  const rank = s[0] as Rank;
  const suitChar = s[1].toLowerCase();
  const suitMap: Record<string, Suit> = {
    s: "s",
    h: "h",
    d: "d",
    c: "c",
    "♠": "s",
    "♥": "h",
    "♦": "d",
    "♣": "c",
  };
  return { rank, suit: suitMap[suitChar] };
}

export function makeDeck(): Card[] {
  const deck: Card[] = [];
  for (const s of SUITS) for (const r of RANKS) deck.push({ rank: r, suit: s });
  return deck;
}
