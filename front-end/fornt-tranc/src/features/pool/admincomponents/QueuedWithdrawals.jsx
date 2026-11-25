import { ShieldAlert } from "lucide-react";
import { renderRow } from "../adminpool.jsx";

export default function QueuedWithdrawals({ loading, error, queued, onReject }) {
  if (loading || error) {
    return null;
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <ShieldAlert size={18} className="text-yellow-400" />
          Queued Withdrawals
        </h3>
        <span className="text-xs font-medium text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded">
          {queued.length} queued
        </span>
      </div>

      {!queued || queued.length === 0 ? (
        <p className="text-sm text-gray-400">
          No queued withdrawals pending review.
        </p>
      ) : (
        <ul className="flex flex-col gap-1">
          {queued.map((w) => renderRow(w, onReject))}
        </ul>
      )}
    </div>
  );
}
