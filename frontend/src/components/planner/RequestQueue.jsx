import { Check, Plus, X } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";

export default function RequestQueue({ appliances, onCheck }) {
  const [queue, setQueue] = useState([]);
  const [answer, setAnswer] = useState(null);

  if (!appliances.length) return <p className="text-muted">Add an appliance first.</p>;

  // Ignore entries for appliances that were deleted after being queued.
  const names = new Map(appliances.map((item) => [item.id, item.name]));
  const waiting = queue.filter((entry) => names.has(entry.appliance_id));

  function add(event) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setQueue([...waiting, { appliance_id: Number(data.get("appliance")), hours: Number(data.get("hours")) }]);
    setAnswer(null);
  }

  async function check() {
    const result = await onCheck(waiting);
    if (result) {
      setAnswer(result);
      setQueue([]);
    }
  }

  return (
    <>
      <form onSubmit={add} className="flex flex-wrap items-end gap-3">
        <label className="min-w-40 flex-1 text-sm font-medium">
          Appliance
          <select name="appliance" className="select mt-1 w-full bg-base-100">
            {appliances.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}
          </select>
        </label>
        <label className="w-28 text-sm font-medium">
          Extra hours
          <input name="hours" type="number" min="0.5" max="24" step="0.5" required defaultValue="1" className="input mt-1 w-full bg-base-100" />
        </label>
        <button className="btn btn-outline btn-primary" disabled={waiting.length >= 20}>
          <Plus size={16} aria-hidden="true" /> Add to queue
        </button>
      </form>

      {waiting.length > 0 && (
        <>
          <ol className="mt-4 list-inside list-decimal space-y-1">
            {waiting.map((entry, index) => (
              <li key={index}>{names.get(entry.appliance_id)}, {entry.hours} h extra</li>
            ))}
          </ol>
          <button className="btn btn-primary mt-3" onClick={check}>Check requests</button>
        </>
      )}

      {answer && (
        <div className="mt-4" role="status">
          <ul className="space-y-2">
            {answer.results.map((item, index) => (
              <motion.li key={index} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.15 }}
                className={`flex items-center gap-2 ${item.allowed ? "text-secondary" : "text-error"}`}>
                {item.allowed ? <Check size={18} aria-hidden="true" /> : <X size={18} aria-hidden="true" />}
                {item.name}, {item.hours} h ({item.units} units): {item.allowed ? "fits today" : item.reason}
              </motion.li>
            ))}
          </ul>
          <p className="mt-2 text-sm text-muted">{answer.spare_after} units would be left today.</p>
        </div>
      )}
    </>
  );
}
