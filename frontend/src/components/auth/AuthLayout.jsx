import { motion } from "motion/react";
import { Link } from "react-router-dom";
import Logo from "../ui/Logo";
import SlabMeter from "./SlabMeter";

// Children fade in one after another when the page opens.
const group = { hidden: {}, shown: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 10 }, shown: { opacity: 1, y: 0, transition: { duration: 0.4, ease: "easeOut" } } };

export default function AuthLayout({ title, subtitle, switchText, switchLabel, switchTo, children }) {
  return (
    <div className="auth-page grid min-h-dvh lg:h-dvh lg:grid-cols-2 lg:grid-rows-1">
      <main className="flex min-h-0 flex-col overflow-y-auto px-6 py-8 sm:px-12 lg:py-6">
        <Logo />
        <motion.div
          variants={group}
          initial="hidden"
          animate="shown"
          className="mx-auto flex w-full max-w-sm flex-1 flex-col justify-center py-10 lg:py-3"
        >
          <motion.h1 variants={item} className="text-4xl font-semibold leading-tight text-primary">{title}</motion.h1>
          <motion.p variants={item} className="mb-8 mt-2 text-muted">{subtitle}</motion.p>
          <motion.div variants={item}>{children}</motion.div>
          <motion.p variants={item} className="mt-6 text-center text-muted">
            {switchText}{" "}
            <Link to={switchTo} className="link font-medium text-primary">{switchLabel}</Link>
          </motion.p>
        </motion.div>
      </main>

      <aside className="hidden min-h-0 flex-col overflow-y-auto bg-primary px-6 py-8 text-primary-content lg:m-3 lg:flex lg:rounded-3xl lg:px-10">
        <motion.div variants={group} initial="hidden" animate="shown" className="my-auto flex w-full flex-col gap-8">
          <motion.div variants={item}>
            <h2 className="text-3xl font-medium leading-snug lg:text-4xl">Stay on this side of the next slab.</h2>
            <p className="mt-3 text-mist">Switch appliances on and off to see how the month adds up.</p>
          </motion.div>
          <motion.div variants={item}>
            <SlabMeter />
          </motion.div>
        </motion.div>
      </aside>
    </div>
  );
}
