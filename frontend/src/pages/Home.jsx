import { motion } from "motion/react";
import { Link } from "react-router-dom";
import { MODULES } from "../components/layout/modules";
import { useAuth } from "../context/AuthContext";

export default function Home() {
  const { user } = useAuth();
  return (
    <>
      <section className="rounded-3xl bg-primary p-8 text-primary-content sm:p-10">
        <h1 className="break-words text-4xl font-semibold">Hello, {user.name}</h1>
        <p className="mt-3 max-w-xl text-mist">Stay on this side of the next slab. Start by planning today's usage.</p>
        <Link to="/planner" className="btn btn-accent mt-6">Open the planner</Link>
      </section>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {MODULES.map(({ path, label, icon: Icon, text, ready }) => (
          <motion.div key={path} whileHover={{ y: -4 }}>
            <Link to={path} className="block h-full rounded-3xl border border-base-300 bg-card p-6">
              <Icon className="text-secondary" aria-hidden="true" />
              <h2 className="mt-4 text-xl font-semibold text-primary">{label}</h2>
              <p className="mt-2 text-muted">{text}</p>
              {!ready && <p className="mt-3 text-sm font-medium text-secondary">Coming soon</p>}
            </Link>
          </motion.div>
        ))}
      </div>
    </>
  );
}
