import { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
} from "@/components/ui/select";
import { History } from "lucide-react";
import { renderHistoryRow } from "../adminpool.jsx";
import { getAdminPoolHistory } from "../pool";

const PAGE_SIZE = 20;

const TYPE_OPTIONS = [
  "ALL",
  "CONTRIBUTION",
  "WITHDRAWAL",
  "DISBURSEMENT",
  "REPAYMENT",
];

export default function TransactionHistory() {
  const [page, setPage] = useState(0);
  const [sortDir, setSortDir] = useState("DESC");
  const [typeFilter, setTypeFilter] = useState("ALL");

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const load = async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await getAdminPoolHistory(
        page * PAGE_SIZE,
        PAGE_SIZE,
        sortDir,
        typeFilter
      );
      setItems(data || []);
    } catch (err) {
      setError(err.message);
      console.error("Failed to load pool history", err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    load();
  }, [page, sortDir, typeFilter]);

  const totalPages = Math.ceil(items.length / PAGE_SIZE) || 1;
  const paginated = items.slice(page * PAGE_SIZE, (page + 1) * PAGE_SIZE);

  return (
    <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <History size={18} className="mr-2" />
            Pool History
          </h3>
        </div>
        <div className="flex items-center gap-2">
          <Select value={typeFilter} onValueChange={setTypeFilter}>
            <SelectTrigger className="w-[130px]">
              <SelectValue
                placeholder={typeFilter === "ALL" ? "All types" : typeFilter}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup className="bg-background">
                {TYPE_OPTIONS.map((item) => (
                  <SelectItem key={item} value={item}>
                    {item}
                  </SelectItem>
                ))}
              </SelectGroup>
            </SelectContent>
          </Select>
          <Select value={sortDir} onValueChange={setSortDir}>
            <SelectTrigger className="w-[100px]">
              <SelectValue
                placeholder={sortDir === "DESC" ? "Newest" : "Oldest"}
              />
            </SelectTrigger>
            <SelectContent>
              <SelectGroup className="bg-background">
                <SelectItem value="DESC">Newest first</SelectItem>
                <SelectItem value="ASC">Oldest first</SelectItem>
              </SelectGroup>
            </SelectContent>
          </Select>
        </div>
      </div>

      {isLoading && (
        <div className="flex flex-col gap-2">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-12 w-full" />
        </div>
      )}

      {!isLoading && error && <p className="text-sm text-red-400">{error}</p>}

      {!isLoading && !error && items.length === 0 && (
        <p className="text-sm text-gray-400">
          No pool transactions found.
        </p>
      )}

      {!isLoading && !error && items.length > 0 && (
        <>
          <ul className="flex flex-col gap-1">
            {paginated.map((t) => renderHistoryRow({ t }))}
          </ul>

          <div className="flex items-center justify-between pt-2 border-t border-border">
            <Button
              variant="outline"
              size="sm"
              disabled={page === 0 || isLoading}
              onClick={() => setPage((p) => p - 1)}
            >
              Previous
            </Button>
            <span className="text-xs text-gray-500">
              Page {page + 1} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages - 1 || isLoading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </div>
  );
}
