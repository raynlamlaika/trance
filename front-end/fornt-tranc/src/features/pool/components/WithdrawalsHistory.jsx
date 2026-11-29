import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
} from "@/components/ui/select";
import WithdrawForm from "@/features/pool/components/WithdrawForm";
import { getWithdrawals } from "../pool";

const PAGE_SIZE = 10;

const WITHDRAW_STATUS_STYLES = {
  QUEUED: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  SETTLED: "bg-green-500/10 text-green-400 border-green-500/20",
  REJECTED: "bg-red-500/10 text-red-400 border-red-500/20",
};

const WITHDRAW_TYPE_OPTIONS = ["ALL", "QUEUED", "SETTLED", "REJECTED"];

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

function formatAmount(minor) {
  return `${Number(minor).toFixed(2)} MLC`;
}

function FilterSortRow({ typeFilter, sortDir, onTypeChange, onSortDir }) {
  return (
    <div className="flex flex-wrap items-center gap-3 sm:gap-4 border-b border-border pb-2 mb-4">
      <Select value={typeFilter} onValueChange={onTypeChange}>
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup className="bg-background">
            {WITHDRAW_TYPE_OPTIONS.map((item) => (
              <SelectItem
                key={item}
                value={item}
                className="hover:bg-slate-600">
                {item}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select value={sortDir} onValueChange={onSortDir}>
        <SelectTrigger className="w-[120px]">
          <SelectValue placeholder={sortDir === "DESC" ? "Newest" : "Oldest"} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup className="bg-background">
            <SelectItem value="DESC">Newest first</SelectItem>
            <SelectItem value="ASC">Oldest first</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export default function WithdrawalsHistory({
  isFrozen = false,
  onWithdrawalSuccess,
}) {
  const [withdrawals, setWithdrawals] = useState([]);
  const [withdrawPage, setWithdrawPage] = useState(0);
  const [withdrawTypeFilter, setWithdrawTypeFilter] = useState("ALL");
  const [withdrawSortDir, setWithdrawSortDir] = useState("DESC");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showWithdrawDialog, setShowWithdrawDialog] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getWithdrawals(
          withdrawPage * PAGE_SIZE,
          PAGE_SIZE,
          withdrawTypeFilter,
          withdrawSortDir,
        );
        if (!cancelled) setWithdrawals(data);
      } catch (err) {
        setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [withdrawPage, withdrawTypeFilter, withdrawSortDir]);

  const handleWithdrawSuccess = (data) => {
    setShowWithdrawDialog(false);
    onWithdrawalSuccess?.(data);
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getWithdrawals(
          withdrawPage * PAGE_SIZE,
          PAGE_SIZE,
          withdrawTypeFilter,
          withdrawSortDir,
        );
        setWithdrawals(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  };

  const hasNextWithdraw = withdrawals.length === PAGE_SIZE;

  return (
    <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4 xl:w-1/2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">Withdrawals</h3>
        <Button
          size="lg"
          variant="default"
          disabled={isFrozen || loading}
          className="ml-2"
          onClick={() => setShowWithdrawDialog(true)}
        >
          Withdraw
        </Button>

        {showWithdrawDialog && (
          <WithdrawForm
            onSuccess={handleWithdrawSuccess}
            frozen={isFrozen}
            setShowWithdrawDialog={setShowWithdrawDialog}
          />
          // <div
          //   onClick={() => setShowWithdrawDialog(false)}
          //   className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          // >
          //   <div
          //     onClick={(e) => e.stopPropagation()}
          //     className="relative w-full max-w-sm rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-2xl"
          //   >
          //     <button
          //       onClick={() => setShowWithdrawDialog(false)}
          //       className="absolute right-3 top-3 rounded-lg p-1.5 text-gray-400 hover:bg-gray-700 hover:text-white"
          //       aria-label="Close"
          //     >
          //       ✕
          //     </button>
          //     <h3 className="mb-4 text-lg font-semibold text-white">Request withdrawal</h3>
          //     <WithdrawForm
          //       onSuccess={handleWithdrawSuccess}
          //       frozen={isFrozen}
          //     />
          //   </div>
          // </div>
        )}
      </div>

      <FilterSortRow
        typeFilter={withdrawTypeFilter}
        sortDir={withdrawSortDir}
        onTypeChange={setWithdrawTypeFilter}
        onSortDir={setWithdrawSortDir}
      />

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
          No withdrawals match your filter. New requests appear here as QUEUED,
          then SETTLED.
        </p>
      )}

      {!loading && !error && withdrawals.length > 0 && (
        <ul className="flex flex-col gap-2">
          {withdrawals.map((w) => (
            <li
              key={w.id}
              className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border bg-background">
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0",
                    WITHDRAW_STATUS_STYLES[w.status] ??
                      "text-gray-400 border-border",
                  )}>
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
          onClick={() => setWithdrawPage((p) => p - 1)}>
          Previous
        </Button>
        <span className="text-xs text-gray-500">Page {withdrawPage + 1}</span>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasNextWithdraw || loading}
          onClick={() => setWithdrawPage((p) => p + 1)}>
          Next
        </Button>
      </div>
    </div>
  );
}
