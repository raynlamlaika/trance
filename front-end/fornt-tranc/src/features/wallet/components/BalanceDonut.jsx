const DONUT_COLORS = {
  available: "#3b82f6",
  active: "#22c55e",
  queued: "#eab308",
};

const RADIUS = 48;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

function segmentOffset(index, segments, total) {
  let before = 0;
  for (let i = 0; i < index; i++) {
    before += segments[i].value;
  }
  return (before / total) * CIRCUMFERENCE;
}

export default function BalanceDonut({ balance }) {
  const available = Number(balance?.balance_minor ?? 0);
  const active = Number(balance?.contribution_active ?? 0);
  const queued = Number(balance?.total_withdrawal_queued ?? 0);

  const segments = [
    { label: "Available", value: available, color: DONUT_COLORS.available },
    { label: "Active", value: active, color: DONUT_COLORS.active },
    { label: "Queued", value: queued, color: DONUT_COLORS.queued },
  ];

  let total = 0;
  segments.forEach((s) => {
    total += s.value;
  });

  if (total <= 0) {
    return (
      <div
        className="flex flex-col items-center gap-4 sm:flex-row"
        role="img"
        aria-label="No funds yet">
        <svg viewBox="0 0 120 120" className="w-32 h-32 sm:w-36 sm:h-36 -rotate-90">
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
    <div className="flex flex-col items-center gap-2 lg:pr-15" role="img">
      <svg viewBox="0 0 120 120" className="w-32 h-32 sm:w-40 sm:h-40">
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
      <ul className="flex flex-wrap justify-center gap-x-4 gap-y-2">
        {segments.map((s) => (
          <li key={s.label} className="flex items-center gap-2 min-w-0">
            <span
              className="h-3 w-3 rounded-full shrink-0"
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
