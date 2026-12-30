import { CircleAlert, Plus, Trash2, Zap } from "lucide-react";
import { motion } from "motion/react";
import { useEffect, useState } from "react";
import { getWiring, loadForm, saveForm } from "../api/wiring";
import WiringGraph from "./WiringGraph";

const medium = { choice: "10", exact: "" };
const metres = (d) => Number(d.choice === "exact" ? d.exact : d.choice);

function Card({ title, children }) {
  return (
    <motion.section initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }}
      className="rounded-3xl border border-base-300 bg-card p-6">
      <h2 className="mb-4 text-2xl font-semibold text-primary">{title}</h2>
      {children}
    </motion.section>
  );
}

// Dropdown for people who are not sure, number box for people who know.
function Distance({ label, value, onChange }) {
  return (
    <div className="flex flex-wrap gap-2">
      <select className="select w-48" aria-label={label} value={value.choice}
        onChange={(e) => onChange({ ...value, choice: e.target.value })}>
        <option value="5">Near (about 5 m)</option>
        <option value="10">Medium (about 10 m)</option>
        <option value="15">Far (about 15 m)</option>
        <option value="exact">Exact metres</option>
      </select>
      {value.choice === "exact" && (
        <input className="input w-28" type="number" min="0" step="any" required
          placeholder="Metres" aria-label={`${label} in metres`} value={value.exact}
          onChange={(e) => onChange({ ...value, exact: e.target.value })} />
      )}
    </div>
  );
}

function RemoveButton({ label, onClick }) {
  return (
    <button type="button" className="btn btn-ghost btn-square text-error" aria-label={label} onClick={onClick}>
      <Trash2 size={16} aria-hidden="true" />
    </button>
  );
}

export default function Solar() {
  const [rooms, setRooms] = useState([{ id: 1, name: "", distance: medium }]);
  const [links, setLinks] = useState([]);
  const [form, setForm] = useState({
    solar: medium, grid: medium,
    solar_rate: "", grid_rate: "", peak_rate: "",
    solarOn: true, peak: false,
  });
  const [result, setResult] = useState(null);
  const [error, setError] = useState("");
  const [loaded, setLoaded] = useState(false);

  // Bring back what was saved last time.
  useEffect(() => {
    loadForm()
      .then((saved) => {
        if (saved) {
          setRooms(saved.rooms);
          setLinks(saved.links);
          setForm(saved.form);
        }
        setLoaded(true);
      })
      .catch((problem) => setError(problem.message));
  }, []);

  // Save shortly after the last change. Nothing is saved until loading has worked.
  useEffect(() => {
    if (!loaded) return;
    const timer = setTimeout(() => {
      saveForm({ rooms, links, form }).catch((problem) => setError(problem.message));
    }, 600);
    return () => clearTimeout(timer);
  }, [rooms, links, form, loaded]);

  // Any change hides the old result, so it never shows outdated numbers.
  const clear = () => { setResult(null); setError(""); };
  const set = (key, value) => { clear(); setForm({ ...form, [key]: value }); };
  const changeRooms = (next) => { clear(); setRooms(next); };
  const changeLinks = (next) => { clear(); setLinks(next); };
  const editRoom = (id, key, value) =>
    changeRooms(rooms.map((r) => (r.id === id ? { ...r, [key]: value } : r)));
  const editLink = (id, key, value) =>
    changeLinks(links.map((l) => (l.id === id ? { ...l, [key]: value } : l)));

  // Removing a room also removes the connections that used it.
  const removeRoom = (id) => {
    changeRooms(rooms.filter((r) => r.id !== id));
    changeLinks(links.filter((l) => l.from !== String(id) && l.to !== String(id)));
  };

  // Connections remember room ids, so renaming a room doesn't break them.
  const roomName = (id) => rooms.find((r) => String(r.id) === id)?.name.trim() ?? "";

  async function submit(event) {
    event.preventDefault();
    clear();
    const sent = {
      rooms: rooms.map((r) => ({ name: r.name.trim(), length: metres(r.distance) })),
      links: links.map((l) => ({ from: roomName(l.from), to: roomName(l.to), length: metres(l.distance) })),
      solar_on: form.solarOn,
      peak_hours: form.peak,
      solar_length: metres(form.solar),
      grid_length: metres(form.grid),
      solar_rate: Number(form.solar_rate),
      grid_rate: Number(form.grid_rate),
      peak_rate: Number(form.peak_rate),
    };
    try {
      const data = await getWiring(sent);
      setResult({ ...data, sent });
    } catch (problem) {
      setError(problem.message);
    }
  }

  const rateInput = (key, label) => (
    <label className="flex flex-col gap-1 text-sm">
      {label}
      <input className="input w-full" type="number" min="0" step="any" required
        value={form[key]} onChange={(e) => set(key, e.target.value)} />
    </label>
  );

  const toggle = (key, label, disabled) => (
    <label className="flex items-center gap-2">
      <input type="checkbox" className="toggle toggle-primary" disabled={disabled}
        checked={form[key]} onChange={(e) => set(key, e.target.checked)} />
      {label}
    </label>
  );

  const roomSelect = (link, key, label) => (
    <select className="select w-40" aria-label={label} required value={link[key]}
      onChange={(e) => editLink(link.id, key, e.target.value)}>
      <option value="">{label}</option>
      {rooms.map((r, i) => (
        <option key={r.id} value={String(r.id)}>{r.name || `Room ${i + 1}`}</option>
      ))}
    </select>
  );

  if (!loaded && !error) {
    return <span className="loading loading-spinner loading-lg text-primary" aria-label="Loading" />;
  }

  return (
    <form onSubmit={submit} className="space-y-6">
      <div className="rounded-3xl bg-primary p-8 text-primary-content">
        <h1 className="text-3xl font-semibold">Solar and wiring paths</h1>
        <p className="mt-2">Add your rooms to see how power reaches each one.</p>
      </div>

      <div className="grid items-start gap-6 lg:grid-cols-[22rem_minmax(0,1fr)]">
        <Card title="Power source">
          <div className="space-y-4">
            {rateInput("solar_rate", "Solar cost per unit")}
            {rateInput("grid_rate", "Grid cost per unit")}
            {rateInput("peak_rate", "Peak-hour grid cost")}
            <p className="text-sm">Solar inverter to main board</p>
            <Distance label="Solar distance" value={form.solar} onChange={(v) => set("solar", v)} />
            <p className="text-sm">Grid meter to main board</p>
            <Distance label="Grid distance" value={form.grid} onChange={(v) => set("grid", v)} />
            {toggle("solarOn", "Use solar")}
            {toggle("peak", "Peak hours", form.solarOn)}
          </div>
        </Card>

        <div className="min-w-0 space-y-6">
          <Card title="Rooms">
            <div className="space-y-3">
              {rooms.map((room) => (
                <div key={room.id} className="flex flex-wrap gap-2">
                  <input className="input min-w-0 flex-1" placeholder="Room name" maxLength={40} required
                    value={room.name} onChange={(e) => editRoom(room.id, "name", e.target.value)} />
                  <Distance label="Room distance from main board" value={room.distance}
                    onChange={(v) => editRoom(room.id, "distance", v)} />
                  <RemoveButton label="Remove room" onClick={() => removeRoom(room.id)} />
                </div>
              ))}
              <button type="button" className="btn btn-outline btn-primary"
                onClick={() => changeRooms([...rooms, { id: Date.now(), name: "", distance: medium }])}>
                <Plus size={16} aria-hidden="true" /> Add room
              </button>
            </div>
          </Card>

          <Card title="Room connections (optional)">
            <div className="space-y-3">
              <p className="text-sm">Add these if two rooms are close to each other.</p>
              {links.map((link) => (
                <div key={link.id} className="flex flex-wrap gap-2">
                  {roomSelect(link, "from", "From room")}
                  {roomSelect(link, "to", "To room")}
                  <Distance label="Distance between rooms" value={link.distance}
                    onChange={(v) => editLink(link.id, "distance", v)} />
                  <RemoveButton label="Remove connection"
                    onClick={() => changeLinks(links.filter((l) => l.id !== link.id))} />
                </div>
              ))}
              <div className="flex flex-wrap gap-2">
                <button type="button" className="btn btn-outline btn-primary" disabled={rooms.length < 2}
                  onClick={() => changeLinks([...links, { id: Date.now(), from: "", to: "", distance: medium }])}>
                  <Plus size={16} aria-hidden="true" /> Add connection
                </button>
                <button type="submit" className="btn btn-primary">
                  <Zap size={16} aria-hidden="true" /> Show wiring paths
                </button>
              </div>
              {error && (
                <div role="alert" className="alert alert-error">
                  <CircleAlert size={18} aria-hidden="true" />
                  <span>{error}</span>
                </div>
              )}
            </div>
          </Card>

          {result && (
            <>
              <Card title="Wiring graph">
                <WiringGraph rooms={result.sent.rooms} links={result.sent.links} wires={result.wires} />
                <p className="text-sm">Solid lines are the chosen wires. Dashed lines were not needed.</p>
              </Card>
              <Card title="Chosen wires">
                <ul className="space-y-1">
                  {result.wires.map((wire) => (
                    <li key={wire.to}>{wire.from} → {wire.to}: {wire.length} m</li>
                  ))}
                </ul>
                <p className="mt-3 font-semibold text-primary">Estimated wire length: {result.total_length} m</p>
                <p>Current rate: {result.rate} per unit</p>
              </Card>
            </>
          )}
        </div>
      </div>
    </form>
  );
}