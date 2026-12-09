import { TERMS } from "./circleTerms";

export default function TermsView() {
  return (
    <section aria-labelledby="circle-terms-heading" className="space-y-5 rounded-lg border border-border bg-background p-4 sm:p-5">
      <div>
        <h3 id="circle-terms-heading" className="text-lg font-semibold text-white">Policy and terms</h3>
        <p className="mt-1 text-sm text-gray-400">Please read these before creating a circle.</p>
      </div>

      {TERMS.map(({ title, text }) => (
        <section key={title}>
          <h4 className="font-semibold text-white">{title}</h4>
          <p className="mt-1 text-sm leading-relaxed text-gray-400">{text}</p>
        </section>
      ))}
    </section>
  );
}
