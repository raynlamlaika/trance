import { PiggyBank } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function PoolSummary({ summary, loading, error }) {
  
  if (loading) {
    return <Skeleton className="h-28 w-full" />;
  }

  if (error) {
    return (
      <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-3">
        <p className="text-sm font-medium text-red-400">Could not load pool stats</p>
        <p className="text-sm text-gray-400">{error}</p>
      </div>
    );
  }

  return (
    <div className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col items-start gap-4 sm:flex-row sm:items-center">
      <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
        <PiggyBank size={22} />
      </div>
      <div className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">Pool status</span>
        <div className="flex flex-wrap items-baseline gap-x-4 gap-y-1">
          <span className="text-xl font-bold text-white sm:text-2xl">
            {Number(summary?.available_cash_minor ?? 0).toFixed(2)} {summary?.currency ?? "MLC"}
          </span>
          <span className="text-xs text-gray-500">available cash</span>
          <span className="text-lg font-semibold text-white">
            {Number(summary?.active_principal_minor ?? 0).toFixed(2)} {summary?.currency ?? "MLC"}
          </span>
          <span className="text-xs text-gray-500">lent out</span>
        </div>
      </div>
    </div>
  );
}
