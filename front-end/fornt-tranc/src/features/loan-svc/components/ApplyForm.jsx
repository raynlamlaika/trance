    import { useState } from "react";
    import { toast } from "sonner";
    import { Button } from "@/components/ui/button";
    import { Input } from "@/components/ui/input";
    import { useAuth } from "@/features/auth/hooks/useAuth";
    import { applyForLoan } from "../loan";
    import { createIdem } from "@/lib/idem";
    import LoanTermsView from "./LoanTermsView";

    const DEFAULT_INSTALLMENTS = [3, 6, 12];

    export default function ApplyForm({ eligibility, onSuccess }) {
      const { accessToken } = useAuth();

      const [amount, setAmount] = useState("");
      const [installments, setInstallments] = useState(DEFAULT_INSTALLMENTS[0]);
      const [purpose, setPurpose] = useState("");
      const [loading, setLoading] = useState(false);
      const [idempotencyKey, setIdempotencyKey] = useState(() => createIdem());
      const [agreed, setAgreed] = useState(false);
      const [view, setView] = useState("form"); // "form" | "terms"

      const options = eligibility?.installment_options ?? DEFAULT_INSTALLMENTS;
      const eligible = eligibility?.eligible === true;
      const disabled = loading || !eligible;

      async function handleSubmit(event) {
        event.preventDefault();
        if (disabled || !agreed) return;

        setLoading(true);

        try {
          const loan = await applyForLoan(accessToken, {
            amount,
            installments,
            purpose,
            idempotencyKey,
          });

          if (loan.status === "REJECTED") {
            toast.error("Loan request rejected", {
              description: loan.rejection_reason,
            });
          } else {
            toast.success(`Loan of ${Number(loan.amount).toFixed(2)} MLC approved`, {
              description: `Repaid in ${loan.installments_count} monthly installments.`,
            });
          }

          setAmount("");
          setPurpose("");
          setAgreed(false);
          setIdempotencyKey(createIdem());
          onSuccess?.();
        } catch (error) {
          if (error.message.startsWith("Duplicate idempotency key")) {
            toast.info("This request was already processed", {
              description: "Check your loans below.",
            });
            setAmount("");
            setPurpose("");
            setAgreed(false);
            setIdempotencyKey(createIdem());
            onSuccess?.();
            return;
          }

          toast.error("Loan request failed", { description: error.message });
        } finally {
          setLoading(false);
        }
      }

      if (view === "terms") {
        return (
          <LoanTermsView
            onBack={() => setView("form")}
            onAccept={() => {
              setAgreed(true);
              setView("form");
            }}
          />
        );
      }

      return (
        <form
          onSubmit={handleSubmit}
          className="bg-surface border border-border rounded-xl p-4 sm:p-6 flex flex-col gap-4"
        >
          <h3 className="text-lg font-semibold text-white">Apply for a loan</h3>
          <p className="text-sm text-gray-400">
            Interest-free. Repaid in equal monthly installments.
          </p>

          <div className="grid gap-4 sm:grid-cols-2">
            <label className="flex flex-col gap-1 text-sm text-gray-400">
              Amount (MLC)
              <Input
                type="number"
                min={installments}
                max={eligible ? eligibility.max_amount : undefined}
                step="0.01"
                placeholder="Amount in MLC"
                value={amount}
                onChange={(event) => setAmount(event.target.value)}
                required
                disabled={disabled}
              />
            </label>

            <label className="flex flex-col gap-1 text-sm text-gray-400">
              Repay over
              <select
                className="h-8 w-full rounded-lg border border-border bg-background px-2.5 text-sm text-white disabled:opacity-50"
                value={installments}
                onChange={(event) => setInstallments(Number(event.target.value))}
                disabled={disabled}
              >
                {options.map((count) => (
                  <option key={count} value={count}>
                    {count} months
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="flex flex-col gap-1 text-sm text-gray-400">
            Purpose (optional)
            <Input
              type="text"
              maxLength={255}
              placeholder="What is the loan for?"
              value={purpose}
              onChange={(event) => setPurpose(event.target.value)}
              disabled={disabled}
            />
          </label>

          {!eligible && (
            <p className="text-sm text-gray-500">
              You can apply once you are eligible.
            </p>
          )}

          <div className="flex items-start gap-2">
            <input
              id="loan-agreed"
              type="checkbox"
              checked={agreed}
              onChange={(event) => setAgreed(event.target.checked)}
              disabled={disabled}
              className="mt-0.5 size-4 accent-primary"
            />
            <label htmlFor="loan-agreed" className="text-sm text-gray-300 leading-snug">
              I agree to the{" "}
              <button
                type="button"
                onClick={() => setView("terms")}
                className="text-primary underline underline-offset-2"
              >
                policy and terms
              </button>
            </label>
          </div>

          <Button type="submit" disabled={disabled || amount === "" || !agreed}>
            {loading ? "Processing…" : "Apply"}
          </Button>
        </form>
      );
    }