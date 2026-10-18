import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { getWalletTransactions } from "../wallet";
import FilterSort from "./FilterSort";

const PAGE_SIZE = 10;

const TYPE_STYLES = {
  TOPUP: "bg-green-500/10 text-green-400 border-green-500/20",
  CONTRIBUTION: "bg-primary/10 text-primary border-primary/20",
  WITHDRAWAL: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  DISBURSEMENT: "bg-red-500/10 text-red-400 border-red-500/20",
  REPAYMENT: "bg-green-500/10 text-green-400 border-green-500/20",
};

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

export default function WalletHistory({ refreshKey }) {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);

//   useEffect(() => {
//     let cancelled = false;

//     async function load() {
//       setLoading(true);
//       setError(null);
//       try {
//         const data = await getWalletTransactions(page * PAGE_SIZE, PAGE_SIZE);
//         if (!cancelled) {
//           setTransactions(data);
//         }
//       } catch (err) {
//         if (!cancelled) {
//           setError(err.message);
//         }
//       } finally {
//         if (!cancelled) {
//           setLoading(false);
//         }
//       }
//     }

//     load();

//     return () => {
//       cancelled = true;
//     };
//   }, [refreshKey, page]);


  return (
    <div className="bg-surface border border-border rounded-xl p-8 flex flex-col lg:w-1/2">
        <div className="flex justify-between">
            <h3 className="text-lg font-semibold text-white">Transaction history</h3>
            <FilterSort Transactions={setTransactions} Loading={setLoading} Error={setError} page={page} setPage={setPage} refreshKey={refreshKey} />
        </div>

      {loading && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}

      {!loading && error && <p className="text-sm text-red-400">{error}</p>}

      {!loading && !error && transactions.length === 0 && (
        <p className="text-sm text-gray-400">No transactions yet. Top up to get started.</p>
      )}

      {!loading && !error && transactions.length > 0 && (
        <ul className="flex flex-col gap-2">
          {transactions.map((tx) => (
            <li
              key={tx.id}
              className="flex px-4 py-3 rounded-lg border border-border bg-background"
            >
              {/* <div className="flex items-center justify-between gap-3 min-w-0"> */}
                <span
                  className={cn(
                    "inline-flex items-center w-1/3 rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0",
                    TYPE_STYLES[tx.type] ?? "text-gray-400 border-border"
                  )}
                >
                  {tx.type}
                </span>
                <span className="text-xs text-gray-500 w-1/3 truncate">
                  {formatDate(tx.created_at)}
                </span>
              {/* </div> */}
              <span className="text-sm font-semibold w-1/3  text-white shrink-0">
                {Number(tx.amount_minor).toFixed(2)} MLC
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={page === 0 || loading}
          onClick={() => setPage((p) => p - 1)}
        >
          Previous
        </Button>
        <span className="text-xs text-gray-500">Page {page + 1}</span>
        <Button
          variant="outline"
          size="sm"
          disabled={transactions.length !== PAGE_SIZE|| loading}
          onClick={() => setPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
