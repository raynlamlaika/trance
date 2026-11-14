import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { Lock } from "lucide-react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import PoolSummary from "@/features/pool/components/PoolSummary";
import ContributeForm from "@/features/pool/components/ContributeForm";
import WithdrawForm from "@/features/pool/components/WithdrawForm";
import PoolHistory from "@/features/pool/components/PoolHistory";
import { getPoolSummary, getContributions, getWithdrawals } from "../features/pool/pool";
import { getWalletBalance } from "../features/wallet/wallet";

const PAGE_SIZE = 10;

export default function Pool() {

  const { userRole } = useAuth();

  // if (userRole === "admin"){
  //   return <AdminPool />;
  // }

  const [summary, setSummary] = useState(null);
  const [walletStatus, setWalletStatus] = useState(null);
  const [contributions, setContributions] = useState([]);
  const [withdrawals, setWithdrawals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [contribPage, setContribPage] = useState(0);
  const [withdrawPage, setWithdrawPage] = useState(0);

  const loadPool = async () => {
    setLoading(true);
    setError(null);
    try {
      const [summaryData, contribData, withdrawData, walletData] = await Promise.all([
        getPoolSummary(),
        getContributions(contribPage * PAGE_SIZE, PAGE_SIZE),
        getWithdrawals(withdrawPage * PAGE_SIZE, PAGE_SIZE),
        getWalletBalance().catch(() => null),
      ]);
      setSummary(summaryData);
      setContributions(contribData);
      setWithdrawals(withdrawData);
      setWalletStatus(walletData?.status ?? null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let cancelled = false;
    const loadData = async () => {
      setLoading(true);
      setError(null);
      try {
        const [summaryData, contribData, withdrawData, walletData] = await Promise.all([
          getPoolSummary(),
          getContributions(contribPage * PAGE_SIZE, PAGE_SIZE),
          getWithdrawals(withdrawPage * PAGE_SIZE, PAGE_SIZE),
          getWalletBalance().catch(() => null),
        ]);
        if (!cancelled) {
          setSummary(summaryData);
          setContributions(contribData);
          setWithdrawals(withdrawData);
          setWalletStatus(walletData?.status ?? null);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadData();
    return () => { cancelled = true; };
  }, [contribPage, withdrawPage]);

  const handleMutationSuccess = (data) => {
    setSummary((prev) => (prev ? { ...prev, ...data } : data));
    loadPool();
  };

  const isVisitor = userRole === "visitor";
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
          <div className="grid gap-4 sm:gap-6 md:grid-cols-2">
            <ContributeForm onSuccess={handleMutationSuccess} frozen={isFrozen} />
            <WithdrawForm onSuccess={handleMutationSuccess} frozen={isFrozen} />
          </div>
          <PoolHistory
            contributions={contributions}
            withdrawals={withdrawals}
            loading={loading}
            error={error}
            contribPage={contribPage}
            setContribPage={setContribPage}
            withdrawPage={withdrawPage}
            setWithdrawPage={setWithdrawPage}
          />
        </>
      )}
    </div>
  );
}
