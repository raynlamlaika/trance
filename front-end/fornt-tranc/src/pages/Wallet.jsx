import { useState, useEffect } from "react";
import WalletBalance from "@/features/wallet/components/WalletBalance";
import TopupForm from "@/features/wallet/components/TopupForm";
import WalletHistory from "@/features/wallet/components/WalletHistory";
import BalanceDonut from "@/features/wallet/components/BalanceDonut";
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

  const getToken = async () => {
    const res = await request("/token", {
      method: "Post",
      body: { user_id: "0" },
    });
    res.catch(() => ({}));
  };

  return (
    <>
      <div className="flex flex-row-reverse p-10">
        <button
          className="text-2xl text-white hover:text-yellow-300"
          onClick={getToken}>
          Get Token
        </button>
      </div>
      <div className="flex flex-col gap-4 ">
        <div className="flex flex-col gap-4 mx-3 lg:flex-row">
          <WalletBalance balance={balance} loading={loading} error={error} />
          <TopupForm onSuccess={handleTopupSuccess} />
        </div>
        <div className="flex flex-col gap-4 mx-3  lg:flex-row lg:justify-between lg:place-items-center">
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
