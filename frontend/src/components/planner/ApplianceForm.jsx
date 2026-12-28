import { Plus } from "lucide-react";

const HOURS = Array.from({ length: 24 }, (_, hour) => hour);
const HALF_HOURS = Array.from({ length: 48 }, (_, i) => i / 2);
const DAY_NAMES = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
export const formatHour = (hour) => `${hour % 12 || 12} ${hour < 12 ? "am" : "pm"}`;
const formatTime = (time) =>
  `${Math.floor(time) % 12 || 12}${time % 1 ? ":30" : ""} ${time < 12 ? "am" : "pm"}`;

export default function ApplianceForm({ editing, onSubmit, onCancel }) {
  const initial = editing ?? { name: "", watts: "", hours: 1, importance: 3, start_hour: 18 };
  const quantity = initial.quantity ?? 1;
  const days = initial.days ?? "1111111";
  const end = (initial.start_hour + initial.hours) % 24;

  async function handleSubmit(event) {
    event.preventDefault();
    const form = event.currentTarget;
    const values = new FormData(form);
    const ticked = values.getAll("day");
    const start = Number(values.get("start_hour"));
    const data = {
      name: values.get("name"),
      watts: Number(values.get("watts")),
      quantity: Number(values.get("quantity")),
      importance: Number(values.get("importance")),
      start_hour: start,
      // Same From and To means 24 hours. This also handles times that pass midnight.
      hours: (Number(values.get("end")) - start + 24) % 24 || 24,
      days: DAY_NAMES.map((day) => (ticked.includes(day) ? "1" : "0")).join(""),
    };
    if (await onSubmit(data)) form.reset();
  }

  const field = "input w-full bg-base-100";
  const select = "select mt-1 w-full bg-base-100";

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
        Quantity
        <input name="quantity" type="number" min="1" max="50" required defaultValue={quantity} className={`${field} mt-1`} />
      </label>
      <label className="text-sm font-medium">
        From
        <select name="start_hour" defaultValue={initial.start_hour} className={select}>
          {HOURS.map((hour) => <option key={hour} value={hour}>{formatHour(hour)}</option>)}
        </select>
      </label>
      <label className="text-sm font-medium">
        To
        <select name="end" defaultValue={end} className={select}>
          {HALF_HOURS.map((time) => <option key={time} value={time}>{formatTime(time)}</option>)}
        </select>
      </label>
      <fieldset className="col-span-2 text-sm">
        <legend className="mb-1 font-medium">Days used (same From and To means 24 hours)</legend>
        <div className="flex flex-wrap gap-3">
          {DAY_NAMES.map((day, i) => (
            <label key={day} className="flex items-center gap-1">
              <input type="checkbox" name="day" value={day} defaultChecked={days[i] === "1"} className="checkbox checkbox-primary checkbox-xs" />
              {day}
            </label>
          ))}
        </div>
      </fieldset>
      <label className="col-span-2 text-sm font-medium">
        Importance
        <select name="importance" defaultValue={initial.importance} className={select}>
          <option value="5">5, essential</option>
          <option value="4">4, high</option>
          <option value="3">3, medium</option>
          <option value="2">2, low</option>
          <option value="1">1, optional</option>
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