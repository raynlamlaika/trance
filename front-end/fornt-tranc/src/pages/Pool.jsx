import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { Lock } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import PoolSummary from "@/features/pool/components/PoolSummary";
import ContributionHistory from "@/features/pool/components/ContributionHistory";
import WithdrawalsHistory from "@/features/pool/components/WithdrawalsHistory";
import { getPoolSummary } from "../features/pool/pool";
import { getWalletBalance } from "../features/wallet/wallet";

export default function Pool() {
  const { userRole } = useAuth();

  const [summary, setSummary] = useState(null);
  const [walletStatus, setWalletStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const loadPool = async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryData, walletData] = await Promise.all([
        getPoolSummary(),
        getWalletBalance().catch(() => null),
      ]);
      setSummary(summaryData);
      setWalletStatus(walletData?.status ?? null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPool();
  }, []);

  const handleContributionSuccess = (data) => {
    setSummary((prev) => (prev ? { ...prev, ...data } : data));
    loadPool();
  };

  const handleWithdrawalSuccess = (data) => {
    setSummary((prev) => (prev ? { ...prev, ...data } : data));
    loadPool();
  };

  // const isVisitor = userRole === "visitor";
    const isVisitor = false;
  const isFrozen = walletStatus === "FROZEN";

  return (
    <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-4 sm:gap-6">
      <h2 className="text-xl font-bold text-white sm:text-2xl">Pool</h2>

      <PoolSummary summary={summary} loading={loading} error={error} />

      {isVisitor ? (
        <div className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-3">
          <p className="text-gray-400">
            Pool stats above are public. Sign in to contribute, withdraw, and
            see your history.
          </p>
          <Link to="/login" className="text-primary underline underline-offset-4">
            Go to login
          </Link>
        </div>
      ) : (
        <>
          {isFrozen && (
            <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-start gap-3">
              <Lock size={18} className="text-yellow-400 shrink-0 mt-0.5" />
              <p className="text-sm text-yellow-400">
                Your wallet is <span className="font-semibold">FROZEN</span>.
                Contributions and withdrawals are disabled until it is reactivated.
              </p>
            </div>
          )}
          <div className="flex flex-col lg:flex-row gap-3">
            <ContributionHistory
              isFrozen={isFrozen}
              onContributionSuccess={handleContributionSuccess}
            />
            <WithdrawalsHistory
              isFrozen={isFrozen}
              onWithdrawalSuccess={handleWithdrawalSuccess}
            />
          </div>
        </>
      )}
    </div>
  );
}
