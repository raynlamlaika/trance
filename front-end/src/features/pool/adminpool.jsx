import { cn } from "@/lib/utils";
import { Link } from "react-router-dom";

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


export function renderHistoryRow({ t, onReject }) {
  return (
    <li
      key={t.id}
      className="gap-3 px-4 py-3 rounded-lg border  border-border bg-background">
      <div className="flex items-center justify-between gap-3 w-full">
        <div
          className={cn(
            "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs w-1/4 font-medium shrink-0",
            TYPE_STYLES[t.type] ?? "text-gray-400 border-border",
          )}>
          {t.type}
        </div>
        <div className="text-sm w-1/4 justify-start text-gray-300 truncate">
          {formatDate(t.created_at)}
        </div>
        {t.username && (
          <Link
            to={`/users/${encodeURIComponent(t.username)}`}
            className="text-sm w-1/4 justify-start text-white truncate hover:underline"
          >
            {t.username}
          </Link>
        )}
        <div className="text-sm font-semibold text-white shrink-0">
          {formatAmount(t.amount_minor)}
        </div>
        {onReject && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onReject(t.id);
            }}
            className="text-red-400 hover:text-red-300"
            aria-label="Reject withdrawal"
          >
            ✕
          </button>
        )}
      </div>
    </li>
  );
}
