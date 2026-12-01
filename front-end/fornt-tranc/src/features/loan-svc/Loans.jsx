import { useEffect, useState } from "react";
import { useAuth } from "@/features/auth/hooks/useAuth";
import { getEligibility, getLoans } from "./loan";

export default function Loans() {
  const { accessToken } = useAuth();

  const [eligibility, setEligibility] = useState(null);
  const [eligibilityError, setEligibilityError] = useState(null);
  const [loans, setLoans] = useState([]);
  const [loansError, setLoansError] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;

    async function loadData() {
      setLoading(true);

      const [eligibilityResult, loansResult] = await Promise.allSettled([
        getEligibility(accessToken),
        getLoans(accessToken),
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
        setLoans(loansResult.value);
        setLoansError(null);
      } else {
        setLoans([]);
        setLoansError(loansResult.reason.message);
      }

      setLoading(false);
    }

    loadData();

    return () => {
      cancelled = true;
    };
  }, [accessToken]);

  return (
    <div className="p-4 sm:p-6 lg:p-8 flex flex-col gap-4 sm:gap-6">
      <h2 className="text-xl font-bold text-white sm:text-2xl">Loans</h2>

      <section className="bg-surface border border-border rounded-xl p-4 sm:p-6">
        <h3 className="text-lg font-semibold text-white">Eligibility</h3>
        {loading ? (
          <p className="mt-2 text-sm text-gray-400">Loading…</p>
        ) : eligibilityError ? (
          <p className="mt-2 text-sm text-red-400">{eligibilityError}</p>
        ) : (
          <p className="mt-2 text-sm text-gray-400">
            Eligible: {eligibility?.eligible ? "yes" : "no"}
          </p>
        )}
      </section>

      <section className="bg-surface border border-border rounded-xl p-4 sm:p-6">
        <h3 className="text-lg font-semibold text-white">My loans</h3>
        {loading ? (
          <p className="mt-2 text-sm text-gray-400">Loading…</p>
        ) : loansError ? (
          <p className="mt-2 text-sm text-red-400">{loansError}</p>
        ) : (
          <p className="mt-2 text-sm text-gray-400">{loans.length} loans</p>
        )}
      </section>
    </div>
  );
}