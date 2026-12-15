import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import { Card } from "@/components/ui/card";
import FilterSort from "./FilterSort";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { exportWalletTransactions } from "@/features/wallet/wallet";

const PAGE_SIZE = 10;

const EXPORT_TYPE_OPTIONS = [
  "ALL",
  "TOPUP",
  "CONTRIBUTION",
  "WITHDRAWAL",
  "DISBURSEMENT",
  "REPAYMENT",
  "TRANSFER_OUT",
  "TRANSFER_IN",
];

const TYPE_STYLES = {
  TOPUP: "bg-green-500/10 text-green-400 border-green-500/20",
  CONTRIBUTION: "bg-primary/10 text-primary border-primary/20",
  WITHDRAWAL: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  DISBURSEMENT: "bg-red-500/10 text-red-400 border-red-500/20",
  REPAYMENT: "bg-green-500/10 text-green-400 border-green-500/20",
  TRANSFER_OUT: "bg-orange-500/10 text-orange-400 border-orange-500/20",
  TRANSFER_IN: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
};

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();

}

export default function WalletHistory({
  transactions,
  loading,
  error,
  page,
  setPage,
  typeFilter,
  sortDir,
  onTypeChange,
  onSortDir,
}) {
  return (
    <>
      <div className="mt-4 sm:mt-6 mb-4 sm:mb-6">
        <Card className="flex flex-col gap-4 border-border bg-surface p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h4 className="text-sm font-semibold text-white">Export transactions</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose a date range and transaction type.
            </p>
          </div>
          <ExportCsvButton
            onExport={exportWalletTransactions}
            typeOptions={EXPORT_TYPE_OPTIONS}
          />
        </Card>
      </div>
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-4 w-full ">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <h3 className="text-lg font-semibold text-white">Transaction history</h3>
          <div className="flex flex-wrap items-center gap-2">
            <FilterSort
              typeFilter={typeFilter}
              sortDir={sortDir}
              onTypeChange={onTypeChange}
              onSortDir={onSortDir}
            />
          </div>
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
                className="flex items-center gap-3 px-3 py-3 rounded-lg border border-border bg-background sm:px-4"
              >
                  <div
                    className={cn(
                      "inline-flex items-center w-1/3 rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0",
                      TYPE_STYLES[tx.type] ?? "text-gray-400 border-border"
                    )}
                  >
                    {tx.type}
                  </div>
                  <div className="text-xs w-1/3  flex  justify-center text-gray-500 truncate">
                    {formatDate(tx.created_at)}
                  </div>
                <span className="text-sm w-1/3 flex justify-center font-semibold text-white shrink-0">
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
            disabled={transactions.length !== PAGE_SIZE || loading}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </Button>
          
        </div>
        
      </div>
    </>
  );
}
