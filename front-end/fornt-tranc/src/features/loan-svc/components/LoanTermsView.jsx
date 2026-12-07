import { ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { LOAN_TERMS } from "./loanTerms";

export default function LoanTermsView({ onBack, onAccept }) {
  return (
    <div className="bg-surface border border-border rounded-xl p-4 sm:p-6 space-y-6">
      <div>
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onBack}
          className="-ml-2 mb-3 text-gray-400"
        >
          <ArrowLeft /> Back to the form
        </Button>
        <h3 className="text-xl font-semibold text-white">Policy and terms</h3>
        <p className="mt-1 text-sm text-gray-400">
          Please read these before applying for a loan.
        </p>
      </div>
      <div className="max-h-[420px] space-y-5 overflow-y-auto rounded-lg border border-border bg-background p-5">
        {LOAN_TERMS.map((t) => (
          <section key={t.title}>
            <h4 className="font-semibold text-white">{t.title}</h4>
            <p className="mt-1 text-sm leading-relaxed text-gray-400">
              {t.text}
            </p>
          </section>
        ))}
      </div>
      <div className="flex justify-end gap-3">
        <Button type="button" variant="outline" size="lg" onClick={onBack}>
          Back
        </Button>
        <Button type="button" size="lg" onClick={onAccept}>
          I agree
        </Button>
      </div>
    </div>
  );
}