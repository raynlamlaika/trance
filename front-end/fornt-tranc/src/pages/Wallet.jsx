import { useState } from "react";
import WalletBalance from "@/features/wallet/components/WalletBalance";
import TopupForm from "@/features/wallet/components/TopupForm";
import WalletHistory from "@/features/wallet/components/WalletHistory";
import BalanceDonut from "@/features/wallet/components/BalanceDonut";

import { request } from "../features/wallet/wallet";

export default function Wallet() {
  const [refreshKey, setRefreshkey] = useState(0);

  const handelOnSuccess = () => {
    setRefreshkey((k) => k + 1);
  };

  // to be deleted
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
      {/* <div className="flex justify-center text-2xl">
            <h2>Wallet</h2>
        </div> */}
      <div className="flex flex-col gap-4 ">
        <div className="flex flex-col gap-4 mx-3 lg:flex-row">
          <WalletBalance refreshKey={refreshKey} />
          <TopupForm onSuccess={handelOnSuccess} />
        </div>
        <div className="flex flex-col gap-4 mx-3  lg:flex-row lg:justify-between lg:place-items-center">
          <WalletHistory refreshKey={refreshKey} />
          <div className="flex flex-auto items-center justify-center">
          <BalanceDonut refreshKey={refreshKey} />
          </div>
        </div>
      </div>
    </>
  );
}
