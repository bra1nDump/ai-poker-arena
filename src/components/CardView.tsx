import { SUIT_COLOR, SUIT_GLYPH } from "../poker/cards";
import type { Card } from "../poker/cards";

interface Props {
  card?: Card;
  hidden?: boolean;
  size?: "sm" | "md" | "lg";
}

export function CardView({ card, hidden, size = "md" }: Props) {
  const dims =
    size === "sm"
      ? { w: 36, h: 52, fs: 16 }
      : size === "lg"
        ? { w: 64, h: 92, fs: 28 }
        : { w: 48, h: 70, fs: 22 };

  if (hidden || !card) {
    return (
      <div
        className="card card-back"
        style={{ width: dims.w, height: dims.h }}
      />
    );
  }

  return (
    <div
      className="card card-face"
      style={{
        width: dims.w,
        height: dims.h,
        color: SUIT_COLOR[card.suit],
        fontSize: dims.fs,
      }}
    >
      <span className="card-rank">{card.rank}</span>
      <span className="card-suit">{SUIT_GLYPH[card.suit]}</span>
    </div>
  );
}
