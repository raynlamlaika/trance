import { useRef, useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { transferWallet } from "../wallet";
import { createIdem } from "@/lib/idem";

const QUICK_AMOUNTS = [10, 25, 50];

export default function TransferForm({ onSuccess, frozen = false, available = 0 }) {
  const [toUserId, setToUserId] = useState("");
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const [showDialog, setShowDialog] = useState(false);
  // const idemKey = useRef(crypto.randomUUID());
  const idemKey = createIdem();
  const disabled = frozen || loading;

  const closeDialog = () => {
    if (!loading) setShowDialog(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (frozen || loading) return;

    const numericAmount = Number(amount);
    const numericUserId = Number(toUserId);

    if (!toUserId || !Number.isInteger(numericUserId) || numericUserId < 0) {
      toast.error("Enter a valid recipient user ID");
      return;
    }
    if (!numericAmount || numericAmount <= 0) {
      toast.error("Enter a valid amount");
      return;
    }
    if (numericAmount > Number(available ?? 0)) {
      toast.error("Insufficient balance", {
        description: `Available: ${Number(available ?? 0).toFixed(2)} MLC`,
      });
      return;
    }

    setLoading(true);
    try {
      const data = await transferWallet(numericUserId, numericAmount, idemKey.current);
      toast.success(`Sent ${numericAmount.toFixed(2)} MLC to user #${numericUserId}`, {
        description: `New balance: ${Number(data.balance_minor).toFixed(2)} MLC`,
      });
      idemKey.current = createIdem(); // Generate a new idem key for the next transfer
      setToUserId("");
      setAmount("");
      onSuccess?.(data);
      setShowDialog(false);
    } catch (err) {
      toast.error("Transfer failed", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Button
        size="lg"
        variant="outline"
        disabled={disabled}
        className="ml-2"
        onClick={() => setShowDialog(true)}
      >
        Send
      </Button>

      {showDialog && (
        <div
          onClick={closeDialog}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
        >
          <form
            onSubmit={handleSubmit}
            onClick={(e) => e.stopPropagation()}
            className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-4 w-[calc(100%-2rem)] max-w-sm"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-white">Send MLC</h3>
              <button
                type="button"
                onClick={closeDialog}
                className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-700 hover:text-white"
                aria-label="Close"
              >
                ✕
              </button>
            </div>
            <p className="text-sm text-gray-400">
              Transfer funds to another user. Available:{" "}
              {Number(available ?? 0).toFixed(2)} MLC.
            </p>

            <label className="flex flex-col gap-1 text-sm text-gray-300">
              Recipient user ID
              <Input
                type="number"
                min="0"
                step="1"
                placeholder="e.g. 42"
                value={toUserId}
                onChange={(e) => setToUserId(e.target.value)}
                required
                disabled={disabled}
              />
            </label>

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
              placeholder="Amount in MLC"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              required
              disabled={disabled}
            />

            <Button
              type="submit"
              disabled={disabled || amount === "" || toUserId === ""}
            >
              {loading ? "Processing…" : "Send"}
            </Button>
          </form>
        </div>
      )}
    </>
  );
}
