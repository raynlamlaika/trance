import { useState } from "react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { contributePool } from "../pool";
import { createIdem } from "@/lib/idem";
import { useAuth } from "@/features/auth/hooks/useAuth";

const QUICK_AMOUNTS = [10, 25, 50];

export default function ContributeForm({ onSuccess, frozen = false, setShowContributeDialog }) {
  const { initializeAuth } = useAuth();
  const [amount, setAmount] = useState("");
  const [loading, setLoading] = useState(false);
  const disabled = frozen || loading;
  // const idem_key = crypto.randomUUID();
  const idem_key = createIdem();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (frozen) return;
    setLoading(true);
    try {
      const data = await contributePool(amount, idem_key);
      toast.success(`Contributed ${Number(amount).toFixed(2)} MLC`, {
        description: `Status: ${data.status} — pool share active`,
      });
      setAmount("");
      onSuccess?.(data);
      await initializeAuth();
      window.location.reload();
    } catch (err) {
      toast.error("Contribution failed", { description: err.message });
    } finally {
      setLoading(false);
    }
  };


  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
      onClick={() => setShowContributeDialog(false)}
    >
    <form
      onSubmit={handleSubmit}
      onClick={(e) => e.stopPropagation()}
      className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-4  "
    >
      <div className="flex items-center justify-between">
      <h3 className="text-lg font-semibold text-white">Contribute to pool</h3>
      <button
         onClick={() => setShowContributeDialog(false)}
         className="rounded-lg p-1.5 text-gray-400 hover:bg-gray-700 hover:text-white"
         aria-label="Close"
       >
        ✕
       </button>
      </div>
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
        step="1"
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
    </div>
  );
}
