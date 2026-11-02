import { useState, useEffect } from "react";
import WalletBalance from "@/features/wallet/components/WalletBalance";
import TopupForm from "@/features/wallet/components/TopupForm";
import WalletHistory from "@/features/wallet/components/WalletHistory";
import BalanceDonut from "@/features/wallet/components/BalanceDonut";
import { Lock } from "lucide-react";
import { request, getWalletBalance, getWalletTransactions } from "../features/wallet/wallet";

const PAGE_SIZE = 10;

export default function Wallet() {
  const [balance, setBalance] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(0);
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [sortDir, setSortDir] = useState("DESC");


  const loadWallet = async () => {
    setLoading(true);
    setError(null);
    try {
    // console.log("waiting...")
      const [balanceData, txData] = await Promise.all([
        getWalletBalance(),
        getWalletTransactions(page * PAGE_SIZE, PAGE_SIZE, typeFilter, sortDir),
      ]);
    //   console.log("end waiting")
      setBalance(balanceData);
      setTransactions(txData);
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
        console.log("inside useEffect waiting...")
        const [balanceData, txData] = await Promise.all([
          getWalletBalance(),
          getWalletTransactions(page * PAGE_SIZE, PAGE_SIZE, typeFilter, sortDir),
        ]);
        console.log("inside useEfect end waiting")
        if (!cancelled) {
            console.log(`inside useEfect end waiting (canceled : ${cancelled})`)
          setBalance(balanceData);
          setTransactions(txData);
        }
      } catch (err) {
        if (!cancelled) setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    };
    loadData();
    return () => { cancelled = true; };
  }, [page, typeFilter, sortDir]);

  const handleTopupSuccess = (data) => {
    setBalance((prev) => (prev ? { ...prev, balance_minor: data.balance_minor } : data));
    loadWallet();

  };

  const isFrozen = balance?.status === "FROZEN";

  const getToken = async () => {
    const res = await request("/token", {
      method: "Post",
      body: { user_id: "0" },
    });
    res.catch(() => ({}));
  };

  return (
    <>
      {/* <div className="flex justify-end p-4 sm:p-6 lg:p-10">
        <button
          className="text-lg text-white hover:text-yellow-300 sm:text-2xl"
          onClick={getToken}>
          Get Token
        </button>
      </div> */}
      <div className="flex flex-col gap-4 px-3 pb-6 sm:px-6 lg:px-10">
        {isFrozen && (
          <div className="bg-yellow-500/10 border border-yellow-500/30 rounded-xl p-4 flex items-start gap-3">
            <Lock size={18} className="text-yellow-400 shrink-0 mt-0.5" />
            <p className="text-sm text-yellow-400">
              Your wallet is <span className="font-semibold">FROZEN</span>. Top-ups
              are disabled until it is reactivated.
            </p>
          </div>
        )}
        <div className="flex flex-col gap-4 lg:flex-row">
          <WalletBalance balance={balance} loading={loading} error={error} />
          <TopupForm onSuccess={handleTopupSuccess} frozen={isFrozen} />
        </div>
        <div className="flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <WalletHistory
            transactions={transactions}
            loading={loading}
            error={error}
            page={page}
            setPage={setPage}
            typeFilter={typeFilter}
            sortDir={sortDir}
            onTypeChange={setTypeFilter}
            onSortDir={setSortDir}
          />
          <div className="flex flex-auto items-center justify-center">
            <BalanceDonut balance={balance} />
          </div>
        </div>
      </div>
    </>
  );
}
