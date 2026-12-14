import { Link } from "react-router-dom";

export default function SiteFooter() {
  return (
    <footer className="w-full shrink-0 px-5 py-4 text-sm text-slate-400 sm:px-8">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-3">
        <p>© {new Date().getFullYear()} MicroLend</p>
        <nav aria-label="Legal" className="flex min-w-0 flex-wrap gap-x-4 gap-y-2">
          <Link to="/privacy" className="hover:text-white">Privacy Policy</Link>
          <Link to="/terms" className="hover:text-white">Terms of Service</Link>
        </nav>
      </div>
    </footer>
  );
}
