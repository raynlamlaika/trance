import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { PiggyBank, ShieldAlert, List, RefreshCw, ArrowUpRight } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import WeeklyBarChart from "@/components/ui/WeeklyBarChart";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import {
  getPoolSummary,
  getAdminPoolHistory,
  getQueuedWithdrawals,
  settleQueuedWithdrawals,
  getPoolTxCount,
  getQueuedWithdrawalsCount,
} from "@/features/pool/pool";
import PoolDonut from "./PoolDonut";

const PAGE_SIZE = 100;

export default function AdmineDash() {
  const { userRole, isLoading } = useAuth();

  // if (userRole !== "admin") {
  //   return (
  //     <div className="p-8 flex items-center justify-center min-h-[400px]">
  //       <Card>
  //         <CardContent className="p-8 text-center">
  //           <ShieldAlert size={48} className="mx-auto mb-4 text-red-500" />
  //           <h2 className="text-xl font-bold text-white mb-2">Admin Access Required</h2>
  //           <p className="text-gray-400">
  //             You do not have permission to view the admin dashboard.
  //           </p>
  //         </CardContent>
  //       </Card>
  //     </div>
  //   );
  // }

  const [poolSummary, setPoolSummary] = useState(null);
  // const [poolHistory, setPoolHistory] = useState([]);
  const [queuedCount, setQueuedCount] = useState(0);
  const [poolTxCounts, setPoolTxCounts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const navigate = useNavigate();

  const loadData = async () => {
    // console.log("AdminDash: loadData called");
    setLoading(true);
    setError(null);
    try {
      // const [summary, history, queuedData, poolCounts] = await Promise.all([
      const [summary, queuedData, poolCounts] = await Promise.all([
        getPoolSummary(),
        // getAdminPoolHistory(0, PAGE_SIZE).catch(() => []),
        // getQueuedWithdrawals(0, PAGE_SIZE).catch(() => []),
        getQueuedWithdrawalsCount(0, PAGE_SIZE).catch(() => []),
        getPoolTxCount().catch(() => []),
      ]);
      setPoolSummary(summary);
      // setPoolHistory(history);
      setQueuedCount(queuedData);
      setPoolTxCounts(poolCounts || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // console.log("AdminDash: useEffect");
    loadData();
  }, []);

  // console.log("poooool admin", getPoolTxCount());

  // const poolBallance = { value: poolSummary?.available_cash_minor ?? 0 };

  if (loading) {
    return (
      <div className="p-8 flex flex-col gap-4">
        <div className="h-8 w-32 animate-pulse rounded-full bg-surface/50" />
        <div className="h-48 w-full animate-pulse rounded-xl bg-surface/50" />
        <div className="h-48 w-full lg:w-1/2 animate-pulse rounded-xl bg-surface/50" />
      </div>
    );
  }

  if (error) {
    return (
      <div className=" bg-red-500/10 border border-red-500/20 rounded-xl p-6 text-red-400 flex flex-col gap-2">
        <p className="font-medium">Failed to load admin dashboard</p>
        <p className="text-sm">{error}</p>
      </div>
    );
  }

  const currency = poolSummary?.currency ?? "MLC";
  const availableCash = Number(poolSummary?.available_cash_minor ?? 0);
  const activePrincipal = Number(poolSummary?.active_principal_minor ?? 0);

  const handleNavigationToQueued = () => {
    navigate("/adminpool/queued");

  };

  return (
    <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin System Dashboard</h1>
          <p className="text-sm text-gray-400">
            System overview for pool operations.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-surface/50 border border-border">
          <span className="w-2 h-2 rounded-full bg-blue-500" />
          <span className="text-xs text-gray-300 uppercase tracking-wider">
            Admin
          </span>
        </div>
      </div>

      {/* Row 1: System Stats */}
      <div className="grid sm:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-gray-400 uppercase tracking-wider">
              Available Cash
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-black text-white">
                  {availableCash.toFixed(2)} {currency}
                </p>
                <p className="text-xs text-gray-500">System liquidity</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-primary/20 flex items-center justify-center text-primary">
                <PiggyBank size={20} />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            <div className="flex items-center gap-2 text-md text-gray-300">
              <ArrowUpRight size={14} />
              <span>{activePrincipal.toFixed(2)} {currency} lent out</span>
            </div>
          </CardFooter>
        </Card>

        {/* <Card>
          <CardHeader>
            <CardTitle className="text-xs text-gray-400 uppercase tracking-wider">
              Pool Transactions
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-black text-white">
                  {poolHistory.length}
                </p>
                <p className="text-xs text-gray-500">Recorded transactions</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-blue-500/20 flex items-center justify-center text-blue-400">
                <List size={20} />
              </div>
            </div>
          </CardContent>
        </Card> */}


        <Card>
          <CardHeader>
            <CardTitle className="text-xs text-gray-400 uppercase tracking-wider">
              Queued Withdrawals
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-3xl font-black text-white">
                  {queuedCount}
                </p>
                <p className="text-xs text-gray-500">Pending review</p>
              </div>
              <div className="h-10 w-10 rounded-full bg-yellow-500/20 flex items-center justify-center text-yellow-400">
                <ShieldAlert size={20} />
              </div>
            </div>
          </CardContent>
          <CardFooter>
            {/* <Button
              onClick={handleNavigationToQueued}
              disabled={queued.length === 0}
              size="sm"
              className="w-full"
            >
              {settling ? (
                <span className="flex items-center gap-2">
                  <RefreshCw className="animate-spin" size={14} />
                  Settling...
                </span>
              ) : (
                <>
                  <RefreshCw size={16} /> Review Queued Withdrawals
                </>
              )}
            </Button> */}

            <Button
              onClick={handleNavigationToQueued}
              disabled={queuedCount === 0}
              size="sm"
              className="w-full"
            >

              <RefreshCw size={16} /> Review Queued Withdrawals

            </Button>

          </CardFooter>
        </Card>
      </div>

      



      {/* Row 2: Weekly Pool Activity Chart */}
      <div className="grid lg:grid-cols-2 gap-4">

        <div className="flex flex-auto items-center justify-center">
          <PoolDonut poolSummary={poolSummary} />
        </div>

        <Card>
          <CardHeader className="flex items-center justify-between">
            <CardTitle className="text-sm font-semibold text-white">
              System Pool Activity (7 Days)
            </CardTitle>
            <span className="text-xs text-gray-500">All user transactions</span>
          </CardHeader>
          <CardContent className="pt-0">
            <WeeklyBarChart
              dailyCounts={poolTxCounts}
              // barColor="#3b82f6"
              height={280}
              width={500}
              currency={currency}
            />
          </CardContent>
        </Card>

        {/* Admin Quick Actions */}
        {/* <Card>
          <CardHeader>
            <CardTitle className="text-sm font-semibold text-white">
              Admin Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="pt-0">
            <div className="flex flex-col gap-2">
              <Button
                onClick={() => {}}
                variant="default"
                className="w-full justify-between"
              >
                <span>Review Queued Withdrawals</span>
                <List size={16} />
              </Button>
              <Button
                onClick={() => {}}
                variant="outline"
                className="w-full justify-between"
              >
                <span>Manage Users</span>
                <List size={16} />
              </Button>
              <Button
                onClick={() => {}}
                variant="outline"
                className="w-full justify-between"
              >
                <span>Loan Policies</span>
                <List size={16} />
              </Button>
            </div>
          </CardContent>
        </Card>*/}
      </div>

      <p className="text-[10px] text-gray-500 text-center">
        Charts show aggregated transaction counts per day (Mon–Sun).
      </p>
    </div>
  );
}
