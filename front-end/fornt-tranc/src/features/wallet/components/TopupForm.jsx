import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { topupWallet } from "../wallet";

const QUICK_AMOUNTS = [10, 25, 50];

export default function TopupForm({ onSuccess }) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const data = await topupWallet(amount);
      toast.success(`Topped up ${Number(amount).toFixed(2)} MLC`, {
        description: `New balance: ${Number(data.balance_minor).toFixed(2)} MLC`,
      });
      setAmount("");
      onSuccess?.(data);
    } catch (err) {
      toast.error("Top-up failed", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface border border-border w-full lg:w-1/2 rounded-xl p-6 flex flex-col gap-4"
    >
      <h3 className="text-lg font-semibold text-white">Top up wallet</h3>

      <div className="flex gap-2">
        {QUICK_AMOUNTS.map((value) => (
          <Button
            key={value}
            type="button"
            variant="outline"
            size="sm"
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
        disabled={loading}
      />

      <Button type="submit" disabled={loading || amount === ""}>
        {loading ? "Processing…" : "Top up"}
      </Button>
    </form>
  );
}
