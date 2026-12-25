import { House, LogOut } from "lucide-react";
import { motion } from "motion/react";
import { useEffect } from "react";
import { NavLink, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import Logo from "../ui/Logo";
import Footer from "./Footer";
import { MODULES } from "./modules";

const LINKS = [{ path: "/", label: "Home", icon: House }, ...MODULES];

// The header and navigation shared by every page after login.
export default function AppLayout() {
  const { user, logOut } = useAuth();
  const { pathname } = useLocation();

  // Start each page at the top, even when it is opened from a footer link.
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <div className="flex min-h-dvh flex-col">
      <div className="mx-auto w-full max-w-7xl flex-1 px-4 py-5 sm:px-8">
        <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
          <Logo />
          <nav aria-label="Main" className="order-last flex w-full gap-1 overflow-x-auto lg:order-none lg:w-auto">
            {LINKS.map(({ path, label, icon: Icon }) => (
              <NavLink key={path} to={path} end
                className={({ isActive }) => `btn btn-sm rounded-full ${isActive ? "btn-primary" : "btn-ghost"}`}>
                <Icon size={16} aria-hidden="true" /> {label}
              </NavLink>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <span className="max-w-40 truncate text-muted">{user.name}</span>
            <button className="btn btn-outline btn-primary btn-sm" onClick={logOut}>
              <LogOut size={16} aria-hidden="true" /> Log out
            </button>
          </div>
        </header>

        <motion.main key={pathname} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}>
          <Outlet />
        </motion.main>
      </div>
      <Footer />
    </div>
  );
}
