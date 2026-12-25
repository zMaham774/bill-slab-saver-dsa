import { Eye, EyeOff } from "lucide-react";
import { useId, useState } from "react";

export default function TextField({ label, icon: Icon, type = "text", hint, ...props }) {
  const id = useId();
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";

  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium">{label}</label>
      <div className="input input-lg w-full gap-3 border-base-300 bg-card text-base focus-within:border-primary focus-within:outline-primary">
        <Icon size={18} className="shrink-0 text-muted" aria-hidden="true" />
        <input
          id={id}
          type={isPassword && visible ? "text" : type}
          aria-describedby={hint ? `${id}-hint` : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="btn btn-ghost btn-sm btn-square text-muted"
            onClick={() => setVisible(!visible)}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        )}
      </div>
      {hint && <p id={`${id}-hint`} className="mt-1.5 text-sm text-muted">{hint}</p>}
    </div>
  );
}
