import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { cn } from "@/lib/utils";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
} from "@/components/ui/select";
import ContributeForm from "@/features/pool/components/ContributeForm";
import { getContributions } from "../pool";

const PAGE_SIZE = 10;

const CONTRIB_STATUS_STYLES = {
  ACTIVE: "bg-green-500/10 text-green-400 border-green-500/20",
  WITHDRAWN: "bg-gray-500/10 text-gray-400 border-gray-500/20",
};

const CONTRIB_TYPE_OPTIONS = ["ALL", "ACTIVE", "WITHDRAWN"];

function formatDate(isoString) {
  return new Date(isoString).toLocaleString();
}

function formatAmount(minor) {
  return `${Number(minor).toFixed(2)} MLC`;
}

function FilterSortRow({
  typeFilter,
  sortDir,
  onTypeChange,
  onSortDir,
}) {
  return (
    <div className="flex flex-wrap items-center gap-3 sm:gap-4 border-b border-border pb-2 mb-4">
      <Select value={typeFilter} onValueChange={onTypeChange}>
        <SelectTrigger className="w-[150px]">
          <SelectValue placeholder="Type" />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup className="bg-background">
            {CONTRIB_TYPE_OPTIONS.map((item) => (
              <SelectItem key={item} value={item} className="hover:bg-slate-600">
                {item}
              </SelectItem>
            ))}
          </SelectGroup>
        </SelectContent>
      </Select>
      <Select value={sortDir} onValueChange={onSortDir}>
        <SelectTrigger className="w-[120px]">
          <SelectValue placeholder={sortDir === "DESC" ? "Newest" : "Oldest"} />
        </SelectTrigger>
        <SelectContent>
          <SelectGroup className="bg-background">
            <SelectItem value="DESC">Newest first</SelectItem>
            <SelectItem value="ASC">Oldest first</SelectItem>
          </SelectGroup>
        </SelectContent>
      </Select>
    </div>
  );
}

export default function ContributionHistory({
  isFrozen = false,
  onContributionSuccess,
}) {
  const [contributions, setContributions] = useState([]);
  const [contribPage, setContribPage] = useState(0);
  const [contribTypeFilter, setContribTypeFilter] = useState("ALL");
  const [contribSortDir, setContribSortDir] = useState("DESC");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showContributeDialog, setShowContributeDialog] = useState(false);

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getContributions(
          contribPage * PAGE_SIZE,
          PAGE_SIZE,
          contribTypeFilter,
          contribSortDir,
        );
        if (!cancelled) setContributions(data);
      } catch (err) {
        setError(err.message);
      } finally {
        if (!cancelled) setLoading(false);
      }
    })();
    return () => { cancelled = true; };
  }, [contribPage, contribTypeFilter, contribSortDir]);

  const handleContributeSuccess = (data) => {
    setShowContributeDialog(false);
    onContributionSuccess?.(data);
    (async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await getContributions(
          contribPage * PAGE_SIZE,
          PAGE_SIZE,
          contribTypeFilter,
          contribSortDir,
        );
        setContributions(data);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    })();
  };

  const hasNextContrib = contributions.length === PAGE_SIZE;

  return (
    <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4 xl:w-1/2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h3 className="text-lg font-semibold text-white">Contributions</h3>
        <Button
          size="lg"
          variant="default"
          disabled={isFrozen || loading}
          className="ml-2"
          onClick={() => setShowContributeDialog(true)}
        >
          Contribute
        </Button>

        {showContributeDialog && (
            <ContributeForm
                onSuccess={handleContributeSuccess}
                frozen={isFrozen}
                setShowContributeDialog={setShowContributeDialog}
              />
          // <div
          //   onClick={() => setShowContributeDialog(false)}
          //   className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 backdrop-blur-sm"
          // >
          //   <div
          //     onClick={(e) => e.stopPropagation()}
          //     className="relative w-full max-w-sm rounded-xl border border-gray-700 bg-gray-900 p-6 shadow-2xl"
          //   >
          //     <button
          //       onClick={() => setShowContributeDialog(false)}
          //       className="absolute right-3 top-3 rounded-lg p-1.5 text-gray-400 hover:bg-gray-700 hover:text-white"
          //       aria-label="Close"
          //     >
          //       ✕
          //     </button>
          //     <h3 className="mb-4 text-lg font-semibold text-white">Contribute to pool</h3>
          //     <ContributeForm
          //       onSuccess={handleContributeSuccess}
          //       frozen={isFrozen}
          //     />
          //   </div>
          // </div>
        )}
      </div>

      <FilterSortRow
        typeFilter={contribTypeFilter}
        sortDir={contribSortDir}
        onTypeChange={setContribTypeFilter}
        onSortDir={setContribSortDir}
      />

      {loading && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}

      {!loading && error && <p className="text-sm text-red-400">{error}</p>}

      {!loading && !error && contributions.length === 0 && (
        <p className="text-sm text-gray-400">
          No contributions match your filter. Contribute above to join the pool.
        </p>
      )}

      {!loading && !error && contributions.length > 0 && (
        <ul className="flex flex-col gap-2">
          {contributions.map((c) => (
            <li
              key={c.id}
              className="flex items-center justify-between gap-3 px-4 py-3 rounded-lg border border-border bg-background"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={cn(
                    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-medium shrink-0",
                    CONTRIB_STATUS_STYLES[c.status] ?? "text-gray-400 border-border"
                  )}
                >
                  {c.status}
                </span>
                <span className="text-xs text-gray-500 truncate">
                  {formatDate(c.created_at)}
                </span>
              </div>
              <span className="text-sm font-semibold text-white shrink-0">
                {formatAmount(c.amount_minor)}
              </span>
            </li>
          ))}
        </ul>
      )}

      <div className="flex items-center justify-between">
        <Button
          variant="outline"
          size="sm"
          disabled={contribPage === 0 || loading}
          onClick={() => setContribPage((p) => p - 1)}
        >
          Previous
        </Button>
        <span className="text-xs text-gray-500">Page {contribPage + 1}</span>
        <Button
          variant="outline"
          size="sm"
          disabled={!hasNextContrib || loading}
          onClick={() => setContribPage((p) => p + 1)}
        >
          Next
        </Button>
      </div>
    </div>
  );
}
