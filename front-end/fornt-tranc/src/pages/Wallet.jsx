import { useState, useEffect } from "react";
import WalletBalance from "@/features/wallet/components/WalletBalance";
// import TopupForm from "@/features/wallet/components/TopupForm";
import WalletHistory from "@/features/wallet/components/WalletHistory";
import BalanceDonut from "@/features/wallet/components/BalanceDonut";
import { Lock } from "lucide-react";
import { request, getWalletBalance, getWalletTransactions } from "../features/wallet/wallet";

const PAGE_SIZE = 10;


export function TokenForm() {
  const [form, setForm] = useState({
    user_id: "",
    role: "",
    username: "",
  });
  const [loading, setLoading] = useState(false);
  const [token, setToken] = useState(null);
  const [error, setError] = useState(null);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const getToken = async (payload) => {
    try {
      const res = await request("/token", {
        method: "POST",
        body: payload,
      });
      setToken(res);
      return res;
    } catch (err) {
      setError(err?.message || "Request failed");
      throw err;
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    setToken(null);
    try {
      await getToken(form);
    } catch {
      /* already handled in getToken */
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex justify-between p-4 sm:p-6 lg:p-10">
      <form
        onSubmit={handleSubmit}
        className="flex g-6 justify-normal  w-full  rounded-lg bg-slate-800 p-6 text-white"
      >
        <div>
          <label htmlFor="user_id" className="block text-sm mb-1">
            User ID
          </label>
          <input
            id="user_id"
            name="user_id"
            type="text"
            value={form.user_id}
            onChange={handleChange}
            required
            className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-sm focus:border-yellow-300 focus:outline-none"
          />
        </div>

        <div>
          <label htmlFor="role" className="block text-sm mb-1">
            Role
          </label>
          <select
            id="role"
            name="role"
            value={form.role}
            onChange={handleChange}
            required
            className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-sm focus:border-yellow-300 focus:outline-none"
          >
            <option value="">Select a role</option>
            <option value="user">user</option>
            <option value="admin">admin</option>
            <option value="guest">guest</option>
          </select>
        </div>

        <div>
          <label htmlFor="username" className="block text-sm mb-1">
            Username
          </label>
          <input
            id="username"
            name="username"
            type="text"
            value={form.username}
            onChange={handleChange}
            required
            className="w-full rounded border border-slate-600 bg-slate-900 px-3 py-2 text-sm focus:border-yellow-300 focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="w-1/4 text-lg text-white hover:text-yellow-300 sm:text-2xl disabled:opacity-50"
        >
          {loading ? "Loading…" : "Get Token"}
        </button>

        {error && <p className="text-sm text-red-400">{error}</p>}
        {token && (
          <pre className="text-xs break-all bg-slate-900 p-2 rounded">
            {JSON.stringify(token, null, 2)}
          </pre>
        )}
      </form>
    </div>
  );
}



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
        // console.log("inside useEffect waiting...")
        const [balanceData, txData] = await Promise.all([
          getWalletBalance(),
          getWalletTransactions(page * PAGE_SIZE, PAGE_SIZE, typeFilter, sortDir),
        ]);
        // console.log("inside useEfect end waiting")
        if (!cancelled) {
            // console.log(`inside useEfect end waiting (canceled : ${cancelled})`)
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

//=================================================



  // const getToken = async () => {
  //   const res = await request("/token", {
  //     method: "Post",
  //     body: { user_id: "0", role: "user", username: "user0" },
  //   });
  //   res.catch(() => ({}));
  // };
//==================================
  return (
    <>
    <TokenForm />
    {/* ==================================== */}
      {/* <div className="flex justify-end p-4 sm:p-6 lg:p-10">
        <button
          className="text-lg text-white hover:text-yellow-300 sm:text-2xl"
          onClick={getToken}>
          Get Token
        </button>
      </div> */}
      {/* ///////////////////////////////////////// */}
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
          <WalletBalance balance={balance} loading={loading} error={error} onTopupSuccess={handleTopupSuccess} />
          {/* <TopupForm onSuccess={handleTopupSuccess} frozen={isFrozen} /> */}
          <div className="flex flex-auto items-center justify-center">
            <BalanceDonut balance={balance} />
          </div>
        </div>

        <div >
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
        </div>
      </div>
    </>
  );
}
