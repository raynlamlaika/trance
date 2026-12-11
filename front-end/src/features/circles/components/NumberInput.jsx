import { Minus, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";

// Number input with our own − / + buttons instead of the browser spinner.
export default function NumberInput({ id, value, onValueChange, onBlur, min, max, step = 1, invalid }) {
  const bump = (delta) => {
    const current = value === "" ? 0 : Number(value);
    let next = current + delta;
    if (min !== undefined) next = Math.max(min, next);
    if (max !== undefined) next = Math.min(max, next);
    onValueChange(String(next));
  };

  const stepper =
    "flex size-6 items-center justify-center rounded-md text-gray-400 transition-colors hover:bg-white/10 hover:text-white";

  return (
    <div className="relative">
      <Input
        id={id}
        type="number"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onValueChange(e.target.value)}
        onBlur={onBlur}
        aria-invalid={invalid}
        className="pr-16 [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none"
      />
      <div className="absolute inset-y-0 right-1.5 flex items-center gap-0.5">
        {/* onMouseDown preventDefault: keeps focus in the input so clicking − / + doesn't trigger blur validation */}
        <button type="button" aria-label="Decrease" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => bump(-step)} className={stepper}>
          <Minus className="size-3.5" />
        </button>
        <button type="button" aria-label="Increase" tabIndex={-1} onMouseDown={(e) => e.preventDefault()} onClick={() => bump(step)} className={stepper}>
          <Plus className="size-3.5" />
        </button>
      </div>
    </div>
  );
}