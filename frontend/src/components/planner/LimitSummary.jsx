import { motion } from "motion/react";

export default function LimitSummary({ limit, plan, onSave }) {
  const { monthly_planned: planned, monthly_wanted: wanted } = plan;
  const percent = Math.min(100, (planned / limit) * 100);

  function handleSubmit(event) {
    event.preventDefault();
    onSave(Number(new FormData(event.currentTarget).get("limit")));
  }

  return (
    <section className="rounded-3xl bg-primary p-6 text-primary-content sm:p-8">
      <div className="flex flex-wrap items-end justify-between gap-6">
        <div>
          <h1 className="text-3xl font-medium">Daily usage planner</h1>
          <p className="mt-3 flex items-baseline gap-2">
            <span className="text-5xl font-bold tabular-nums">{planned}</span>
            <span className="text-mist">of {limit} units planned this month</span>
          </p>
        </div>
        <form key={limit} onSubmit={handleSubmit} className="flex items-end gap-2">
          <label className="text-sm">
            <span className="mb-1 block text-mist">Monthly limit (units)</span>
            <input name="limit" type="number" min="1" max="10000" required defaultValue={limit}
              className="input w-36 bg-card text-base-content" />
          </label>
          <button className="btn btn-accent">Save limit</button>
        </form>
      </div>

      <div className="mt-6 h-3 overflow-hidden rounded-full bg-secondary" aria-hidden="true">
        <motion.div className="h-full rounded-full bg-accent" initial={{ width: 0 }}
          animate={{ width: `${percent}%` }} transition={{ duration: 0.6, ease: "easeOut" }} />
      </div>
      <p className="mt-3 text-mist">
        {wanted > limit
          ? `Using everything as entered would take ${wanted} units, so the plan cuts back the least important appliances.`
          : "Everything you entered fits within your limit."}
      </p>
    </section>
  );
}
