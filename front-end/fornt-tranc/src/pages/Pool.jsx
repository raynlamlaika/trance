import { Link } from "react-router-dom";
import { useState, useEffect } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import PoolSummary from "@/features/pool/components/PoolSummary";
import ContributeForm from "@/features/pool/components/ContributeForm";
import WithdrawForm from "@/features/pool/components/WithdrawForm";
import PoolHistory from "@/features/pool/components/PoolHistory";
import { getPoolSummary, getContributions, getWithdrawals } from "../features/pool/pool";

const PAGE_SIZE = 10;

export default function Pool() {
  const { userRole } = useAuth();
  const [summary, setSummary] = useState(null);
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
      const [summaryData, contribData, withdrawData] = await Promise.all([
        getPoolSummary(),
        getContributions(contribPage * PAGE_SIZE, PAGE_SIZE),
        getWithdrawals(withdrawPage * PAGE_SIZE, PAGE_SIZE),
      ]);
      setSummary(summaryData);
      setContributions(contribData);
      setWithdrawals(withdrawData);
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
        const [summaryData, contribData, withdrawData] = await Promise.all([
          getPoolSummary(),
          getContributions(contribPage * PAGE_SIZE, PAGE_SIZE),
          getWithdrawals(withdrawPage * PAGE_SIZE, PAGE_SIZE),
        ]);
        if (!cancelled) {
          setSummary(summaryData);
          setContributions(contribData);
          setWithdrawals(withdrawData);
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

  return (
    <div className="p-8 flex flex-col gap-6">
      <h2 className="text-2xl font-bold text-white">Pool</h2>

      <PoolSummary summary={summary} loading={loading} error={error} />

      {isVisitor ? (
        <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-3">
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
          <div className="grid gap-6 md:grid-cols-2">
            <ContributeForm onSuccess={handleMutationSuccess} />
            <WithdrawForm onSuccess={handleMutationSuccess} />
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
