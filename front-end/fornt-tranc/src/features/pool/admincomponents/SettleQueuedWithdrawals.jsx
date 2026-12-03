import { useState } from "react";
import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";
import { toast } from "sonner";
import { settleQueuedWithdrawals } from "@/features/pool/pool";




export default function SettleQueuedWithdrawals({ settling, loading, onSettle }) {
  // const [localSettling, setLocalSettling] = useState(settling);

  // const handleClick = async () => {
  //   setLocalSettling(true);
  //   try {
  //     const result = await settleQueuedWithdrawals();
  //     toast.success("Settle complete", {
  //       description: `${result.settled_count} settled across ${result.batches} batch(es) (${result.status})`,
  //     });
  //     // if (onSettle) {
  //     //   await onSettle();
  //     // }
  //   } catch (err) {
  //     toast.error("Settle failed", { description: err.message });
  //   } finally {
  //     setLocalSettling(false);
  //   }
  // };

  return (
    <Button
      size="lg"
      disabled={settling || loading}
      onClick={onSettle}
      className="ml-2 sm:ml-0"
    >
      {settling ? (
        <span className="flex items-center gap-2">
          <RefreshCw className="animate-spin" size={16} />
          Settling...
        </span>
      ) : (
        <>
          <RefreshCw size={18} /> Settle Queued Withdrawals
        </>
      )}
    </Button>
  );
}
