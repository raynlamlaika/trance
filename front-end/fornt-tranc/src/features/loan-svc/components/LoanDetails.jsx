import { useEffect, useState } from "react";
import { getLoan } from "../loan";

function formatDate(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString();
}

function formatAmount(value) {
  return `${Number(value).toFixed(2)} MLC`;
}

export default function LoanDetails({ loanId, accessToken }) {
  const [loan, setLoan] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadLoan() {
      setLoading(true);
      setError(null);

      try {
        const result = await getLoan(accessToken, loanId);
        if (!cancelled) setLoan(result);
      } catch (error) {
        if (!cancelled) setError(error.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    loadLoan();

    return () => {
      cancelled = true;
    };
  }, [accessToken, loanId]);

  if (loading) {
    return <p className="mt-3 text-sm text-gray-400">Loading details…</p>;
  }

  if (error) {
    return <p className="mt-3 text-sm text-red-400">{error}</p>;
  }

  if (!loan) return null;

  return (
    <div className="mt-4 border-t border-border pt-4">
      <div className="grid gap-2 text-sm text-gray-400 sm:grid-cols-2">
        <p>Total paid: {formatAmount(loan.total_paid)}</p>
        {loan.remaining !== null && (
          <p>Remaining: {formatAmount(loan.remaining)}</p>
        )}
        {loan.purpose && <p>Purpose: {loan.purpose}</p>}
        {loan.rejection_reason && (
          <p className="text-red-400">Reason: {loan.rejection_reason}</p>
        )}
      </div>

      <h4 className="mt-4 font-medium text-white">Installment schedule</h4>

      {loan.schedule.length === 0 ? (
        <p className="mt-2 text-sm text-gray-400">
          No repayment schedule is available for this loan.
        </p>
      ) : (
        <ul className="mt-2 flex flex-col gap-2">
          {loan.schedule.map((installment) => (
            <li
              key={installment.installment_no}
              className="flex flex-col gap-1 rounded-lg border border-border bg-surface p-3 text-sm sm:flex-row sm:items-center sm:justify-between"
            >
              <span className="text-white">
                Installment {installment.installment_no + 1}:{" "}
                {formatAmount(installment.amount)}
              </span>
              <span className="text-gray-400">
                Due {formatDate(installment.due_at)}
                {installment.paid && installment.paid_at
                  ? ` · Paid ${formatDate(installment.paid_at)}`
                  : ""}
              </span>
              <span
                className={
                  installment.paid ? "text-green-400" : "text-yellow-400"
                }
              >
                {installment.paid ? "Paid" : "Unpaid"}
              </span>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}