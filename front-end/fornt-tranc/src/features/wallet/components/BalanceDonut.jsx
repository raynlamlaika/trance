import { useState, useEffect } from "react";
import { getWalletBalance } from "../wallet";

const DONUT_COLORS = {
  available: "#3b82f6",
  active: "#22c55e",
  queued: "#eab308",
};
const Segments = [
  { label: "Available", value: 0, color: DONUT_COLORS.available },
  { label: "Active", value: 0, color: DONUT_COLORS.active },
  { label: "Queued", value: 0, color: DONUT_COLORS.queued },
];

const RADIUS = 48;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function segmentOffset(index, segments, total) {
  let before = 0;
  for (let i = 0; i < index; i++) {
    before += segments[i].value;
  }
  return (before / total) * CIRCUMFERENCE;
}

export default function BalanceDonut({ refreshKey }) {
  const [error, setError] = useState(null);
  const [segments, setSegmets] = useState(Segments);


  useEffect(() => {
    async function load() {
      try {
        const data = await getWalletBalance();
        const available = Number(data.balance_minor ?? 0);
        const active = Number(data.contribution_active ?? 0);
        const queued = Number(data.total_withdrawal_queued ?? 0);
        Segments[0].value = available;
        Segments[1].value = active;
        Segments[2].value = queued;
        setSegmets(Segments);
      } catch (err) {
        setError(err.message);
 
      }
    }

    load();
  }, [refreshKey ]);

  let total = 0;
  segments.map((s) => {
    total += s.value;
  });

  if (total <= 0) {
    return (
      <div
        className="flex items-center gap-4"
        role="img"
        aria-label="No funds yet">
        <svg viewBox="0 0 120 120" className="w-36 h-36 -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={RADIUS}
            fill="none"
            stroke="#1f2937"
            strokeWidth="14"
          />
        </svg>
        <p className="text-sm text-gray-400">
          No funds yet. Top up to get started.
        </p>
      </div>
    );
  }

  return (
    <div className="flex flex-col  lg:pr-15" role="img">
      <svg viewBox="0 0 120 120" >
        {/* track */}
        <circle
          cx="60"
          cy="60"
          r={RADIUS}
          fill="none"
          stroke="#1f2937"
          strokeWidth="14"
        />
        {segments.map((s, i) => {
          const length = (s.value / total) * CIRCUMFERENCE;
          return (
            <circle
              key={s.label}
              cx="60"
              cy="60"
              r={RADIUS}
              fill="none"
              stroke={s.color}
              strokeWidth="14"
              strokeLinecap="butt"
              strokeDasharray={`${length} ${CIRCUMFERENCE - length}`}
              strokeDashoffset={-segmentOffset(i, segments, total)}
            />
          );
        })}
      </svg>
      <ul className="flex  gap-2">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2 min-w-0">
            <span
              className="h-3 w-3 rounded-full shrink-"
              style={{ backgroundColor: s.color }}
            />
            <span className="text-xs text-gray-400 truncate">{s.label}</span>
            <span className="text-sm font-semibold text-white shrink-0">
              {s.value.toFixed(2)}
            </span>
          </li>
        ))}
      </ul>
    </div>
  );
}
