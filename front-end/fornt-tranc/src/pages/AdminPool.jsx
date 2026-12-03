import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import { PiggyBank, ShieldAlert, List } from "lucide-react";
import PoolSummary from "@/features/pool/components/PoolSummary";
import {
  getPoolSummary,
  rejectWithdrawal,
  settleQueuedWithdrawals,
} from "@/features/pool/pool";
import TransactionHistory from "@/features/pool/admincomponents/TransactionHistory";
import QueuedWithdrawalsList from "@/features/pool/admincomponents/QueuedWithdrawalsList";
import SettleQueuedWithdrawals from "@/features/pool/admincomponents/SettleQueuedWithdrawals";

import { TokenForm } from "./Wallet"

export default function AdminPool() {
  const { initTab } = useParams();

  const [activeTab, setActiveTab] = useState(initTab || "summary");
  const [summary, setSummary] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [settling, setSettling] = useState(false);
  const [queuedRefresh, setQueuedRefresh] = useState(0);

  const loadData = async () => {
    setLoading(true);
    setError(null);
    try {
      const summaryData = await getPoolSummary();
      setSummary(summaryData);
    } catch (err) {
      setError(err.message);
      toast.error("Failed to load admin pool data", {
        description: err.message,
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  async function handleSettle() {
    setSettling(true);
    try {
      const result = await settleQueuedWithdrawals();
      toast.success("Settle complete", {
        description: `${result.settled_count} settled across ${result.batches} batch(es) (${result.status})`,
      });
      await loadData();
      setQueuedRefresh((r) => r + 1);
    } catch (err) {
      toast.error("Settle failed", { description: err.message });
    } finally {
      setSettling(false);
    }
  }

  const handleReject = async (id) => {
    if (!window.confirm("Reject this queued withdrawal?")) return;
    try {
      await rejectWithdrawal(id);
      toast.success("Withdrawal rejected");
      setQueuedRefresh((r) => r + 1);
    } catch (err) {
      toast.error("Reject failed", { description: err.message });
    }
  };

  return (
    <>
    <TokenForm />

    <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-4 sm:gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h2 className="text-xl font-bold text-white sm:text-2xl flex items-center gap-2">
            <ShieldAlert size={20} className="text-primary" />
            Admin Pool
          </h2>
          <p className="text-sm text-gray-400 mt-1">
            Manage pool summary, history, and queued withdrawals.
          </p>
        </div>
      </div>

      <div className="flex gap-2 border-b border-border pb-2">
        <Button
          variant={activeTab === "summary" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveTab("summary")}
          className="flex items-center gap-2 px-3"
        >
          <PiggyBank size={16} /> Pool Summary &amp; History
        </Button>
        <Button
          variant={activeTab === "queued" ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveTab("queued")}
          className="flex items-center gap-2 px-3"
        >
          <List size={16} /> Queued Withdrawals
        </Button>
      </div>

      {loading && (
        <div className="flex-1 flex flex-col items-center justify-center gap-4">
          <Skeleton className="h-12 w-48" />
          <Skeleton className="h-12 w-32" />
          <Skeleton className="h-12 w-48" />
        </div>
      )}

      {!loading && error && (
        <div className="bg-red-500/10 border border-red-500/20 rounded-xl p-4">
          <p className="text-sm text-red-400">{error}</p>
        </div>
      )}

      {!loading && !error && activeTab === "summary" && (
        <>
          <PoolSummary summary={summary} loading={false} error={null} />

          <TransactionHistory />
        </>
      )}

      {activeTab === "queued" && (
        <>
        <SettleQueuedWithdrawals
          settling={settling}
          loading={loading}
          onSettle={handleSettle}
        />
        <QueuedWithdrawalsList
          onReject={handleReject}
          refreshToken={queuedRefresh}
        />
        </>
      )}
    </div>
    </>
  );
}
