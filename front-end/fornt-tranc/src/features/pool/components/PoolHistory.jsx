import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";

const PAGE_SIZE = 10;

const CONTRIB_STATUS_STYLES = {
  ACTIVE: "bg-green-500/10 text-green-400 border-green-500/20",
  WITHDRAWN: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

const WITHDRAW_STATUS_STYLES = {
  QUEUED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  SETTLED: "bg-green-500/10 text-green-400 border-green-500/20",
  REJECTED: "bg-red-500/10 text-red-400 border-red-500/20",
};

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

function formatAmount(minor) {
  return `${Number(minor).toFixed(2)} MLC`;
}

export default function PoolHistory({
  contributions,
  withdrawals,
  loading,
  error,
  contribPage,
  setContribPage,
  withdrawPage,
  setWithdrawPage,
}) {
  const hasNextContrib = contributions.length === PAGE_SIZE;
  const hasNextWithdraw = withdrawals.length === PAGE_SIZE;

  return (
    <div className="flex flex-col gap-6">
      {/* Contributions section */}
      <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
        <h3 className="text-lg font-semibold text-white">Contributions</h3>

        {loading && (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}

        {!loading && error && <p className="text-sm text-red-400">{error}</p>}

        {!loading && !error && contributions.length === 0 && (
          <p className="text-sm text-gray-400">
            No contributions yet. Contribute above to join the pool.
          </p>
        )}

        {!loading && !error && contributions.length > 0 && (
          <ul className="flex flex-col gap-2">
            {contributions.map((c) => (
              <li
                key={c.id}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border bg-background"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0",
                      CONTRIB_STATUS_STYLES[c.status] ?? "text-gray-400 border-border"
                    )}
                  >
                    {c.status}
                  </span>
                  <span className="text-xs text-gray-500 truncate">
                    {formatDate(c.created_at)}
                  </span>
                </div>
                <span className="text-sm font-semibold text-white shrink-0">
                  {formatAmount(c.amount_minor)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={contribPage === 0 || loading}
            onClick={() => setContribPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-gray-500">Page {contribPage + 1}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasNextContrib || loading}
            onClick={() => setContribPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>

      {/* Withdrawals section */}
      <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
        <h3 className="text-lg font-semibold text-white">Withdrawals</h3>

        {loading && (
          <div className="flex flex-col gap-2">
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
            <Skeleton className="h-12 w-full" />
          </div>
        )}

        {!loading && error && <p className="text-sm text-red-400">{error}</p>}

        {!loading && !error && withdrawals.length === 0 && (
          <p className="text-sm text-gray-400">
            No withdrawals yet. New requests appear here as QUEUED, then SETTLED.
          </p>
        )}

        {!loading && !error && withdrawals.length > 0 && (
          <ul className="flex flex-col gap-2">
            {withdrawals.map((w) => (
              <li
                key={w.id}
                className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border bg-background"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={cn(
                      "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0",
                      WITHDRAW_STATUS_STYLES[w.status] ?? "text-gray-400 border-border"
                    )}
                  >
                    {w.status}
                  </span>
                  <span className="text-xs text-gray-500 truncate">
                    {formatDate(w.created_at)}
                  </span>
                </div>
                <span className="text-sm font-semibold text-white shrink-0">
                  {formatAmount(w.amount_minor)}
                </span>
              </li>
            ))}
          </ul>
        )}

        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="sm"
            disabled={withdrawPage === 0 || loading}
            onClick={() => setWithdrawPage((p) => p - 1)}
          >
            Previous
          </Button>
          <span className="text-xs text-gray-500">Page {withdrawPage + 1}</span>
          <Button
            variant="outline"
            size="sm"
            disabled={!hasNextWithdraw || loading}
            onClick={() => setWithdrawPage((p) => p + 1)}
          >
            Next
          </Button>
        </div>
      </div>
    </div>
  );
}
