import { Pencil, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

// Turns "1111111" into "Daily" and "1010000" into "Mon, Wed".
const daysText = (days = "1111111") =>
  days === "1111111" ? "Daily" : DAY_NAMES.filter((_, i) => days[i] === "1").join(", ");

export default function ApplianceList({ appliances, onEdit, onRemove }) {
  if (!appliances.length) {
    return <p className="mt-5 text-muted">No appliances yet. Add your first one above.</p>;
  }
  return (
    <ul className="mt-5 divide-y divide-base-300">
      <AnimatePresence initial={false}>
        {appliances.map((item) => (
          <motion.li key={item.id} initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 10 }} className="flex items-center gap-2 py-3">
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{item.name}</p>
              <p className="text-sm text-muted">{item.watts} W x {item.quantity ?? 1}, {item.hours} h, importance {item.importance}</p>
              <p className="text-sm text-muted">{daysText(item.days)}</p>
            </div>
            <button className="btn btn-ghost btn-sm btn-square" onClick={() => onEdit(item)} aria-label={`Edit ${item.name}`}>
              <Pencil size={16} />
            </button>
            <button className="btn btn-ghost btn-sm btn-square text-error" onClick={() => onRemove(item.id)} aria-label={`Delete ${item.name}`}>
              <Trash2 size={16} />
            </button>
          </motion.li>
        ))}
      </AnimatePresence>
    </ul>
  );
}