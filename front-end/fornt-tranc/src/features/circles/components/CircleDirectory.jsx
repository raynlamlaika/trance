import { useState } from "react";
import { ChevronRight, RotateCcw, Search } from "lucide-react";
import { Link } from "react-router-dom";
import { statusLabel } from "./CircleApi.jsx";

const PAGE_SIZE = 8;
const byName = new Intl.Collator(undefined, { sensitivity: "base", numeric: true });
const sortCircles = {
  newest: (a, b) => b.id - a.id,
  oldest: (a, b) => a.id - b.id,
  ascending: (a, b) => byName.compare(a.name, b.name) || b.id - a.id,
  descending: (a, b) => byName.compare(b.name, a.name) || b.id - a.id,
};

const controlClass = "rounded-xl border border-border bg-background px-3 py-2.5 text-sm text-foreground";
const buttonClass = "inline-flex items-center gap-2 rounded-xl border border-border px-3 py-2.5 text-sm text-foreground hover:bg-muted disabled:opacity-40 disabled:hover:bg-transparent";

export default function CircleDirectory({ circles, userId }) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState("newest");
  const [status, setStatus] = useState("");
  const [page, setPage] = useState(1);
  const search = query.trim().toLocaleLowerCase();
  const matchingCircles = circles
    .filter((circle) => (!status || circle.status === status) && circle.name.toLocaleLowerCase().includes(search))
    .sort(sortCircles[sort]);
  const pageCount = Math.max(1, Math.ceil(matchingCircles.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount);
  const start = (currentPage - 1) * PAGE_SIZE;
  const visibleCircles = matchingCircles.slice(start, start + PAGE_SIZE);

  function reset() {
    setQuery("");
    setStatus("");
    setSort("newest");
    setPage(1);
  }

  return (
    <section aria-labelledby="circle-directory-title" className="mx-auto w-full max-w-5xl space-y-4">
      <h1 id="circle-directory-title" className="text-lg font-semibold text-foreground">My circles</h1>
      <div className="flex flex-wrap items-center gap-2">
        <label className="relative min-w-0 basis-full sm:flex-1">
          <Search size={16} aria-hidden="true" className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <input
            type="search"
            aria-label="Search circles by name"
            placeholder="Search circles"
            className={`${controlClass} w-full pl-9`}
            value={query}
            onChange={(event) => { setQuery(event.target.value); setPage(1); }}
          />
        </label>
        <select aria-label="Filter by circle status" className={controlClass} value={status} onChange={(event) => { setStatus(event.target.value); setPage(1); }}>
          <option value="">All statuses</option>
          <option value="OPEN">Open</option>
          <option value="ACTIVE">Active</option>
          <option value="CLOSED">Closed</option>
        </select>
        <select aria-label="Sort circles" className={controlClass} value={sort} onChange={(event) => { setSort(event.target.value); setPage(1); }}>
          <option value="newest">Newest first</option>
          <option value="oldest">Oldest first</option>
          <option value="ascending">Name A–Z</option>
          <option value="descending">Name Z–A</option>
        </select>
        <button type="button" className={buttonClass} onClick={reset} disabled={!query && !status && sort === "newest" && currentPage === 1}>
          <RotateCcw size={14} aria-hidden="true" />
          Reset
        </button>
      </div>

      {visibleCircles.length ? (
        <ul className="space-y-2">
          {visibleCircles.map((circle) => (
            <li key={circle.id}>
              <Link
                to={`/circles/chats?circleId=${circle.id}`}
                className="flex items-center gap-3 rounded-xl border border-border bg-background px-4 py-3 text-foreground hover:bg-muted"
              >
                <span aria-hidden="true" className="grid size-9 shrink-0 place-items-center rounded-lg bg-primary/15 text-sm font-semibold text-primary">
                  {circle.name.trim().slice(0, 2).toUpperCase()}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-medium">{circle.name}</span>
                  <span className="block text-xs text-muted-foreground">
                    {String(circle.creatorId) === String(userId) ? "Admin" : "Member"} · {circle.members?.length ?? 0} members
                  </span>
                </span>
                <span className="shrink-0 text-xs text-muted-foreground">{statusLabel(circle.status)}</span>
                <ChevronRight size={16} aria-hidden="true" className="shrink-0 text-muted-foreground" />
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <p className="rounded-xl border border-border p-6 text-center text-sm text-muted-foreground">
          {circles.length ? "No circles match your search and filters." : "Create or join a circle to see it here."}
        </p>
      )}

      {pageCount > 1 && (
        <nav aria-label="Circle pages" className="flex flex-wrap items-center justify-between gap-2">
          <button type="button" className={buttonClass} disabled={currentPage === 1} onClick={() => setPage(currentPage - 1)}>Previous</button>
          <span role="status" className="text-sm text-muted-foreground">Page {currentPage} of {pageCount}</span>
          <button type="button" className={buttonClass} disabled={currentPage === pageCount} onClick={() => setPage(currentPage + 1)}>Next</button>
        </nav>
      )}
    </section>
  );
}
