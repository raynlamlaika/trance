import { useEffect, useState } from "react";
import {
  PiggyBank,
  Wallet,
  Hourglass,
  ArrowUpRight,
  ArrowDownLeft,
} from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import WeeklyBarChart from "@/components/ui/WeeklyBarChart";
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import BalanceDonut from "@/features/wallet/components/BalanceDonut";
import {
  getPoolSummary,
  getContributions,
  getWithdrawals,
  getPoolTxCount,
} from "@/features/pool/pool";
import { getWalletBalance, getWalletTxCount } from "@/features/wallet/wallet";

const Frozen = ({ status }) => {
  return (
    <>
        {status === "FROZEN" && (
        <div className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 flex items-start gap-3">
          <Hourglass size={18} className="text-yellow-400 shrink-0 mt-0.5" />
          <div>
            <p className="text-sm text-yellow-400 font-medium">
              Your wallet is <span className="font-bold">FROZEN</span>.
            </p>
            <p className="text-xs text-yellow-400/70">
              Contributions and withdrawals are disabled until it is
              reactivated.
            </p>
          </div>
        </div>
      )}
      </>
    )
}

const PAGE_SIZE = 100;

export default function UserDash() {
  const { userRole, isLoading } = useAuth();

  const [poolSummary, setPoolSummary] = useState(null);
  const [walletBalance, setWalletBalance] = useState(null);
  const [poolTxCounts, setPoolTxCounts] = useState([]);
  const [walletTxCounts, setWalletTxCounts] = useState([]);
  const [error, setError] = useState(null);

  const loadData = async () => {
    try {
      const [summary, balance, poolCounts, walletCounts] = await Promise.all([
        getPoolSummary(),
        getWalletBalance().catch(() => null),
        getPoolTxCount().catch(() => []),
        getWalletTxCount().catch(() => []),
      ]);

      setPoolSummary(summary);
      setWalletBalance(balance);
      setPoolTxCounts(poolCounts || []);
      setWalletTxCounts(walletCounts || []);
    } catch (err) {
      setError(err.message);
    }
  };

  console.log("UserDash: userRole =", userRole);
  console.log("UserDash: poolTxCounts =", poolTxCounts);
  useEffect(() => {
    loadData();
  }, []);

  if (isLoading) {
    return (
      <div className="p-8 flex flex-col gap-4">
        <div className="h-8 w-32 animate-pulse rounded-full bg-surface/50" />
        <div className="h-48 w-full animate-pulse rounded-xl bg-surface/50" />
        <div className="h-48 w-full lg:w-1/2 animate-pulse rounded-xl bg-surface/50" />
        <div className="h-48 w-full lg:w-1/2 animate-pulse rounded-xl bg-surface/50" />
      </div>
    );
  }

  if (error) {
    return (
      <div className=" bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-red-400 flex flex-col gap-2">
        <p className="font-medium">Failed to load dashboard</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  const currency = poolSummary?.currency ?? walletBalance?.currency ?? "MLC";
  const availableCash = Number(poolSummary?.available_cash_minor ?? 0);
  const activePrincipal = Number(poolSummary?.active_principal_minor ?? 0);

  const walletAvailable = Number(walletBalance?.balance_minor ?? 0);
  const walletActive = Number(walletBalance?.contribution_active ?? 0);
  const walletQueued = Number(walletBalance?.total_withdrawal_queued ?? 0);
  const walletStatus = walletBalance?.status;
  // const walletStatus = "FROZEN";

  return (
    <div className="flex flex-col gap-6">
      <div className="flex flex-col  sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-semibold text-white">Personal overview</h2>
          <p className="text-sm text-gray-400">
            Welcome back, {userRole}. Here is your financial overview.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface/50 border border-border">
          <span className="w-2 h-2 rounded-full bg-green-500" />
          <span className="text-xs text-gray-300 uppercase tracking-wider">
            Active
          </span>
        </div>
      </div>

      <Frozen status={walletStatus} />

      {/* Row 1: Summary cards  g ballance + pool sammurt +  BalanceDonut*/}
      <div className="grid lg:justify-items sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <Card className="flex flex-col h-full">
          <CardHeader>
            <CardTitle className="text-xs text-gray-400 uppercase tracking-wider pt-3">
              Pool Available Cash
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-2 min-h-0 justify-center">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-black text-white">
                  {availableCash.toFixed(2)} {currency}
                </p>
                <p className="text-xs text-gray-500 pt-3">Available in pool</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <PiggyBank size={20} />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <div className="flex items-center gap-2 text-md text-gray-300">
              <ArrowUpRight size={14} />
              <span>
                {activePrincipal.toFixed(2)} {currency} active principal
              </span>
            </div>
          </CardFooter>
        </Card>

        <Card className="flex flex-col h-full ">
          <CardHeader>
            <CardTitle className="text-xs text-gray-400 uppercase tracking-wider pt-3">
              Wallet Balance
            </CardTitle>
          </CardHeader>
          <CardContent className="flex-1 flex flex-col gap-2 min-h-0 justify-center">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-black text-white">
                  {walletAvailable.toFixed(2)} {currency}
                </p>
                <p className="text-xs text-gray-500">Your wallet</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-green-500/20 flex items-center justify-center text-green-400">
                <Wallet size={20} />
              </div>
            </div>
          </CardContent>
          <CardFooter className="grid grid-cols-2 gap-2">
            <div className="bg-green-500/10 rounded-lg p-2 flex flex-col gap-1">
              <span className="text-[10px] text-green-400 uppercase">
                Active Contribute
              </span>
              <span className="text-sm font-semibold text-white">
                {walletActive.toFixed(2)} {currency}
              </span>
            </div>
            <div className="bg-yellow-500/10 rounded-lg p-2 flex flex-col gap-1">
              <span className="text-[10px] text-yellow-400 uppercase">
                Queued Withdraw
              </span>
              <span className="text-sm font-semibold text-white">
                {walletQueued.toFixed(2)} {currency}
              </span>
            </div>
          </CardFooter>
        </Card>

        <div className="flex flex-auto items-center justify-center">
          <BalanceDonut balance={walletBalance} />
        </div>
      </div>

      {/* Row 2: Weekly charts */}
      <div className="grid sm:grid-cols-2 lg:grid-cols-2 gap-4">
        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-white pt-3">
              Pool Activity (7 Days)
            </CardTitle>
            <span className="text-xs text-gray-500">
              contributions • withdrawals
            </span>
          </CardHeader>
          <CardContent className="pt-0">
            <WeeklyBarChart
              dailyCounts={poolTxCounts}
              barColor="#3b82f6"
              height={260}
              currency={currency}
            />
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-white pt-3">
              Wallet Activity (7 Days)
            </CardTitle>
            <span className="text-xs text-gray-500">topups • transfers</span>
          </CardHeader>
          <CardContent className="pt-0">
            <WeeklyBarChart
              dailyCounts={walletTxCounts}
              barColor="#22c55e"
              height={260}
              currency={currency}
            />
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
