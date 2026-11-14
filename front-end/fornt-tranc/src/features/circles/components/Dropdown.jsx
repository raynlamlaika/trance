import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";

export default function Dropdown({ id, value, options, onValueChange, invalid }) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(0); // highlighted option while the menu is open
  const rootRef = useRef(null);
  const selected = options.find((o) => o.value === value);

  // close when clicking outside
  useEffect(() => {
    if (!open) return;
    const handle = (e) => {
      if (!rootRef.current?.contains(e.target)) setOpen(false);
    };
    document.addEventListener("mousedown", handle);
    return () => document.removeEventListener("mousedown", handle);
  }, [open]);

  const openMenu = () => {
    setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    setOpen(true);
  };

  const choose = (option) => {
    onValueChange(option.value);
    setOpen(false);
  };

  const handleKeyDown = (e) => {
    if (e.key === "Escape") {
      setOpen(false);
    } else if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault();
      if (!open) return openMenu();
      const dir = e.key === "ArrowDown" ? 1 : -1;
      setActive((i) => (i + dir + options.length) % options.length);
    } else if ((e.key === "Enter" || e.key === " ") && open) {
      e.preventDefault();
      choose(options[active]);
    }
  };

  return (
    <div ref={rootRef} className="relative">
      <button
        id={id}
        type="button"
        role="combobox"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={`${id}-listbox`}
        onClick={() => (open ? setOpen(false) : openMenu())}
        onKeyDown={handleKeyDown}
        className={`flex h-8 w-full items-center justify-between rounded-lg border bg-transparent px-2.5 text-sm outline-none transition-colors focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 dark:bg-input/30 ${
          invalid ? "border-red-500/70" : "border-input"
        }`}
      >
        <span>{selected?.label}</span>
        <ChevronDown className={`size-4 text-gray-400 transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <ul
          id={`${id}-listbox`}
          role="listbox"
          className="absolute z-20 mt-1 w-full overflow-hidden rounded-lg border border-border bg-background py-1 shadow-lg"
        >
          {options.map((option, i) => (
            <li
              key={option.value}
              role="option"
              aria-selected={option.value === value}
              onMouseEnter={() => setActive(i)}
              onMouseDown={(e) => e.preventDefault()}
              onClick={() => choose(option)}
              className={`flex cursor-pointer items-center justify-between px-2.5 py-1.5 text-sm ${
                i === active ? "bg-white/10 text-white" : "text-gray-300"
              }`}
            >
              {option.label}
              {option.value === value && <Check className="size-4 text-primary" />}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}