import { useState } from "react";
import { Wallet as WalletIcon, PiggyBank, Hourglass } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import TopupForm from "@/features/wallet/components/TopupForm";
import TransferForm from "@/features/wallet/components/TransferForm";


export default function WalletBalance({ balance, loading, error, onTopupSuccess, onTransferSuccess }) {

  if (loading) {
    return <Skeleton className="h-48 w-full lg:w-1/2" />;
  }

  if (error) {
    return (
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-3 w-full lg:w-1/2">
        <p className="text-sm font-medium text-red-400">Could not load balance</p>
        <p className="text-sm text-gray-400">{error}</p>
      </div>
    );
  }

  const available = Number(balance?.balance_minor ?? 0);
  const active = Number(balance?.contribution_active ?? 0);
  const queued = Number(balance?.total_withdrawal_queued ?? 0);
  const currency = balance?.currency ?? "MLC";
  const status = balance?.status;
  const isFrozen = status === "FROZEN";

  const stats = [
    { label: "Available amount", value: available, icon: WalletIcon, accent: "bg-primary/20 text-primary" },
    { label: "Total active contribute", value: active, icon: PiggyBank, accent: "bg-green-500/10 text-green-400" },
    { label: "Total queued withdrawal", value: queued, icon: Hourglass, accent: "bg-yellow-500/10 text-yellow-400" },
  ];

  return (
    <div className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-4 w-full lg:w-1/2 ">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <div className="flex items-center gap-2">
            <h3 className="text-lg font-semibold text-white">Balance</h3>
            {status && (
              <span
                className={cn(
                  "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium",
                  isFrozen
                    ? "bg-red-500/10 text-red-400 border-red-500/20"
                    : "bg-green-500/10 text-green-400 border-green-500/20"
                )}
              >
                {status}
              </span>
            )}
          </div>
          <p className="text-sm text-gray-400">Your funds at a glance</p>
        </div>
        <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
          <WalletIcon size={22} />
        </div>
        <div className="flex items-center gap-2">
          <TransferForm
            onSuccess={onTransferSuccess}
            frozen={isFrozen}
            available={available}
          />
          <TopupForm onSuccess={onTopupSuccess} frozen={isFrozen} />
        </div>
      </div>

      <div className="grid sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border border-t sm:border-t-0 border-border">
        {stats.map((s) => (
          <div key={s.label} className="flex items-center gap-3 py-4 sm:py-2 sm:px-4 first:pl-0 last:pr-0">
            <div className={`h-10 w-10 rounded-full flex items-center justify-center shrink-0 ${s.accent}`}>
              <s.icon size={18} />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-xs text-gray-500 truncate">{s.label}</span>
              <span className="text-lg font-semibold text-white">
                {s.value.toFixed(2)} {currency}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
