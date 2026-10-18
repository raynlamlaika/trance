import { useEffect, useState } from "react";
import { Wallet as WalletIcon, PiggyBank, Hourglass } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { getWalletBalance } from "../wallet";

export default function WalletBalance({ refreshKey }) {
  const [balance, setBalance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    let cancelled = false;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const data = await getWalletBalance();
        if (!cancelled) {
          setBalance(data);
        }
      } catch (err) {
        if (!cancelled) {
          setError(err.message);
        }
      } finally {
        if (!cancelled) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [refreshKey, attempt]);

  if (loading) {
    return <Skeleton className="h-48 w-full lg:col-span-2" />;
  }

  if (error) {
    return (
      <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-3 lg:col-span-2">
        <p className="text-sm font-medium text-red-400">Could not load balance</p>
        <p className="text-sm text-gray-400">{error}</p>
        <Button variant="outline" size="sm" onClick={() => setAttempt((a) => a + 1)}>
          Retry
        </Button>
      </div>
    );
  }

  
  const available = Number(balance.balance_minor ?? 0);
  const active = Number(balance.contribution_active ?? 0);
  const queued = Number(balance.total_withdrawal_queued ?? 0);
  const currency = balance.currency ?? "MLC";

  const stats = [
    { label: "Available amount", value: available, icon: WalletIcon, accent: "bg-primary/20 text-primary" },
    { label: "Total active contribute", value: active, icon: PiggyBank, accent: "bg-green-500/10 text-green-400" },
    { label: "Total queued withdrawal", value: queued, icon: Hourglass, accent: "bg-yellow-500/10 text-yellow-400" },
  ];

  return (
    <div className="bg-surface border border-border rounded-xl p-6 flex flex-col lg:w-1/2 "> {/*lg:col-span-2*/}
      <div className="flex items-center justify-between gap-3">
        <div className="flex flex-col gap-1">
          <h3 className="text-lg font-semibold text-white">Balance</h3>
          <p className="text-sm text-gray-400">Your funds at a glance</p>
        </div>
        <div className="h-12 w-12 rounded-full bg-primary/20 flex items-center justify-center text-primary shrink-0">
          <WalletIcon size={22} />
        </div>
      </div>

      <div className="flex flex-col gap-1">
        <span className="text-sm text-gray-400">Available amount</span>
        <span className="text-4xl font-bold text-white">
          {available.toFixed(2)} <span className="text-lg font-medium text-gray-400">{currency}</span>
        </span>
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
