import { ArrowRight, Bell, CalendarClock, History, ListOrdered, Gauge, PlugZap, Sun } from "lucide-react";
import { motion } from "motion/react";
import { Link } from "react-router-dom";
import SlabMeter from "../components/auth/SlabMeter";
import Navbar from "../components/landing/Navbar";
import Photo from "../components/landing/Photo";
import PlanPreview from "../components/landing/PlanPreview";
import Footer from "../components/layout/Footer";
import { useAuth } from "../context/AuthContext";

const STEPS = [
  { icon: Gauge, title: "Set your limit", text: "Enter the number of units you want to stay under this month." },
  { icon: PlugZap, title: "Add your appliances", text: "Give each one its watts, hours and how much it matters to you." },
  { icon: ListOrdered, title: "Follow the plan", text: "See what to run today, hour by hour, with the essentials first." },
];

const section = "mx-auto max-w-6xl px-5 sm:px-8";
const heading = "text-3xl font-semibold leading-tight sm:text-5xl";

// Fades a block in the first time it is scrolled into view.
function Reveal({ children, className }) {
  return (
    <motion.div className={className} initial={{ opacity: 0, y: 24 }} whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }} transition={{ duration: 0.5 }}>
      {children}
    </motion.div>
  );
}

function SoonCard({ icon: Icon, title, text, photo, className = "" }) {
  return (
    <Reveal className={`relative isolate flex min-h-56 flex-col justify-end overflow-hidden rounded-3xl p-7 ${photo ? "bg-primary text-primary-content" : "border border-base-300 bg-card"} ${className}`}>
      {photo && (
        <>
          <Photo name={photo} className="absolute inset-0 -z-20 size-full" />
          <div className="absolute inset-0 -z-10 bg-gradient-to-t from-primary via-primary/70 to-transparent" />
        </>
      )}
      <Icon className={`mb-auto ${photo ? "text-accent" : "text-secondary"}`} aria-hidden="true" />
      <h3 className="mt-8 font-display text-2xl font-semibold">{title}</h3>
      <p className={`mt-2 ${photo ? "text-mist" : "text-muted"}`}>{text}</p>
      <p className={`mt-3 text-sm font-medium ${photo ? "text-accent" : "text-secondary"}`}>Coming soon</p>
    </Reveal>
  );
}

export default function Landing() {
  const { user } = useAuth();
  const start = user ? "/planner" : "/signup";
  const startLabel = user ? "Open the planner" : "Get started";

  return (
    <div>
      {/* Hero */}
      <div className="relative isolate overflow-hidden bg-[#0d1b12] text-primary-content">
        <Photo name="hero.jpg" className="absolute inset-0 -z-20 size-full opacity-50" />
        <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_50%_35%,rgba(62,107,79,0.55),transparent_65%)]" />
        <div className="absolute inset-x-0 bottom-0 -z-10 h-1/2 bg-gradient-to-t from-[#0d1b12] to-transparent" />

        <Navbar />

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }}
          className={`${section} pt-32 text-center sm:pt-40`}>
          <h1 className="mx-auto max-w-4xl text-balance text-5xl font-semibold leading-[1.05] sm:text-7xl">
            Stay on this side of the next slab
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-balance text-lg text-mist">
            Tell us your unit limit and your appliances. Get a daily plan that keeps the essentials running and the bill in check.
          </p>
          <Link to={start} className="btn btn-lg mt-8 rounded-full border-0 bg-base-100 text-primary">
            {startLabel} <ArrowRight size={18} aria-hidden="true" />
          </Link>
          <div className="mx-auto mt-14 max-w-4xl">
            <PlanPreview />
          </div>
        </motion.div>
      </div>

      <main>
        {/* How it works */}
        <section id="how" className={`${section} py-24`}>
          <h2 className={`${heading} max-w-xl text-primary`}>From your limit to today's plan in three steps</h2>
          <ol className="mt-12 grid gap-10 md:grid-cols-3">
            {STEPS.map(({ icon: Icon, title, text }, index) => (
              <li key={title}>
                <Reveal className="border-t-2 border-primary pt-6">
                  <div className="flex items-center justify-between">
                    <Icon className="text-secondary" size={30} aria-hidden="true" />
                    <span className="font-display text-5xl text-accent">{index + 1}</span>
                  </div>
                  <h3 className="mt-6 font-display text-2xl font-semibold">{title}</h3>
                  <p className="mt-2 text-muted">{text}</p>
                </Reveal>
              </li>
            ))}
          </ol>
        </section>

        {/* Try it */}
        <section id="try" className="bg-base-200 py-24">
          <div className={`${section} grid items-center gap-12 lg:grid-cols-2`}>
            <Reveal>
              <h2 className={`${heading} text-primary`}>See what one appliance does to a month</h2>
              <p className="mt-5 max-w-md text-lg text-muted">
                Switch the AC on and watch the units cross the limit. Then decide what is worth it before the bill decides for you.
              </p>
            </Reveal>
            <Reveal><SlabMeter /></Reveal>
          </div>
        </section>

        {/* Features */}
        <section id="features" className={`${section} py-24`}>
          <h2 className={`${heading} text-primary`}>One place for your electricity</h2>
          <div className="mt-12 grid gap-5 lg:grid-cols-3">
            <Reveal className="relative isolate flex min-h-[28rem] flex-col justify-end overflow-hidden rounded-3xl bg-primary p-8 text-primary-content lg:col-span-2 lg:row-span-2">
              <Photo name="home.jpg" className="absolute inset-0 -z-20 size-full" />
              <div className="absolute inset-0 -z-10 bg-gradient-to-t from-primary via-primary/60 to-transparent" />
              <CalendarClock className="mb-auto text-accent" size={32} aria-hidden="true" />
              <h3 className="mt-10 font-display text-4xl font-semibold">Daily usage planner</h3>
              <p className="mt-3 max-w-md text-mist">An hour-by-hour plan within your limit, a checker for extra use and an undo button.</p>
              <Link to={start} className="btn btn-accent mt-6 w-fit rounded-full">{startLabel}</Link>
            </Reveal>
            <SoonCard icon={Bell} title="High-bill alerts" text="Find the appliances that use the most." />
            <SoonCard icon={History} title="Monthly history" text="See how your usage changes over time." />
            <SoonCard icon={Sun} title="Solar and wiring paths" text="Explore how power reaches each room." photo="solar.jpg" className="lg:col-span-3 lg:min-h-72" />
          </div>
        </section>

        {/* Closing call to action */}
        <section className={`${section} py-24 text-center`}>
          <Reveal>
            <h2 className={`${heading} mx-auto max-w-2xl text-balance text-primary`}>Plan this month before the meter does it for you</h2>
            <Link to={start} className="btn btn-primary btn-lg mt-8 rounded-full">
              {startLabel} <ArrowRight size={18} aria-hidden="true" />
            </Link>
          </Reveal>
        </section>
      </main>

      {/* Footer has a top margin for app pages; not wanted here. */}
      <div className="[&>footer]:mt-0 [&>footer]:border-t [&>footer]:border-secondary">
        <Footer />
      </div>
    </div>
  );
}
