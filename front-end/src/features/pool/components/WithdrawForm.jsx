import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { requestWithdrawal } from "../pool";
import { createIdem } from "@/lib/idem";

const QUICK_AMOUNTS = [10, 25, 50];

export default function WithdrawForm({
  onSuccess,
  frozen = false,
  setShowWithdrawDialog,
}) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const disabled = frozen || loading;
  const idem_key = createIdem();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (frozen) return;
    setLoading(true);
    try {
      const data = await requestWithdrawal(amount, idem_key);
      toast.success(
        `Withdrawal ${data.status.toLowerCase()} — ${Number(amount).toFixed(2)} MLC`,
        {
          description:
            data.status === "QUEUED"
              ? "Settles asynchronously — watch the history below."
              : `Status: ${data.status}`,
        },
      );
      setAmount("");
      onSuccess?.(data);
    } catch (err) {
      toast.error("Withdrawal failed", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={() => setShowWithdrawDialog(false)}>
      <form
        onSubmit={handleSubmit}
        onClick={(e) => e.stopPropagation()}
        className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <h3 className="text-lg font-semibold text-white">
            Request withdrawal
          </h3>
          <button
            type="button"
            onClick={() => setShowWithdrawDialog(false)}
            className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-700 hover:text-white"
            aria-label="Close">
            ✕
          </button>
        </div>
        <p className="text-sm text-gray-400">
          Withdrawals settle asynchronously. A new request starts as QUEUED — it
          is not instant cash.
        </p>

        <div className="grid grid-cols-3 gap-2">
          {QUICK_AMOUNTS.map((value) => (
            <Button
              key={value}
              type="button"
              variant="outline"
              size="sm"
              disabled={disabled}
              onClick={() => setAmount(String(value))}>
              {value} MLC
            </Button>
          ))}
        </div>

        <Input
          type="number"
          min="1"
          max="1000000"
          step="1"
          placeholder="Amount in MLC"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          required
          disabled={disabled}
        />

        <Button type="submit" disabled={disabled || amount === ""}>
          {loading ? "Processing…" : "Withdraw"}
        </Button>
      </form>
    </div>
  );
}
