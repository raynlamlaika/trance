import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getEligibility, getLoans } from "./loan";
import EligibilityCard from "./components/EligibilityCard";
import ApplyForm from "./components/ApplyForm";
import LoanStatusBadge from "./components/LoanStatusBadge";
import LoanDetails from "./components/LoanDetails";

const PAGE_SIZE = 10;

export default function Loans() {
  const { accessToken } = useAuth();

  const [eligibility, setEligibility] = useState(null);
  const [eligibilityError, setEligibilityError] = useState(null);
  const [loans, setLoans] = useState([]);
  const [loansError, setLoansError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(0);
  const [hasNextPage, setHasNextPage] = useState(false);
  const [reloadCount, setReloadCount] = useState(0);
  const [selectedLoanId, setSelectedLoanId] = useState(null);

  function loadLoans() {
    setPage(0);
    setReloadCount((count) => count + 1);
  }

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);

      const [eligibilityResult, loansResult] = await Promise.allSettled([
        getEligibility(accessToken),
        getLoans(accessToken, page * PAGE_SIZE, PAGE_SIZE + 1),
      ]);

      if (cancelled) return;

      if (eligibilityResult.status === "fulfilled") {
        setEligibility(eligibilityResult.value);
        setEligibilityError(null);
      } else {
        setEligibility(null);
        setEligibilityError(eligibilityResult.reason.message);
      }

      if (loansResult.status === "fulfilled") {
        const results = loansResult.value;
        setLoans(results.slice(0, PAGE_SIZE));
        setHasNextPage(results.length > PAGE_SIZE);
        setLoansError(null);
      } else {
        setLoans([]);
        setHasNextPage(false);
        setLoansError(loansResult.reason.message);
      }

      setLoading(false);
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [accessToken, page, reloadCount]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-4 sm:gap-6">
      <h2 className="text-xl font-bold text-white sm:text-2xl">Loans</h2>

      <EligibilityCard
        eligibility={eligibility}
        loading={loading}
        error={eligibilityError}
      />

      <ApplyForm eligibility={eligibility} onSuccess={loadLoans} />

      <section className="bg-surface border border-border rounded-xl p-4 sm:p-6">
        <h3 className="text-lg font-semibold text-white">My loans</h3>

        {loading ? (
          <p className="mt-2 text-sm text-gray-400">Loading…</p>
        ) : loansError ? (
          <p className="mt-2 text-sm text-red-400">{loansError}</p>
        ) : loans.length === 0 ? (
          <p className="mt-2 text-sm text-gray-400">You have no loans yet.</p>
        ) : (
          <div className="mt-4 flex flex-col gap-3">
            {loans.map((loan) => {
                const detailsOpen = selectedLoanId === loan.id;
                          
                return (
                  <article
                    key={loan.id}
                    className="rounded-lg border border-border bg-background p-4"
                  >
                    <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                      <div>
                        <p className="font-medium text-white">
                          {Number(loan.amount).toFixed(2)} MLC
                        </p>
                        <p className="text-sm text-gray-400">
                          {loan.installments_paid} of {loan.installments_count} installments
                          paid
                        </p>
                      </div>
                
                      <div className="flex items-center gap-3">
                        <LoanStatusBadge status={loan.status} />
                        <button
                          type="button"
                          className="text-sm text-blue-400 hover:text-blue-300"
                          onClick={() =>
                            setSelectedLoanId(detailsOpen ? null : loan.id)
                          }
                        >
                          {detailsOpen ? "Hide details" : "View details"}
                        </button>
                      </div>
                    </div>
                        
                    {detailsOpen && (
                      <LoanDetails loanId={loan.id} accessToken={accessToken} />
                    )}
                  </article>
                );
              })}
          </div>
        )}

        {!loading && !loansError && (
          <div className="mt-4 flex items-center justify-between">
            <button
              type="button"
              className="rounded-lg border border-border px-3 py-2 text-sm text-white disabled:opacity-40"
              onClick={() => setPage((current) => current - 1)}
              disabled={page === 0}
            >
              Previous
            </button>

            <span className="text-sm text-gray-400">Page {page + 1}</span>

            <button
              type="button"
              className="rounded-lg border border-border px-3 py-2 text-sm text-white disabled:opacity-40"
              onClick={() => setPage((current) => current + 1)}
              disabled={!hasNextPage}
            >
              Next
            </button>
          </div>
        )}
      </section>
    </div>
  );
}