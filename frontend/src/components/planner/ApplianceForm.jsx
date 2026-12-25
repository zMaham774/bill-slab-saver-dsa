import { Plus } from "lucide-react";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
export const formatHour = (hour) => `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`;

export default function ApplianceForm({ editing, onSubmit, onCancel }) {
  const initial = editing ?? { name: "", watts: "", hours: "", importance: 3, start_hour: 18 };

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    for (const key of ["watts", "hours", "importance", "start_hour"]) data[key] = Number(data[key]);
    if (await onSubmit(data)) form.reset();
  }

  const field = "input w-full bg-base-100";

  return (
    <form key={editing?.id ?? "new"} onSubmit={handleSubmit} className="grid grid-cols-2 gap-3">
      <label className="col-span-2 text-sm font-medium">
        Appliance name
        <input name="name" required maxLength="40" defaultValue={initial.name} placeholder="Ceiling fan" className={`${field} mt-1`} />
      </label>
      <label className="text-sm font-medium">
        Power (watts)
        <input name="watts" type="number" min="1" max="10000" required defaultValue={initial.watts} className={`${field} mt-1`} />
      </label>
      <label className="text-sm font-medium">
        Hours per day
        <input name="hours" type="number" min="0.5" max="24" step="0.5" required defaultValue={initial.hours} className={`${field} mt-1`} />
      </label>
      <label className="text-sm font-medium">
        Importance
        <select name="importance" defaultValue={initial.importance} className="select mt-1 w-full bg-base-100">
          <option value="5">5, essential</option>
          <option value="4">4, high</option>
          <option value="3">3, medium</option>
          <option value="2">2, low</option>
          <option value="1">1, optional</option>
        </select>
      </label>
      <label className="text-sm font-medium">
        Starts at
        <select name="start_hour" defaultValue={initial.start_hour} className="select mt-1 w-full bg-base-100">
          {HOURS.map((hour) => <option key={hour} value={hour}>{formatHour(hour)}</option>)}
        </select>
      </label>
      <div className="col-span-2 flex gap-2">
        <button className="btn btn-primary flex-1">
          {!editing && <Plus size={16} aria-hidden="true" />}
          {editing ? "Save changes" : "Add appliance"}
        </button>
        {editing && <button type="button" className="btn btn-ghost" onClick={onCancel}>Cancel</button>}
      </div>
    </form>
  );
}
