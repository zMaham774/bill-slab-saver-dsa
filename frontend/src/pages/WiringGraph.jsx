const short = (name) => (name.length > 12 ? `${name.slice(0, 11)}…` : name);

// Draws every possible wire, and highlights the ones the MST chose.
export default function WiringGraph({ rooms, links, wires }) {
  const height = Math.max(400, rooms.length * 90 + 40);
  const middle = height / 2;
  const gap = height / (rooms.length + 1);

  const points = {
    Solar: { x: 60, y: middle - 100 },
    "WAPDA Grid": { x: 60, y: middle + 100 },
    "Main Board": { x: 240, y: middle },
  };
  rooms.forEach((room, i) => {
    points[room.name] = { x: 450, y: gap * (i + 1) };
  });

  const chosen = (a, b) =>
    wires.find((w) => (w.from === a && w.to === b) || (w.from === b && w.to === a));
  const powered = (name) => wires.some((w) => w.from === name || w.to === name);

  const edge = (from, to, length, bend) => {
    const a = points[from];
    const b = points[to];
    const picked = Boolean(chosen(from, to));
    // Room-to-room wires curve to the right, so they don't hide behind rooms.
    const cx = bend ? Math.min(450 + bend, 625) : (a.x + b.x) / 2;
    const cy = (a.y + b.y) / 2;
    const t = bend ? 0.5 : 0.6;
    const mix = (p, c, q) => (1 - t) ** 2 * p + 2 * (1 - t) * t * c + t ** 2 * q;
    return (
      <g key={`${from}-${to}-${length}`}>
        <path d={`M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`} fill="none"
          className={picked ? "stroke-primary" : "stroke-base-300"}
          strokeWidth={picked ? 5 : 2} strokeDasharray={picked ? undefined : "6 6"} />
        <text x={mix(a.x, cx, b.x)} y={mix(a.y, cy, b.y) - 6} textAnchor="middle"
          className="fill-base-content text-xs">
          {length} m
        </text>
      </g>
    );
  };

  return (
    <div className="overflow-x-auto">
      <svg viewBox={`0 0 640 ${height}`} className="w-full min-w-[32rem]" role="img"
        aria-label="Wiring graph. Chosen wires are solid and unused wires are dashed.">
        {wires
          .filter((w) => w.to === "Main Board" || w.from === "Solar" || w.from === "WAPDA Grid")
          .map((w) => edge(w.from, "Main Board", w.length))}
        {rooms.map((room) => edge("Main Board", room.name, room.length))}
        {links.map((l) => {
          const span = Math.abs(points[l.from].y - points[l.to].y) / gap;
          return edge(l.from, l.to, l.length, 50 + span * 35);
        })}
        {Object.entries(points).map(([name, p]) => (
          <g key={name}>
            <circle cx={p.x} cy={p.y} r="22" strokeWidth="3"
              className={powered(name) ? "fill-primary stroke-primary" : "fill-base-100 stroke-base-300"} />
            <text x={p.x} y={p.y + 38} textAnchor="middle" className="fill-base-content text-sm font-medium">
              {short(name)}
            </text>
          </g>
        ))}
      </svg>
    </div>
  );
}