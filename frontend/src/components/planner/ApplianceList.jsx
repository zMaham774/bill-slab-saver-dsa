import { Pencil, Trash2 } from "lucide-react";
import { AnimatePresence, motion } from "motion/react";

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
              <p className="text-sm text-muted">{item.watts} W, {item.hours} h a day, importance {item.importance}</p>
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
