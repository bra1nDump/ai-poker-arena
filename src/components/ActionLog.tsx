import { useEffect, useRef } from "react";

interface Props {
  entries: string[];
}

export function ActionLog({ entries }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    ref.current?.scrollTo({ top: ref.current.scrollHeight, behavior: "smooth" });
  }, [entries.length]);

  return (
    <div className="action-log" ref={ref}>
      <div className="action-log-title">HAND LOG</div>
      {entries.map((e, i) => (
        <div key={i} className="action-log-entry">
          {e}
        </div>
      ))}
    </div>
  );
}
