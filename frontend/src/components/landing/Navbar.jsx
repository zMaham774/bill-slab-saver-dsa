import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../ui/Logo";

const SECTIONS = [["how", "How it works"], ["features", "Features"]];

// Sits over the top of the hero and scrolls away with the page.
export default function Navbar() {
  const { user, loading } = useAuth();
  const scrollTo = (id) => document.getElementById(id).scrollIntoView({ behavior: "smooth" });

  return (
    <header className="absolute inset-x-0 top-0 z-20 text-primary-content">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-5 sm:px-8">
        <Link to="/" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}>
          <Logo light />
        </Link>

        <nav aria-label="Sections" className="hidden gap-8 md:flex">
          {SECTIONS.map(([id, label]) => (
            <button key={id} type="button" onClick={() => scrollTo(id)}
              className="cursor-pointer text-sm font-medium text-mist transition-colors hover:text-accent">
              {label}
            </button>
          ))}
        </nav>

        <div className={`flex items-center gap-4 ${loading ? "invisible" : ""}`}>
          {!user && (
            <Link to="/login" className="hidden text-sm font-medium transition-colors hover:text-accent min-[400px]:block">
              Log in
            </Link>
          )}
          <Link to={user ? "/planner" : "/signup"} className="btn btn-accent btn-sm rounded-full">
            {user ? "Open planner" : "Get started"}
          </Link>
        </div>
      </div>
    </header>
  );
}
