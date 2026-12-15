import { CircleDollarSign, Handshake, PiggyBank, Wallet } from "lucide-react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "@/features/auth/hooks/useAuth";

const dashboardDetails = [
  ["cash-detail", "Pool available cash", "Cash currently available in the shared pool. Active principal is the amount still outstanding on active loans."],
  ["wallet-detail", "Wallet balance", "Funds available in your wallet. Active contributions are funds committed to the pool, and queued withdrawals are requests awaiting settlement."],
  ["balance-detail", "Balance breakdown", "The ring chart shows how your funds are split between available, active, and queued balances."],
  ["activity-detail", "Seven-day activity", "The pool chart tracks contributions and withdrawals. The wallet chart tracks top-ups and transfers."],
];

const previews = [
  ["pool", "Lending pool", "Available cash shows what’s in the pool. Active principal shows what remains outstanding on active loans."],
  ["wallet", "Wallet and contributions", "See what’s available to spend and review how top-ups and contributions affect your balance."],
  ["queue", "Withdrawal queue", "When a withdrawal is queued, it waits for settlement. The pool admin view lists the requests waiting to be processed."],
  ["chat", "Trust Circle chat", "Coordinate contributions with your circle through live messages and scroll back to earlier conversations."],
];

const features = [
  {
    title: "Loans",
    icon: CircleDollarSign,
    description: "Member loans draw from the shared pool. Active principal on the dashboard shows how much principal remains outstanding.",
  },
  {
    title: "Lending pool",
    icon: PiggyBank,
    description: "The pool combines member contributions. Its available cash is shown separately from the principal already committed to active loans.",
  },
  {
    title: "Contributions",
    icon: Wallet,
    description: "Contribute funds from your wallet to the pool. Track your active contributions and any queued withdrawals from your dashboard.",
  },
];

export default function LandingPage() {
  const { isAuthenticated, isLoading } = useAuth();

  if (isLoading) {
    return <div role="status" className="p-6 text-muted-foreground">Loading your account…</div>;
  }
  if (isAuthenticated) return <Navigate to="/data" replace />;

  return (
    <div className="mx-auto max-w-6xl px-5 py-8 text-foreground sm:px-8 sm:py-10">
      <section className="relative isolate overflow-hidden rounded-2xl border border-border bg-surface px-6 py-8 sm:px-9 sm:py-11">
        <div aria-hidden="true" className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_top_right,_#172e51,_transparent_65%)]" />
        <h1 className="max-w-2xl text-3xl font-semibold leading-tight tracking-tight text-white sm:text-4xl">
          Contribute to the pool.<br className="hidden sm:block" /> <span className="text-blue-300">Help fund member loans.</span>
        </h1>
        <p className="mt-4 max-w-xl leading-relaxed text-slate-300">
          MicroLend connects member contributions with community lending through a shared pool.
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          {!isAuthenticated && (
            <Link
              to="/login"
              className="rounded-lg bg-blue-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-blue-500"
            >
              Sign In
            </Link>
          )}
          <a href="#lending-features" className="rounded-lg bg-white/5 px-4 py-2.5 text-sm font-semibold text-slate-200 hover:bg-white/10">
            Explore lending
          </a>
        </div>
      </section>

      <section id="lending-features" className="mt-8 scroll-mt-6" aria-labelledby="lending-heading">
        <h2 id="lending-heading" className="text-xl font-semibold text-white">How MicroLend works</h2>
        <ul className="mt-4 grid gap-3 lg:grid-cols-3">
          {features.map(({ title, icon: Icon, description }) => (
            <li key={title} className="rounded-xl border border-border bg-surface p-5">
              <Icon size={22} aria-hidden="true" className="text-blue-300" />
              <h3 className="mt-3 font-semibold text-white">{title}</h3>
              <p className="mt-2 leading-relaxed text-slate-400">{description}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="mt-9" aria-labelledby="previews-heading">
        <h2 id="previews-heading" className="text-xl font-semibold text-white">Explore the app</h2>
        <p className="mt-2 text-slate-400">Illustrated examples of the pool, wallet, withdrawal queue, and circle chat.</p>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          {previews.map(([image, title, description]) => (
            <figure key={image} className="overflow-hidden rounded-2xl border border-border bg-surface">
              <img src={`/previews/${image}.svg`} alt={`Illustrative preview of ${title}`} width="560" height="340" loading="lazy" className="block h-auto w-full" />
              <figcaption className="px-5 py-4">
                <h3 className="font-semibold text-white">{title}</h3>
                <p className="mt-1 leading-relaxed text-slate-400">{description}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      <section className="mt-9" aria-labelledby="dashboard-heading">
        <h2 id="dashboard-heading" className="text-xl font-semibold text-white">A look at your dashboard</h2>
        <p className="mt-2 text-slate-400">See what’s available in the shared pool and where your own funds are.</p>
        <figure className="mt-4 overflow-hidden rounded-2xl border border-border bg-surface">
          <img
            src="/dashboard-preview.png"
            alt="MicroLend dashboard showing pool cash and active principal, wallet balances, a balance breakdown chart, and two seven-day activity charts."
            loading="lazy"
            className="block h-auto w-full bg-background"
          />
          <figcaption className="px-4 py-3 text-sm text-muted-foreground">Example dashboard with illustrative MLC balances and activity.</figcaption>
        </figure>
        <dl className="mt-3 grid gap-3 sm:grid-cols-2">
          {dashboardDetails.map(([image, label, description]) => (
            <div key={label} className="overflow-hidden rounded-xl bg-surface">
              <dt className="px-5 pt-4 font-semibold text-white">{label}</dt>
              <dd className="mt-3">
                <img
                  src={`/previews/${image}.svg`}
                  alt={`Illustrated dashboard example for ${label}`}
                  width="560"
                  height="250"
                  loading="lazy"
                  className="block h-auto w-full"
                />
                <p className="px-5 py-4 leading-relaxed text-slate-400">{description}</p>
              </dd>
            </div>
          ))}
        </dl>
      </section>

      <section className="mt-8 grid items-center gap-5 rounded-xl border border-border bg-surface p-5 sm:grid-cols-2" aria-labelledby="circles-heading">
        <div>
          <Handshake size={22} className="mb-3 text-blue-300" aria-hidden="true" />
          <h2 id="circles-heading" className="font-semibold text-white">Trust Circles</h2>
          <p className="mt-1 leading-relaxed text-slate-400">
            Create a savings group or join one by invite code. Members contribute on a shared schedule, take turns receiving the pot, and coordinate in the circle chat.
          </p>
        </div>
        <img
          src="/previews/circle-flow.svg"
          alt="Trust Circle illustrated in four steps: join with an invite code, contribute on schedule, take turns receiving the payout, and coordinate in chat."
          width="560"
          height="250"
          loading="lazy"
          className="block h-auto w-full rounded-xl"
        />
      </section>
    </div>
  );
}
