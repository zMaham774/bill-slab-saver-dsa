import { AirVent, Fan, Lightbulb, Refrigerator, WashingMachine } from "lucide-react";
import { animate, motion, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";

// Example monthly figures for the preview only.
const APPLIANCES = [
  { name: "Fridge", units: 60, icon: Refrigerator },
  { name: "Fans", units: 55, icon: Fan },
  { name: "Lights", units: 25, icon: Lightbulb },
  { name: "Washer", units: 15, icon: WashingMachine },
  { name: "AC", units: 120, icon: AirVent },
];
const LIMIT = 200;
const SCALE = 300;
const SEGMENTS = 30;

// Counts smoothly from the old total to the new one.
function CountingNumber({ value }) {
  const reduced = useReducedMotion();
  const [shown, setShown] = useState(0);
  const from = useRef(0);

  useEffect(() => {
    const controls = animate(from.current, value, {
      duration: reduced ? 0 : 0.6,
      onUpdate: (latest) => {
        from.current = latest;
        setShown(Math.round(latest));
      },
    });
    return () => controls.stop();
  }, [value, reduced]);

  return shown;
}

export default function SlabMeter() {
  const [on, setOn] = useState(["Fridge", "Fans", "Lights"]);
  const total = APPLIANCES.filter((a) => on.includes(a.name)).reduce((sum, a) => sum + a.units, 0);
  const over = total > LIMIT;

  const toggle = (name) =>
    setOn((current) => (current.includes(name) ? current.filter((n) => n !== name) : [...current, name]));

  return (
    <div className="w-full rounded-3xl bg-card p-8 text-base-content">
      <p className="text-muted">Example month, limit {LIMIT} units</p>
      <p className="mt-1 flex items-baseline gap-2">
        <span className="text-6xl font-bold tabular-nums text-primary">
          <CountingNumber value={total} />
        </span>
        <span className="text-muted">units</span>
      </p>

      {/* One bar per 10 units, rising like the steps of a tariff. */}
      <div className="relative mt-6 flex h-40 items-end gap-1" aria-hidden="true">
        {Array.from({ length: SEGMENTS }, (_, i) => {
          const start = (i * SCALE) / SEGMENTS;
          const lit = start < total;
          const color = lit ? (start >= LIMIT ? "#9B2C2C" : "#3E6B4F") : "#E3EBE2";
          return (
            <motion.span
              key={i}
              className="flex-1 origin-bottom rounded-sm"
              style={{ height: `${30 + Math.floor(i / 5) * 14}%` }}
              initial={{ scaleY: 0, backgroundColor: color }}
              animate={{ scaleY: 1, backgroundColor: color }}
              transition={{
                scaleY: { delay: 0.25 + i * 0.02, duration: 0.45, ease: "easeOut" },
                backgroundColor: { delay: i * 0.012 },
              }}
            />
          );
        })}
        <span className="absolute -top-2 bottom-0 border-l-2 border-dashed border-accent" style={{ left: `${(LIMIT / SCALE) * 100}%` }} />
      </div>

      <p role="status" className={`mt-4 font-medium ${over ? "text-error" : "text-secondary"}`}>
        {over ? `${total - LIMIT} units over your limit` : `${LIMIT - total} units left before your limit`}
      </p>

      <div className="mt-5 flex flex-wrap gap-2">
        {APPLIANCES.map(({ name, units, icon: Icon }) => {
          const active = on.includes(name);
          return (
            <motion.button
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.95 }}
              key={name}
              type="button"
              aria-pressed={active}
              onClick={() => toggle(name)}
              className={`btn btn-sm flex-auto whitespace-nowrap rounded-full ${active ? "btn-primary" : "btn-outline border-base-300"}`}
            >
              <Icon size={15} aria-hidden="true" />
              {name} {units}
            </motion.button>
          );
        })}
      </div>
    </div>
  );
}
