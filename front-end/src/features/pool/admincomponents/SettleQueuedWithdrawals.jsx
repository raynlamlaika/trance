import { Button } from "@/components/ui/button";
import { RefreshCw } from "lucide-react";

export default function SettleQueuedWithdrawals({ settling, loading, onSettle }) {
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
