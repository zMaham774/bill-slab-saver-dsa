import { ArrowUp, GraduationCap, House, Info, LayoutGrid, Zap } from "lucide-react";
import { Link } from "react-router-dom";
import { MODULES } from "./modules";

const LINKS = [{ path: "/", label: "Home", icon: House }, ...MODULES];

export default function Footer() {
  return (
    <footer className="mt-12 bg-primary text-primary-content">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 py-10 sm:grid-cols-2 sm:px-8 lg:grid-cols-[2fr_1fr_1.5fr]">
        <div>
          <p className="flex items-center gap-2 font-display text-2xl font-semibold">
            <Zap className="text-accent" aria-hidden="true" /> Bill Slab Saver
          </p>
          <p className="mt-3 max-w-sm text-mist">
            Plan your appliance use and stay under your monthly unit limit.
          </p>
        </div>

        <nav aria-label="Footer">
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <LayoutGrid size={18} className="text-accent" aria-hidden="true" /> Pages
          </h2>
          <ul className="mt-3 space-y-2 text-mist">
            {LINKS.map(({ path, label, icon: Icon }) => (
              <li key={path}>
                <Link to={path} className="link link-hover inline-flex items-center gap-2">
                  <Icon size={16} aria-hidden="true" /> {label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>

        <div>
          <h2 className="flex items-center gap-2 text-lg font-semibold">
            <Info size={18} className="text-accent" aria-hidden="true" /> About the figures
          </h2>
          <p className="mt-3 text-mist">
            Plans are estimates based on the watts and hours you enter. Your meter and your bill are the final word.
          </p>
        </div>
      </div>

      <div className="border-t border-secondary">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 text-sm text-mist sm:px-8">
          <p className="flex items-center gap-2">
            <GraduationCap size={18} className="shrink-0 text-accent" aria-hidden="true" />
            <span>A DSA course project. © {new Date().getFullYear()} Bill Slab Saver. All rights reserved.</span>
          </p>
          <button type="button" className="btn btn-ghost btn-sm text-primary-content hover:text-primary" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
            <ArrowUp size={16} aria-hidden="true" /> Back to top
          </button>
        </div>
      </div>
    </footer>
  );
}
