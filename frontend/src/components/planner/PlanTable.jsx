import { motion } from "motion/react";
import { formatHour } from "./ApplianceForm";

const STATUS = {
  full: { label: "Full time", style: "bg-mist text-primary" },
  reduced: { label: "Cut back", style: "bg-base-200 text-base-content" },
  off: { label: "Keep off", style: "bg-error/10 text-error" },
};

// A half hour fills half of its box.
const fill = (share) =>
  share === 1 ? "#3E6B4F" : share ? "linear-gradient(90deg, #3E6B4F 50%, #E3EBE2 50%)" : "#E3EBE2";

export default function PlanTable({ plan }) {
  if (!plan.rows.length) {
    return <p className="text-muted">Your plan appears here after you add an appliance.</p>;
  }
  return (
    <>
      <p className="text-muted">
        {plan.daily_planned} of {plan.daily_budget} units a day, in order of priority.
      </p>
      <ol className="mt-4 space-y-4">
        {plan.rows.map((row, index) => (
          <motion.li layout key={row.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <span className="font-medium">{index + 1}. {row.name}</span>
              <span className={`rounded-full px-2.5 py-0.5 text-sm font-medium ${STATUS[row.status].style}`}>
                {STATUS[row.status].label}
              </span>
              <span className="ml-auto text-sm text-muted">
                {row.planned_hours} of {row.wanted_hours} h, {row.daily_units} units
              </span>
            </div>
            <div className="mt-2 grid gap-0.5" style={{ gridTemplateColumns: "repeat(24, 1fr)" }}
              role="img" aria-label={onHours(row)}>
              {row.schedule.map((share, hour) => (
                <span key={hour} title={formatHour(hour)} className="h-6 rounded-sm" style={{ background: fill(share) }} />
              ))}
            </div>
          </motion.li>
        ))}
      </ol>
      <div className="mt-2 flex justify-between text-xs text-muted" aria-hidden="true">
        {[0, 6, 12, 18].map((hour) => <span key={hour}>{formatHour(hour)}</span>)}
        <span>12 am</span>
      </div>
    </>
  );
}

function onHours(row) {
  const hours = row.schedule.flatMap((share, hour) => (share ? [formatHour(hour)] : []));
  return hours.length ? `${row.name} is on during: ${hours.join(", ")}` : `${row.name} stays off`;
}
