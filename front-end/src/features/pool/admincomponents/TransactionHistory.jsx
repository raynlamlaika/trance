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
import { getAdminPoolHistory, exportAdminPoolHistory } from "../pool";
import ExportCsvButton from "@/components/ui/ExportCsvButton";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
const PAGE_SIZE = 10;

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
  const [searchInput, setSearchInput] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [items, setItems] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    const timerId = setTimeout(() => {
      setDebouncedSearch(searchInput.trim());
    }, 300);

    return () => clearTimeout(timerId);
  }, [searchInput]);

  useEffect(() => {
    setPage(0);
  }, [sortDir, typeFilter, debouncedSearch]);

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError(null);
    // Look ahead one row without changing the page offset.
    getAdminPoolHistory(page * PAGE_SIZE, PAGE_SIZE + 1, sortDir, typeFilter, debouncedSearch)
      .then((rows) => {
        if (!cancelled) setItems(rows ?? []);
      })
      .catch((err) => {
        if (!cancelled) setError(err.message);
      })
      .finally(() => {
        if (!cancelled) setIsLoading(false);
      });
    return () => { cancelled = true; };
  }, [page, sortDir, typeFilter, debouncedSearch]);

  return (
    <>
    <div className="mt-4 sm:mt-6 mb-4 sm:mb-6">
        <Card className="flex flex-col gap-4 border-border bg-surface p-4 shadow-sm sm:flex-row sm:items-center sm:justify-between sm:p-5">
          <div>
            <h4 className="text-sm font-semibold text-white">Export transactions</h4>
            <p className="mt-1 text-xs text-muted-foreground">
              Choose a date range and transaction type.
            </p>
          </div>
          <ExportCsvButton
            onExport={exportAdminPoolHistory}
            typeOptions={TYPE_OPTIONS}
          />
        </Card>
      </div>
    <div className="bg-surface border border-border rounded-xl p-6 flex flex-col gap-4">
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <h3 className="text-lg font-semibold text-white flex items-center gap-2">
            <History size={18} className="mr-2" />
            Pool History
          </h3>
        </div>
        <div className="flex flex-wrap items-center gap-2">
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
          <div className="text-sm text-gray-400">
            <Input
              placeholder="Search by username or type..."
              value={searchInput}
              maxLength={100}
              onChange={(e) => setSearchInput(e.target.value)}
            />
          </div>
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

      {!isLoading && !error && (items.length > 0 || page > 0) && (
        <>
          <ul className="flex flex-col gap-1">
            {items.slice(0, PAGE_SIZE).map((t) => renderHistoryRow({ t }))}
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
              Page {page + 1} 
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={items.length <= PAGE_SIZE || isLoading}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
            </Button>
          </div>
        </>
      )}
    </div>
    </>
  );
}
