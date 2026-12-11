import mark from "@/assets/microlend-mark.png";

export default function MicroLendBrand({ collapsed = false }) {
  return (
    <span className="inline-flex min-w-0 items-center" role="img" aria-label="MicroLend">
      <img src={mark} alt="" className={`h-8 w-11 shrink-0 object-contain ${collapsed ? "md:w-8" : ""}`} />
      <span
        aria-hidden="true"
        className={`max-w-40 overflow-hidden whitespace-nowrap text-xl font-extrabold tracking-tight motion-safe:transition-[max-width,opacity] motion-safe:duration-300 md:text-2xl ${collapsed ? "md:max-w-0 md:opacity-0" : ""}`}
      >
        <span className="pl-2 text-transparent bg-clip-text bg-gradient-to-r from-violet-400 via-blue-400 to-cyan-300">Micro</span>
        <span className="text-white">Lend</span>
      </span>
    </span>
  );
}
