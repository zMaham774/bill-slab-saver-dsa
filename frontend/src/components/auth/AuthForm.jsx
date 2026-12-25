import { CircleAlert } from "lucide-react";
import { motion } from "motion/react";
import { useState } from "react";
import TextField from "../ui/TextField";

export default function AuthForm({ fields, submitLabel, busyLabel, onSubmit }) {
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setBusy(true);
    try {
      await onSubmit(Object.fromEntries(new FormData(event.currentTarget)));
    } catch (problem) {
      setError(problem.message);
      setBusy(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      {error && (
        <motion.div
          role="alert"
          className="alert alert-error alert-soft"
          initial={{ opacity: 0, x: -8 }}
          animate={{ opacity: 1, x: [-8, 6, -3, 0] }}
        >
          <CircleAlert size={18} aria-hidden="true" />
          <span>{error}</span>
        </motion.div>
      )}
      {fields.map((field) => <TextField key={field.name} required {...field} />)}
      <button className="btn btn-primary btn-lg w-full text-base" disabled={busy}>
        {busy && <span className="loading loading-spinner loading-sm" />}
        {busy ? busyLabel : submitLabel}
      </button>
    </form>
  );
}
