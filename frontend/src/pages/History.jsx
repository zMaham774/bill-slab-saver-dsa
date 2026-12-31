import { CircleAlert, Trash2 } from "lucide-react";
import { motion } from "motion/react";
import { Fragment, useEffect, useState } from "react";
import { getHistory, removeBill, saveBill } from "../api/history";

const monthName = (month) =>
  new Date(`${month}-01T00:00`).toLocaleDateString("en", { month: "short", year: "numeric" });

const changeText = (change) =>
  change === null ? "First bill" : change === 0 ? "Same as before" : `${change > 0 ? "+" : ""}${change} units`;

const changeColor = (change) => (change > 0 ? "text-error" : change < 0 ? "text-success" : "text-muted");

function Card({ title, children }) {
  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-base-300 bg-card p-6">
      <h2 className="mb-4 text-2xl font-semibold text-primary">{title}</h2>
      {children}
    </motion.section>
  );
}

export default function History() {
  const [bills, setBills] = useState([]);
  const [error, setError] = useState("");

  // Every API call sends back the updated list of bills.
  async function run(call) {
    setError("");
    try {
      setBills(await call());
      return true;
    } catch (problem) {
      setError(problem.message);
      return false;
    }
  }

  useEffect(() => {
    run(getHistory);
  }, []);

  async function submit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = Object.fromEntries(new FormData(form));
    const bill = { month: values.month, units: Number(values.units), amount: Number(values.amount) };
    if (await run(() => saveBill(bill))) form.reset();
  }

  const field = (name, label, props) => (
    <label className="flex flex-col gap-1 text-sm font-medium">
      {label}
      <input name={name} required className="input w-44 bg-base-100" {...props} />
    </label>
  );

  return (
    <div className="space-y-6">
      <div className="rounded-3xl bg-primary p-8 text-primary-content">
        <h1 className="text-3xl font-semibold">Monthly history</h1>
        <p className="mt-2">Keep past bills and see how your usage changes.</p>
      </div>

      {error && (
        <div role="alert" className="alert alert-error">
          <CircleAlert size={18} aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <Card title="Add a bill">
        <form onSubmit={submit} className="flex flex-wrap items-end gap-3">
          {field("month", "Month", { type: "month" })}
          {field("units", "Units used", { type: "number", min: 0, max: 100000 })}
          {field("amount", "Bill amount (Rs)", { type: "number", min: 0, step: "any" })}
          <button className="btn btn-primary">Save bill</button>
        </form>
        <p className="mt-3 text-sm text-muted">Saving a month again corrects it.</p>
      </Card>

      <Card title="Your bills">
        {!bills.length ? (
          <p className="text-muted">No bills yet. Add your first one above.</p>
        ) : (
          // Each box is a node, and each arrow is its link to the next month.
          <div className="flex flex-wrap items-center gap-3">
            {bills.map((bill, i) => (
              <Fragment key={bill.month}>
                {i > 0 && <span className="text-2xl text-primary" aria-hidden="true">→</span>}
                <div className="rounded-2xl border border-base-300 bg-base-100 p-4">
                  <div className="flex items-center justify-between gap-4">
                    <p className="font-semibold">{monthName(bill.month)}</p>
                    <button className="btn btn-ghost btn-xs btn-square text-error"
                      aria-label={`Delete ${monthName(bill.month)}`}
                      onClick={() => run(() => removeBill(bill.month))}>
                      <Trash2 size={14} aria-hidden="true" />
                    </button>
                  </div>
                  <p>{bill.units} units</p>
                  <p>Rs {bill.amount}</p>
                  <p className={`text-sm ${changeColor(bill.change)}`}>{changeText(bill.change)}</p>
                </div>
              </Fragment>
            ))}
          </div>
        )}
      </Card>
    </div>
  );
}