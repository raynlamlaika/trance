import { Link } from "react-router-dom";

export default function LegalPage({ title, updated, intro, sections, otherLink }) {
  return (
    <article className="mx-auto max-w-3xl px-5 py-8 text-foreground sm:px-8 sm:py-10">
      <header className="border-b border-border pb-6">
        <h1 className="text-3xl font-semibold tracking-tight text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-400">
          Last updated: <time dateTime={updated}>{new Date(updated).toLocaleDateString("en-GB", { dateStyle: "long" })}</time>
        </p>
        <p className="mt-4 leading-relaxed text-slate-300">{intro}</p>
      </header>

      <nav aria-label="On this page" className="mt-6 rounded-xl border border-border bg-surface p-5">
        <h2 className="text-sm font-semibold text-white">On this page</h2>
        <ol className="mt-3 space-y-1.5 text-sm">
          {sections.map(({ id, title }) => (
            <li key={id}><a href={`#${id}`} className="text-blue-300 hover:underline">{title}</a></li>
          ))}
        </ol>
      </nav>

      {sections.map(({ id, title, lead, paragraphs = [], items = [] }) => (
        <section key={id} id={id} aria-labelledby={`${id}-h`} className="mt-8 scroll-mt-6">
          <h2 id={`${id}-h`} className="text-xl font-semibold text-white">{title}</h2>
          {lead && <p className="mt-3 leading-relaxed text-slate-400">{lead}</p>}
          {items.length > 0 && (
            <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed text-slate-400">
              {items.map((item) => <li key={item}>{item}</li>)}
            </ul>
          )}
          {paragraphs.map((p) => <p key={p} className="mt-3 leading-relaxed text-slate-400">{p}</p>)}
        </section>
      ))}

      <p className="mt-10 border-t border-border pt-6 text-sm text-slate-400">
        See also: <Link to={otherLink.to} className="text-blue-300 hover:underline">{otherLink.label}</Link>
      </p>
    </article>
  );
}