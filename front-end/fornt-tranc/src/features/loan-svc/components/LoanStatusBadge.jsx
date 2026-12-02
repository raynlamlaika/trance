import { cn } from "@/lib/utils";

const STATUS_STYLES = {
  APPROVED: "bg-gray-500/10 text-gray-400 border-gray-500/20",
  REPAYING: "bg-blue-500/10 text-blue-400 border-blue-500/20",
  OVERDUE: "bg-yellow-500/10 text-yellow-400 border-yellow-500/20",
  COMPLETED: "bg-green-500/10 text-green-400 border-green-500/20",
  REJECTED: "bg-red-500/10 text-red-400 border-red-500/20",
  DEFAULTED: "bg-red-500/10 text-red-400 border-red-500/20",
};

export default function LoanStatusBadge({ status }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0",
        STATUS_STYLES[status] ?? "text-gray-400 border-border"
      )}
    >
      {status}
    </span>
  );
}