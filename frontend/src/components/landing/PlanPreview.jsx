import { CalendarClock, Bell, History, Sun } from "lucide-react";
import { motion } from "motion/react";

// A picture of the planner with example figures.
const ROWS = [
  { name: "Fridge", note: "All day", bars: [[0, 24]] },
  { name: "Ceiling fans", note: "8 pm to 8 am", bars: [[0, 8], [20, 4]] },
  { name: "Lights", note: "6 pm to 11 pm", bars: [[18, 5]] },
  { name: "Washing machine", note: "10 am to 11 am", bars: [[10, 1]] },
  { name: "AC", note: "10 pm to midnight", bars: [[22, 2]] },
];

export default function PlanPreview() {
  return (
    <figure className="overflow-hidden rounded-t-3xl border border-b-0 border-white/15 bg-white/[0.07] text-left backdrop-blur-xl">
      <div className="flex">
        <div className="hidden flex-col gap-6 border-r border-white/10 px-4 py-6 text-mist/70 sm:flex" aria-hidden="true">
          <CalendarClock className="text-accent" size={20} />
          <Bell size={20} />
          <History size={20} />
          <Sun size={20} />
        </div>
        <div className="min-w-0 flex-1 p-5 sm:p-7">
          <figcaption className="flex flex-wrap items-baseline justify-between gap-2">
            <span className="font-display text-xl">Today's plan</span>
            <span className="text-sm text-mist/70">Example figures</span>
          </figcaption>
          <ul className="mt-5 space-y-3">
            {ROWS.map((row, index) => (
              <li key={row.name} className="grid grid-cols-[7.5rem_1fr] items-center gap-4 sm:grid-cols-[10rem_1fr_9rem]">
                <span className="truncate text-sm">{row.name}</span>
                <span className="relative h-5 overflow-hidden rounded-md bg-white/10" aria-hidden="true">
                  {row.bars.map(([start, length]) => (
                    <motion.span
                      key={start}
                      className="absolute inset-y-0 origin-left rounded-md bg-accent"
                      style={{ left: `${(start / 24) * 100}%`, width: `${(length / 24) * 100}%` }}
                      initial={{ scaleX: 0 }}
                      animate={{ scaleX: 1 }}
                      transition={{ delay: 0.6 + index * 0.12, duration: 0.6 }}
                    />
                  ))}
                </span>
                <span className="hidden text-right text-sm text-mist/70 sm:block">{row.note}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </figure>
  );
}
