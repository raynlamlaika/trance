import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { contributePool } from "../pool";

const QUICK_AMOUNTS = [10, 25, 50];

export default function ContributeForm({ onSuccess, frozen = false }) {
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const disabled = frozen || loading;

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (frozen) return;
    setLoading(true);
    try {
      const data = await contributePool(amount);
      toast.success(`Contributed ${Number(amount).toFixed(2)} MLC`, {
        description: `Status: ${data.status} — pool share active`,
      });
      setAmount("");
      onSuccess?.(data);
    } catch (err) {
      toast.error("Contribution failed", { description: err.message });
    } finally {
      setLoading(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-4"
    >
      <h3 className="text-lg font-semibold text-white">Contribute to pool</h3>
      <p className="text-sm text-gray-400">
        Your wallet is debited immediately. Contributes from wallet balance.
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
        step="0.01"
        placeholder="Amount in MLC"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        required
        disabled={disabled}
      />

      <Button type="submit" disabled={disabled || amount === ""}>
        {loading ? "Processing…" : "Contribute"}
      </Button>
    </form>
  );
}
