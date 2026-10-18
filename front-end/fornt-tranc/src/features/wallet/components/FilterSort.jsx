import { getWalletTransactions } from "../wallet";
import { useEffect, useState } from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
} from "@/components/ui/select";

const PAGE_SIZE = 10;
const TYPE_OPTIONS = [
  "ALL",
  "TOPUP",
  "CONTRIBUTION",
  "WITHDRAWAL",
  "DISBURSEMENT",
  "REPAYMENT",
];

export default function FilterSort({
  Transactions,
  Loading,
  Error,
  page,
  setPage,
  refreshKey,
}) {
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [sortDir, setSortDir] = useState("DESC");

  useEffect(() => {
    setPage(0);
  }, [typeFilter, sortDir]);


  useEffect(() => {
    let cancelled = false;

    async function load() {
      Loading(true);
      Error(null);
      try {
        const data = await getWalletTransactions(
          page * PAGE_SIZE,
          PAGE_SIZE,
          typeFilter,
          sortDir,
        );
        if (!cancelled) {
          Transactions(data);
        }
      } catch (err) {
        if (!cancelled) {
          Error(err.message);
        }
      } finally {
        if (!cancelled) {
          Loading(false);
        }
      }
    }

    load();

    return () => {
      cancelled = true;
    };
  }, [refreshKey, page, typeFilter, sortDir]);

  return (
    <>
      <div className="flex">
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Types" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup className="bg-background">
              {TYPE_OPTIONS.map((item) => (
                <SelectItem
                  className="hover:bg-slate-600"
                  key={item}
                  value={item}>
                  {item}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>

        <Select value={sortDir} onValueChange={setSortDir}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup className=" bg-background">
              <SelectItem value="ASC">Newest first</SelectItem>
              <SelectItem value="DESC">Oldest first</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
