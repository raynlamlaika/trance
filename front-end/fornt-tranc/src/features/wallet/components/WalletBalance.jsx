
import { Wallet as WalletIcon, PiggyBank, Hourglass } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import TopupForm from "@/features/wallet/components/TopupForm";
import TransferForm from "@/features/wallet/components/TransferForm";

export default function WalletBalance({
  balance,
  loading,
  error,
  onTopupSuccess,
  onTransferSuccess,
}) {
  if (loading) {
    return <Skeleton className="h-56 w-full" />;
  }

  if (error) {
    return (
      <div className="bg-surface border border-border rounded-xl p-5 flex flex-col gap-3 w-full">
        <p className="text-sm font-medium text-red-400">
          Could not load balance
        </p>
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
    {
      label: "Available amount",
      value: available,
      icon: WalletIcon,
      accent: "bg-primary/20 text-primary",
    },
    {
      label: "Total active contributions",
      value: active,
      icon: PiggyBank,
      accent: "bg-green-500/10 text-green-400",
    },
    {
      label: "Total queued withdrawals",
      value: queued,
      icon: Hourglass,
      accent: "bg-yellow-500/10 text-yellow-400",
    },
  ];

  return (
    <div className="w-full px-2 sm:px-3 my-3">
      <h2 className="text-xl font-bold text-white sm:text-2xl m-4">Wallet</h2>

      <div className="bg-surface border border-border rounded-xl p-5 sm:p-7 flex flex-col gap-6 w-full shadow-sm">

        <div className="flex flex-wrap items-center justify-between gap-4">

          <div className="flex flex-col gap-2">
            <div className="flex items-center gap-2">
              <h3 className="text-xl font-semibold text-white">
                Your wallet
              </h3>

              {status && (
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-1 text-xs font-medium",
                    isFrozen
                      ? "bg-red-500/10 text-red-400 border-red-500/20"
                      : "bg-green-500/10 text-green-400 border-green-500/20"
                  )}
                >
                  {status}
                </span>
              )}
            </div>

            <p className="text-sm text-gray-400">
              Your current wallet balance
            </p>
          </div>

          <div className="h-14 w-14 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
            <WalletIcon size={26} />
          </div>

          <div className="flex items-center gap-2">
            <TransferForm
              onSuccess={onTransferSuccess}
              frozen={isFrozen}
              available={available}
            />

            <TopupForm
              onSuccess={onTopupSuccess}
              frozen={isFrozen}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-border border-t border-border pt-3">

          {stats.map((s) => (
            <div
              key={s.label}
              className="flex items-center gap-4 py-4 sm:py-3 sm:px-5 first:pl-0 last:pr-0"
            >
              <div
                className={`h-12 w-12 rounded-full flex items-center justify-center shrink-0 ${s.accent}`}
              >
                <s.icon size={22} />
              </div>

              <div className="flex flex-col min-w-0 gap-1">
                <span className="text-sm text-gray-400 truncate">
                  {s.label}
                </span>

                <span className="text-xl font-bold text-white">
                  {s.value.toFixed(2)} {currency}
                </span>
              </div>
            </div>
          ))}

        </div>
      </div>
    </div>
  );
}
