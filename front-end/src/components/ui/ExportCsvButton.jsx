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

export default function ExportCsvButton({ onExport }) {
  const [days, setDays] = useState("7");
  const [busy, setBusy] = useState(false);

  const handleExport = async () => {
    setBusy(true);
    try {
      await onExport(Number(days));
      toast.success(`Exported the last ${days} days`);
    } catch (err) {
      toast.error("Export failed", { description: err.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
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
  );
}
