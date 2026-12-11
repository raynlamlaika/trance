import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
  SelectGroup,
} from "@/components/ui/select";

const TYPE_OPTIONS = [
  "ALL",
  "TOPUP",
  "CONTRIBUTION",
  "WITHDRAWAL",
  "DISBURSEMENT",
  "REPAYMENT",
  "TRANSFER_OUT",
  "TRANSFER_IN",
];

export default function FilterSort({
  typeFilter,
  sortDir,
  onTypeChange,
  onSortDir,
}) {
  return (
    <>
      <div className="flex">
        <Select value={typeFilter} onValueChange={onTypeChange}>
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

        <Select value={sortDir} onValueChange={onSortDir}>
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="Sort" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup className=" bg-background">
              <SelectItem value="ASC">Oldest first</SelectItem>
              <SelectItem value="DESC">Newest first</SelectItem>
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
    </>
  );
}
