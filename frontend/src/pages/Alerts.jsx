import { CircleAlert, CircleCheck, Search, TriangleAlert } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { getAlerts } from "../api/alerts";

function Card({ title, children }) {
  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-base-300 bg-card p-6">
      <h2 className="mb-4 text-2xl font-semibold text-primary">{title}</h2>
      {children}
    </motion.section>
  );
}

function Rows({ items, empty }) {
  if (!items.length) return <p className="text-muted">{empty}</p>;
  return (
    <ul className="divide-y divide-base-300">
      {items.map((item) => (
        <li key={item.id} className="flex justify-between gap-3 py-2">
          <span className="truncate">{item.name}</span>
          <span className="shrink-0 font-medium">{item.units} units/month</span>
        </li>
      ))}
    </ul>
  );
}

function SlabAlert({ biggest, total, limit }) {
  const top = biggest[0];
  if (total <= limit) {
    return (
      <div className="alert alert-success">
        <CircleCheck size={18} aria-hidden="true" />
        <span>
          Within your slab limit: {total} of {limit} units. {top.name} uses the most ({top.units} units).
        </span>
      </div>
    );
  }
  return (
    <div role="alert" className="alert alert-error">
      <TriangleAlert size={18} aria-hidden="true" />
      <span>
        <strong>Slab crossing!</strong> Your appliances need {total} units a month, which is{" "}
        {Math.round((total - limit) * 100) / 100} over your {limit}-unit limit. {top.name} uses
        the most: {top.units} units.
      </span>
    </div>
  );
}

export default function Alerts() {
  const [summary, setSummary] = useState(null);
  const [matches, setMatches] = useState(null);
  const [range, setRange] = useState({ low: "", high: "" });
  const [error, setError] = useState("");

  useEffect(() => {
    getAlerts("", "")
      .then(setSummary)
      .catch((problem) => setError(problem.message));
  }, []);

  // Changing a box hides the old results.
  const change = (key, value) => {
    setRange({ ...range, [key]: value });
    setMatches(null);
    setError("");
  };

  async function search(event) {
    event.preventDefault();
    setError("");
    try {
      const data = await getAlerts(range.low, range.high);
      setSummary(data);
      setMatches(data.matches);
    } catch (problem) {
      setMatches(null);
      setError(problem.message);
    }
  }

  const unitInput = (key, label) => (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {label}
      <input className="input w-36 bg-base-100" type="number" min="0" step="any"
        value={range[key]} onChange={(e) => change(key, e.target.value)} />
    </label>
  );

  const biggest = summary?.biggest ?? [];

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-primary p-8 text-primary-content">
        <h1 className="text-3xl font-semibold">High-bill alerts and search</h1>
        <p className="mt-2">Units are estimates for a month if each appliance runs as entered.</p>
      </div>

      {error && (
        <div role="alert" className="alert alert-error">
          <CircleAlert size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      {biggest.length > 0 && <SlabAlert {...summary} />}

      <Card title="Biggest users">
        <Rows items={biggest} empty="No appliances to show. Add them in the Planner." />
      </Card>

      <Card title="Search by units">
        <form onSubmit={search} className="mb-4 flex flex-wrap items-end gap-3">
          {unitInput("low", "From units")}
          {unitInput("high", "To units")}
          <button className="btn btn-primary">
            <Search size={16} aria-hidden="true" /> Search
          </button>
        </form>
        {matches && <Rows items={matches} empty="No appliance is in this range." />}
      </Card>
    </div>
  );
}