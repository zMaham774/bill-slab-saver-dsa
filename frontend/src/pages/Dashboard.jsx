import { CircleAlert, LogOut, Undo2 } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import * as api from "../api/planner";
import ApplianceForm from "../components/planner/ApplianceForm";
import ApplianceList from "../components/planner/ApplianceList";
import LimitSummary from "../components/planner/LimitSummary";
import PlanTable from "../components/planner/PlanTable";
import RequestQueue from "../components/planner/RequestQueue";
import Logo from "../components/ui/Logo";
import { useAuth } from "../context/AuthContext";

function Card({ title, action, children }) {
  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-base-300 bg-card p-6">
      <div className="mb-4 flex items-center justify-between gap-3">
        <h2 className="text-2xl font-semibold text-primary">{title}</h2>
        {action}
      </div>
      {children}
    </motion.section>
  );
}

export default function Dashboard() {
  const { user, logOut } = useAuth();
  const [state, setState] = useState(null);
  const [editing, setEditing] = useState(null);
  const [error, setError] = useState("");

  // Runs an API call, shows any error, and returns the result (or null).
  async function run(call) {
    setError("");
    try {
      return await call();
    } catch (problem) {
      setError(problem.message);
      return null;
    }
  }

  // For calls that change the plan: the server sends back the new state.
  async function change(call) {
    const next = await run(call);
    if (next) setState(next);
    return Boolean(next);
  }

  useEffect(() => {
    change(api.getPlanner);
  }, []);

  async function saveAppliance(data) {
    const saved = await change(() =>
      editing ? api.updateAppliance(editing.id, data) : api.addAppliance(data));
    if (saved) setEditing(null);
    return saved;
  }

  async function undo() {
    setEditing(null);
    await change(api.undo);
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-6 sm:px-8">
      <header className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <Logo />
        <div className="flex items-center gap-3">
          <span className="max-w-48 truncate text-muted">{user.name}</span>
          <button className="btn btn-outline btn-primary btn-sm" onClick={logOut}>
            <LogOut size={16} aria-hidden="true" /> Log out
          </button>
        </div>
      </header>

      {error && (
        <div role="alert" className="alert alert-error fixed inset-x-4 bottom-4 z-10 mx-auto max-w-lg">
          <CircleAlert size={18} aria-hidden="true" />
          <span>{error}</span>
          <button className="btn btn-ghost btn-xs" onClick={() => setError("")}>Close</button>
        </div>
      )}

      {!state ? (
        !error && <span className="loading loading-spinner loading-lg text-primary" aria-label="Loading" />
      ) : (
        <main className="space-y-6">
          <LimitSummary limit={state.monthly_limit} plan={state.plan}
            onSave={(limit) => change(() => api.setLimit(limit))} />
          <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
            <Card title="Appliances" action={
              <button className="btn btn-ghost btn-sm" onClick={undo} disabled={!state.can_undo}>
                <Undo2 size={16} aria-hidden="true" /> Undo
              </button>}>
              <ApplianceForm editing={editing} onSubmit={saveAppliance} onCancel={() => setEditing(null)} />
              <ApplianceList appliances={state.appliances} onEdit={setEditing}
                onRemove={(id) => { setEditing(null); change(() => api.removeAppliance(id)); }} />
            </Card>
            <div className="space-y-6">
              <Card title="Today's plan">
                <PlanTable plan={state.plan} />
              </Card>
              <Card title="Turn on something extra">
                {/* The key clears old answers whenever the plan changes. */}
                <RequestQueue key={JSON.stringify([state.monthly_limit, state.appliances])}
                  appliances={state.appliances} onCheck={(list) => run(() => api.checkRequests(list))} />
              </Card>
            </div>
          </div>
        </main>
      )}
    </div>
  );
}
