import { AlertCircle, CheckCircle } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

function formatAmount(value) {
  return `${Number(value ?? 0).toFixed(2)} MLC`;
}

export default function EligibilityCard({ eligibility, loading, error }) {
  if (loading) {
    return <Skeleton className="h-28 w-full" />;
  }

  if (error) {
    return (
      <div className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-3">
        <p className="text-sm font-medium text-red-400">
          Could not check eligibility
        </p>
        <p className="text-sm text-gray-400">{error}</p>
      </div>
    );
  }

  if (!eligibility) {
    return null;
  }

  const stats = [
    { label: "Max amount", value: formatAmount(eligibility.max_amount) },
    {
      label: "Your contributions",
      value: formatAmount(eligibility.total_contributions),
    },
    {
      label: "Member for",
      value:
        eligibility.membership_days === null
          ? "—"
          : `${eligibility.membership_days} days`,
    },
  ];

  return (
    <div className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-4">
      {eligibility.eligible ? (
        <div className="flex items-center gap-2 text-green-400">
          <CheckCircle size={20} />
          <h3 className="text-lg font-semibold">Eligible for a loan</h3>
        </div>
      ) : (
        <div className="flex flex-col gap-2">
          <div className="flex items-center gap-2 text-yellow-400">
            <AlertCircle size={20} />
            <h3 className="text-lg font-semibold">Not eligible yet</h3>
          </div>

          <ul className="list-disc pl-5 text-sm text-gray-400 flex flex-col gap-1">
            {eligibility.reasons.map((reason) => (
              <li key={reason}>{reason}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-3 sm:grid-cols-3">
        {stats.map((stat) => (
          <div
            key={stat.label}
            className="rounded-lg border border-border bg-background px-4 py-3 flex flex-col gap-1"
          >
            <span className="text-xs text-gray-500">{stat.label}</span>
            <span className="text-sm font-semibold text-white">
              {stat.value}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}