import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldAlert } from "lucide-react";
import { renderHistoryRow } from "../adminpool.jsx";
import { getQueuedWithdrawals, getQueuedWithdrawalsCount } from "../pool";

const PAGE_SIZE = 10;

export default function QueuedWithdrawalsList({
  onReject,
  refreshToken,
}) {
  const [page, setPage] = useState(0);
  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [totalQueuedCount, setTotalQueuedCount] = useState(0);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      // const data = await getQueuedWithdrawals(
      //   page * PAGE_SIZE,
      //   PAGE_SIZE,
      //   "DESC"
      // );
      const [data, queuedCount] = await Promise.all([
        getQueuedWithdrawals(page * PAGE_SIZE, PAGE_SIZE, "DESC"),
        getQueuedWithdrawalsCount()
      ]);
      setItems(data || []);
      setTotalQueuedCount(queuedCount || 0);
    } catch (err) {
      setError(err.message);
      console.error("Failed to load queued withdrawals", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, refreshToken]);

  // const totalPages = Math.ceil(items.length / PAGE_SIZE) || 1;
  // const paginated = items.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white flex items-center gap-2">
          <ShieldAlert size={18} className="text-yellow-400" />
          Queued Withdrawals
        </h3>
        <span className="text-xs font-medium text-yellow-400 bg-yellow-500/10 px-2 py-1 rounded">
          {totalQueuedCount} queued
        </span>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}

      {!isLoading && error && <p className="text-sm text-red-400">{error}</p>}

      {!isLoading && !error && items.length === 0 && (
        <p className="text-sm text-gray-400">
          No queued withdrawals pending review.
        </p>
      )}

      {!isLoading && !error && items.length > 0 && (
        <>
          <ul className="flex flex-col gap-1">
            {items.map((w) => (
              renderHistoryRow({
                t: {
                  id: w.id,
                  type: "WITHDRAWAL",
                  created_at: w.created_at,
                  username: w.username,
                  amount_minor: w.amount_minor,
                },
                onReject,
              })
            ))}
          </ul>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0 || isLoading}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-xs text-gray-500">
              Page {page + 1}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={PAGE_SIZE !== items.length || isLoading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
