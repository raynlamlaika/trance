import { cn } from "@/lib/utils";

export function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

export function formatAmount(minor) {
  return `${Number(minor ?? 0).toFixed(2)} MLC`;
}

export const STATUS_STYLES = {
  QUEUED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  SETTLED: "bg-green-500/10 text-green-400 border-green-500/20",
  REJECTED: "bg-red-500/10 text-red-400 border-red-500/20",
};

export const TYPE_STYLES = {
  CONTRIBUTION: "bg-green-500/10 text-green-400 border-green-500/20",
  REPAYMENT: "bg-red-500/10 text-red-400 border-red-500/20",
  DISBURSEMENT: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  WITHDRAWAL: "bg-blue-500/10 text-blue-400 border-blue-500/20",
};

export function renderRow(w, onReject) {
  return (
    <li
      key={w.id}
      className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border bg-background">
      <div className="flex items-center gap-3 min-w-0">
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0",
            STATUS_STYLES[w.status] ?? "text-gray-400 border-border",
          )}>
          {w.status}
        </span>
        <div className="flex flex-col min-w-0">
          <span className="text-xs text-gray-500 truncate">User {w.user_id}</span>
          {w.username && (
            <span className="text-xs text-gray-400 truncate">{w.username}</span>
          )}
          <span className="text-xs text-gray-500 truncate">
            {formatDate(w.created_at)}
          </span>
        </div>
      </div>
      <div className="flex items-center gap-2 shrink-0">
        <span className="text-sm font-semibold text-white shrink-0">
          {formatAmount(w.amount_minor)}
        </span>
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onReject(w.id);
          }}
          className="text-red-400 hover:text-red-300"
          aria-label="Reject withdrawal"
        >
          ✕
        </button>
      </div>
    </li>
  );
}

export function renderHistoryRow(t) {
  return (
    <li
      key={t.id}
      className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border bg-background">
      <div className="flex items-center gap-3 justify-between w-1/2">
        <span
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0",
            TYPE_STYLES[t.type] ?? "text-gray-400 border-border",
          )}>
          {t.type}
        </span>
        {/* <div className="flex items-center w-full justify-around "> */}
          <div className="text-sm text-gray-300 truncate">
            {formatDate(t.created_at)}
          </div>
          {t.username && (
            <div className="text-sm text-white truncate">{t.username}</div>
          )}
        </div>
      {/* </div> */}
      <span className="text-sm font-semibold text-white shrink-0">
        {formatAmount(t.amount_minor)}
      </span>
    </li>
  );
}
