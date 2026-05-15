import type { SeatState } from "../poker/gameState";
import { CardView } from "./CardView";

interface Props {
  seat: SeatState;
  isToAct: boolean;
  isDealer: boolean;
  isWinner: boolean;
  showdown: boolean;
  speakingText: string | null;
  position: "top" | "left" | "right" | "bottom";
}

export function Seat({
  seat,
  isToAct,
  isDealer,
  isWinner,
  showdown,
  speakingText,
  position,
}: Props) {
  const seatClass = [
    "seat",
    `seat-${position}`,
    isToAct ? "seat-acting" : "",
    seat.folded ? "seat-folded" : "",
    isWinner ? "seat-winner" : "",
  ]
    .filter(Boolean)
    .join(" ");

  return (
    <div className={seatClass}>
      {speakingText && (
        <div className="chat-bubble">
          <div className="chat-bubble-text">{speakingText}</div>
          <div className="chat-bubble-tail" />
        </div>
      )}

      <div className="seat-card-row">
        <CardView card={seat.hole?.[0]} hidden={!showdown && !isWinner} size="sm" />
        <CardView card={seat.hole?.[1]} hidden={!showdown && !isWinner} size="sm" />
      </div>

      <div className="seat-sprite-wrap">
        <div className="seat-sprite">{seat.emoji}</div>
        {isDealer && <div className="dealer-button">D</div>}
      </div>

      <div className="seat-name">{seat.name}</div>
      <div className="seat-model">{seat.modelLabel}</div>

      <div className="seat-chips">
        <span className="chip-stack" />
        {seat.chips}
      </div>

      {seat.bet > 0 && (
        <div className="seat-bet">
          <span className="bet-chip" />
          {seat.bet}
        </div>
      )}

      {seat.folded && <div className="folded-tag">FOLDED</div>}
    </div>
  );
}
