import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { topupWallet } from "../wallet";
import { createIdem } from "@/lib/idem";

const QUICK_AMOUNTS = [10, 25, 50];

export default function TopupForm({ onSuccess, frozen = false }) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  const disabled = frozen || loading;
  const idem_key = createIdem();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (frozen) return;
    setLoading(true);
    try {
      const data = await topupWallet(amount, idem_key);
      toast.success(`Topped up ${Number(amount).toFixed(2)} MLC`, {
        description: `New balance: ${Number(data.balance_minor).toFixed(2)} MLC`,
      });
      setAmount("");
      onSuccess?.(data);
      setShowDialog(false);
    } catch (err) {
      toast.error("Top-up failed", { "action cancel": "Please try with valid amount" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        size="lg"
        variant="default"
        disabled={disabled}
        className="ml-2"
        onClick={() => setShowDialog(true)}
      >
        Topup
      </Button>

      {showDialog && (
        <div
          onClick={() => setShowDialog(false)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
        >
            <form
              onSubmit={handleSubmit}
              onClick={(e) => e.stopPropagation()}
              className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-4"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold text-white">Top up wallet</h3>
                <button
                   type="button"
                   onClick={() => setShowDialog(false)}
                   className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-700 hover:text-white"
                   aria-label="Close"
                 >
                  ✕
                 </button>
              </div>
              <p className="text-sm text-gray-400">
                Funds are credited to your wallet immediately.
              </p>

              <div className="grid grid-cols-3 gap-2">
                {QUICK_AMOUNTS.map((value) => (
                  <Button
                    key={value}
                    type="button"
                    variant="outline"
                    size="sm"
                    disabled={disabled}
                    onClick={() => setAmount(String(value))}
                  >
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
                {loading ? "Processing…" : "Top up"}
              </Button>
            </form>
        </div>
      )}
    </>
  );
}
