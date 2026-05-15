import type { GameState } from "../poker/gameState";
import { CardView } from "./CardView";
import { Seat } from "./Seat";

interface Props {
  state: GameState;
  speakingBySeat: Record<number, string | null>;
  narrator: string | null;
}

const POSITIONS: ("bottom" | "left" | "top" | "right")[] = [
  "bottom",
  "left",
  "top",
  "right",
];

export function Table({ state, speakingBySeat, narrator }: Props) {
  const winnerIds = new Set(state.winners.map((w) => w.seatId));
  const showdown = state.street === "showdown" || state.street === "done";

  return (
    <div className="table-stage">
      <div className="table-felt">
        <div className="table-center">
          <div className="pot-label">POT</div>
          <div className="pot-value">{state.pot}</div>

          <div className="board-row">
            {Array.from({ length: 5 }).map((_, i) => (
              <CardView key={i} card={state.community[i]} size="lg" />
            ))}
          </div>

          {narrator && <div className="narrator">{narrator}</div>}
        </div>

        {state.seats.map((seat, idx) => (
          <Seat
            key={seat.id}
            seat={seat}
            isToAct={state.toAct === seat.id && !showdown}
            isDealer={state.dealerSeat === seat.id}
            isWinner={winnerIds.has(seat.id)}
            showdown={showdown}
            speakingText={speakingBySeat[seat.id] ?? null}
            position={POSITIONS[idx]}
          />
        ))}
      </div>
    </div>
  );
}
