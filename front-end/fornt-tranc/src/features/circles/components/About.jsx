import { Link } from "react-router-dom";

const steps = [
  { title: "Form a circle", text: "Set the amount, the payment period and the number of members and rounds." },
  { title: "Everyone contributes", text: "Each period, every member puts in the agreed amount." },
  { title: "One member takes the pot", text: "Each round the full pot goes to one member, until all have had a turn." },
];

const extras = [
  { title: "Wallet", text: "Contributions and payouts in one place." },
  { title: "Loans", text: "Micro-loans when you need more than a turn." },
  { title: "Pool", text: "Lend and borrow beyond your circle." },
  { title: "Analytics", text: "See how your savings are going." },
];

export default function About() {
  return (
    <div className="flex flex-col gap-8 md:px-8 md:py-4">
      <section>
        <p className="text-xs font-semibold uppercase tracking-[0.12em] text-blue-400">
          About Trust Circles
        </p>
        <h3 className="mt-2 mb-4 text-3xl font-bold leading-tight text-white md:text-4xl">
          Save together. Reach further.
        </h3>
        <p className="max-w-3xl text-[17px] leading-relaxed text-slate-300">
          A trust circle is a small group of people who commit to the same amount
          on the same schedule. Each round everyone puts in, and one member takes
          home the whole pot, until every member has had a turn. No bank in the
          middle, just people who trust each other keeping a promise. A wedding, a
          school year, stock for your shop or a safety cushion: a goal that is too
          big to save alone becomes a date on the calendar.
        </p>
      </section>

      <section className="grid gap-4 md:grid-cols-3">
        {steps.map((s, i) => (
          <div key={s.title} className="rounded-xl border border-border bg-background p-5">
            <div className="flex h-7 w-7 items-center justify-center rounded-full bg-blue-700 text-[13px] font-semibold text-white">
              {i + 1}
            </div>
            <h4 className="mt-3.5 font-semibold text-white">{s.title}</h4>
            <p className="mt-1.5 text-sm leading-relaxed text-gray-400">{s.text}</p>
          </div>
        ))}
      </section>

      <section>
        <h4 className="mb-3.5 text-lg font-semibold text-white">More than a circle</h4>
        <div className="grid gap-4 md:grid-cols-4">
          {extras.map((e) => (
            <p key={e.title} className="text-sm leading-relaxed text-gray-400">
              <b className="font-semibold text-white">{e.title}</b>
              <br />
              {e.text}
            </p>
          ))}
        </div>
      </section>

      <div>
        <Link
          to="/circles/create"
          className="inline-block rounded-lg bg-primary px-5 py-3 text-sm font-semibold text-white transition hover:bg-blue-600"
        >
          Create your first circle
        </Link>
      </div>
    </div>
  );
}