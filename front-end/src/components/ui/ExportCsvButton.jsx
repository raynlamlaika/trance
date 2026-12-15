import { useState } from "react";
import { Download } from "lucide-react";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";

const RANGE_OPTIONS = ["7", "30", "90"];

export default function ExportCsvButton({ onExport, typeOptions = ["ALL"] }) {
  const [days, setDays] = useState("7");
  const [type, setType] = useState("ALL");
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    setBusy(true);
    try {
      await onExport({ days: Number(days), type });
      toast.success(
        `Exported ${type === "ALL" ? "all types" : type} for the last ${days} days`
      );
    } catch (err) {
      toast.error("Export failed", { description: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex flex-wrap items-center gap-2">
      <div>
        <Select value={days} onValueChange={setDays}>
          <SelectTrigger className="w-[110px]">
            <SelectValue placeholder="Range" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup className="bg-background">
              {RANGE_OPTIONS.map((option) => (
                <SelectItem key={option} value={option}>
                  Last {option} days
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Select value={type} onValueChange={setType}>
          <SelectTrigger className="w-[150px]">
            <SelectValue placeholder="Type" />
          </SelectTrigger>
          <SelectContent>
            <SelectGroup className="bg-background">
              {typeOptions.map((option) => (
                <SelectItem key={option} value={option}>
                  {option === "ALL" ? "All types" : option}
                </SelectItem>
              ))}
            </SelectGroup>
          </SelectContent>
        </Select>
      </div>
      <div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleExport}
          disabled={busy}
        >
          <Download size={16} />
          {busy ? "Exporting..." : "Export CSV"}
        </Button>
      </div>
    </div>
  );
}
