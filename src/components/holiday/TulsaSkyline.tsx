import { useMemo } from "react";
import { seeded } from "./holidayUtils";

type Tower = { x: number; w: number; h: number; top?: "flat" | "pyramid" | "spire" | "crown" | "fins" | "steps" };

// Drawn on a 2400 x 600 canvas (wide, so it scales by height and never grows into
// the message on wide screens); ground line at y = 600. Downtown Tulsa landmarks,
// simplified: 320 South Boston (deco spire), Mid-Continent Tower (stepped crown),
// BOK Tower (tallest, vertical fins), First Place Tower, Philtower (pyramid roof).
const FAR: Tower[] = (() => {
  const rand = seeded(74106);
  const out: Tower[] = [];
  // Extends past both edges so wider crops (viewBox "-300 0 3000 600") stay filled.
  let x = -400;
  while (x < 2780) {
    const w = 55 + Math.floor(rand() * 40);
    const nearCenter = x > 820 && x < 1580;
    out.push({ x, w, h: (nearCenter ? 110 : 130) + Math.floor(rand() * 90) });
    x += w + 12 + Math.floor(rand() * 30);
  }
  return out;
})();

const MAIN: Tower[] = [
  { x: 890, w: 80, h: 220, top: "flat" },
  { x: 980, w: 72, h: 260, top: "spire" },
  { x: 1062, w: 84, h: 300, top: "crown" },
  { x: 1158, w: 76, h: 420, top: "fins" },
  { x: 1246, w: 96, h: 335, top: "flat" },
  { x: 1354, w: 70, h: 225, top: "pyramid" },
  { x: 1434, w: 78, h: 250, top: "steps" },
];

/** Outline of a tower as one path, used for both the fill and the neon line drawing. */
function outline(t: Tower, base = 600) {
  const y = base - t.h, r = t.x + t.w, cx = t.x + t.w / 2;
  switch (t.top) {
    case "spire":
      return `M${t.x},${base} V${y} H${t.x + 10} V${y - 18} H${t.x + 22} V${y - 34} H${cx - 2} V${y - 90} H${cx + 2} V${y - 34} H${r - 22} V${y - 18} H${r - 10} V${y} H${r} V${base}`;
    case "crown":
      return `M${t.x},${base} V${y} H${t.x + 8} V${y - 22} H${t.x + 16} L${cx},${y - 58} L${r - 16},${y - 22} H${r - 8} V${y} H${r} V${base}`;
    case "pyramid":
      return `M${t.x},${base} V${y} L${cx},${y - 70} V${y - 84} V${y - 70} L${r},${y} V${base}`;
    case "steps":
      return `M${t.x},${base} V${y} H${t.x + 10} V${y - 16} H${r - 10} V${y} H${r} V${base}`;
    case "fins":
      return `M${t.x},${base} V${y} H${cx - 1.5} V${y - 26} H${cx + 1.5} V${y} H${r} V${base}`;
    default:
      return `M${t.x},${base} V${y} H${r} V${base}`;
  }
}

/** Snow resting on each roof ledge. */
function snowCaps(t: Tower, base = 600) {
  const y = base - t.h, r = t.x + t.w, cx = t.x + t.w / 2;
  const ledge = (x1: number, x2: number, yy: number) => `M${x1},${yy} H${x2}`;
  switch (t.top) {
    case "spire":
      return [ledge(t.x - 1, r + 1, y), ledge(t.x + 9, r - 9, y - 18), ledge(t.x + 21, r - 21, y - 34)];
    case "crown":
      return [ledge(t.x - 1, r + 1, y), ledge(t.x + 7, r - 7, y - 22), `M${t.x + 21},${y - 26} L${cx},${y - 55} L${r - 21},${y - 26}`];
    case "pyramid":
      return [`M${t.x + 4},${y - 3} L${cx},${y - 66} L${r - 4},${y - 3}`];
    case "steps":
      return [ledge(t.x - 1, r + 1, y), ledge(t.x + 9, r - 9, y - 16)];
    default:
      return [ledge(t.x - 1, r + 1, y)];
  }
}

function windowsFor(t: Tower, rand: () => number, litChance: number, base = 600) {
  const out: { x: number; y: number; o: number; d: number; flicker: boolean }[] = [];
  const cols = Math.max(2, Math.floor((t.w - 10) / 11));
  const rows = Math.floor((t.h - 24) / 14);
  const colGap = (t.w - 10) / cols;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rand() > litChance) continue;
      out.push({
        x: t.x + 5 + c * colGap + colGap / 2 - 2.5,
        y: base - t.h + 18 + r * 14,
        o: 0.35 + rand() * 0.6,
        d: 0.4 + rand() * 2.8,
        flicker: rand() < 0.015,
      });
    }
  }
  return out;
}

type Win = ReturnType<typeof windowsFor>[number];

/**
 * Lit windows merged into a handful of paths: one group per "wave" band (distance
 * from BOK Tower), three brightness levels each. A few dozen animated elements
 * instead of ~1,000 keeps the intro smooth on phones. Flickering windows stay separate.
 */
function WindowWaves({ wins, bandWidth, maxBand, fill, scale = 1, start, step, size }: {
  wins: Win[]; bandWidth: number; maxBand: number; fill: string; scale?: number; start: number; step: number;
  size: { w: number; h: number; dx: number; dy: number };
}) {
  const bands = new Map<number, string[]>();
  const flickers: Win[] = [];
  for (const w of wins) {
    if (w.flicker) { flickers.push(w); continue; }
    const band = Math.min(maxBand, Math.floor(Math.abs(w.x - 1196) / bandWidth));
    const level = w.o < 0.55 ? 0 : w.o < 0.78 ? 1 : 2;
    const key = band * 3 + level;
    const arr = bands.get(key) ?? [];
    arr.push(`M${(w.x + size.dx).toFixed(1)},${w.y + size.dy}h${size.w}v${size.h}h${-size.w}z`);
    bands.set(key, arr);
  }
  const levels = [0.45, 0.68, 0.92];
  return (
    <>
      {[...bands.entries()].map(([key, d]) => (
        <path
          key={key}
          d={d.join("")}
          fill={fill}
          className="hol-on"
          style={{ ["--o" as string]: levels[key % 3] * scale, animationDelay: `${start + Math.floor(key / 3) * step + (key % 3) * 0.12}s` }}
        />
      ))}
      {flickers.map((w, i) => (
        <rect key={i} x={w.x + size.dx} y={w.y + size.dy} width={size.w} height={size.h} fill={fill} className="hol-on hol-flicker" style={{ ["--o" as string]: w.o * scale, animationDelay: `${start + 0.6}s, ${4 + i * 0.9}s` }} />
      ))}
    </>
  );
}

type Props = {
  mode?: "night" | "neon";
  /** Crop of the drawing to show (drawn on 2400 x 600, extended past both edges). */
  viewBox?: string;
  className?: string;
  /** Colour of the background buildings (lighter where the sky behind is lighter). */
  farFill?: string;
};

export default function TulsaSkyline({ mode = "night", viewBox = "0 0 2400 600", className = "", farFill = "#0f1b30" }: Props) {
  const scene = useMemo(() => {
    const rand = seeded(1921);
    const farWindows = FAR.flatMap((t) => windowsFor(t, rand, 0.18, 560));
    const mainWindows = MAIN.flatMap((t) => windowsFor(t, rand, 0.32));
    const shops: { x: number; w: number; h: number }[] = [];
    let x = -410;
    while (x < 2810) {
      const w = 90 + Math.floor(rand() * 70);
      shops.push({ x, w, h: 78 + Math.floor(rand() * 44) });
      x += w + 2;
    }
    // String lights in four colour groups; the groups twinkle in turn (a chase).
    const colors = ["#10b981", "#f5c242", "#ef4444", "#f8fafc"];
    const lights = colors.map(() => [] as string[]);
    for (let i = 0; i < 160; i++) {
      const lx = i * 20 - 390;
      const ly = 506 + Math.sin((((lx + 400) % 200) / 200) * Math.PI) * 14;
      lights[i % 4].push(`M${lx - 3.2},${ly.toFixed(1)}a3.2,3.2 0 1,0 6.4,0a3.2,3.2 0 1,0 -6.4,0`);
    }
    return { farWindows, mainWindows, shops, lights: lights.map((d, i) => ({ d: d.join(""), c: colors[i] })) };
  }, []);

  const label = "Snow falling over the downtown Tulsa skyline at night";

  if (mode === "neon") {
    return (
      <svg viewBox={viewBox} preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label={label}>
        <defs>
          <filter id="neon-glow" x="-20%" y="-20%" width="140%" height="140%">
            <feGaussianBlur stdDeviation="3" result="b" />
            <feMerge>
              <feMergeNode in="b" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          <linearGradient id="neon-beam" x1="0" x2="1">
            <stop offset="0" stopColor="#34d399" stopOpacity="0" />
            <stop offset="0.5" stopColor="#a7f3d0" stopOpacity="0.9" />
            <stop offset="1" stopColor="#34d399" stopOpacity="0" />
          </linearGradient>
        </defs>
        <g transform="translate(0,-40)" opacity={0.45}>
          {FAR.map((t, i) => (
            <path key={i} d={outline(t)} pathLength={1} className="hol-draw" style={{ animationDelay: `${0.2 + (Math.abs(t.x - 1196) / 2400) * 1.6}s` }} fill="#071322" stroke="#1f9d7a" strokeWidth={1.5} />
          ))}
        </g>
        <g filter="url(#neon-glow)">
          {MAIN.map((t, i) => (
            <path key={i} d={outline(t)} pathLength={1} className="hol-draw" style={{ animationDelay: `${0.4 + Math.abs(t.x + t.w / 2 - 1196) / 600}s` }} fill="#050d1a" stroke="#34d399" strokeWidth={2.2} strokeLinejoin="round" />
          ))}
          {MAIN.flatMap((t, i) =>
            snowCaps(t).map((d, j) => (
              <path key={`${i}-${j}`} d={d} className="hol-fade" style={{ animationDelay: `${2 + i * 0.08}s` }} fill="none" stroke="#f0fdf4" strokeWidth={3} strokeLinecap="round" />
            )),
          )}
        </g>
        {/* Beacon sits outside the glow filter so its blinking does not re-blur the whole skyline. */}
        <circle cx={1196} cy={154} r={9} fill="#ff4d4d" opacity={0.25} className="hol-beacon" />
        <circle cx={1196} cy={154} r={3.5} fill="#ff6b6b" className="hol-beacon" />
        <WindowWaves wins={scene.mainWindows} bandWidth={60} maxBand={5} fill="#6ee7b7" start={2} step={0.18} size={{ w: 3, h: 3, dx: 1, dy: 2 }} />
        {/* Ground line with light pulses racing outward along it. */}
        <path d="M-400,599 H2800" stroke="#34d399" strokeWidth={6} opacity={0.18} />
        <path d="M-400,599 H2800" stroke="#34d399" strokeWidth={1.6} />
        <path d="M1196,599 H2800" pathLength={1} stroke="url(#neon-beam)" strokeWidth={3} strokeLinecap="round" className="hol-pulse" />
        <path d="M1196,599 H-400" pathLength={1} stroke="#a7f3d0" strokeWidth={3} strokeLinecap="round" className="hol-pulse" />
      </svg>
    );
  }

  return (
    <svg viewBox={viewBox} preserveAspectRatio="xMidYMax slice" className={className} role="img" aria-label={label}>
      <defs>
        <linearGradient id="hol-ground" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#f1f6ff" />
          <stop offset="1" stopColor="#c9d6ea" />
        </linearGradient>
        <radialGradient id="hol-lamp" cx="0.5" cy="0.5" r="0.5">
          <stop offset="0" stopColor="#ffd98a" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
        </radialGradient>
      </defs>

      {/* Far buildings */}
      <g transform="translate(0,-40)">
        <path d={FAR.map((t) => outline(t)).join(" ")} fill={farFill} />
        <path d={FAR.map((t) => snowCaps(t)[0]).join(" ")} stroke="#c8d6ee" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
      </g>
      <WindowWaves wins={scene.farWindows} bandWidth={260} maxBand={6} fill="#f5c56b" scale={0.45} start={0.9} step={0.22} size={{ w: 5, h: 7, dx: 0, dy: 0 }} />

      {/* Downtown landmarks */}
      {MAIN.map((t, i) => (
        <g key={i}>
          <path d={outline(t)} fill="#0b1426" />
          {t.top === "fins" &&
            Array.from({ length: 6 }).map((_, k) => (
              <rect key={k} x={t.x + 6 + k * ((t.w - 12) / 6)} y={600 - t.h} width={1.2} height={t.h} fill="#1c2b45" />
            ))}
          {snowCaps(t).map((d, j) => (
            <path key={j} d={d} fill="none" stroke="#eef4ff" strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
          ))}
        </g>
      ))}
      <circle cx={1196} cy={154} r={9} fill="#ff4d4d" opacity={0.25} className="hol-beacon" />
      <circle cx={1196} cy={154} r={3} fill="#ff6b6b" className="hol-beacon" />
      <WindowWaves wins={scene.mainWindows} bandWidth={60} maxBand={5} fill="#ffd27a" start={0.5} step={0.2} size={{ w: 5, h: 7, dx: 0, dy: 0 }} />

      {/* Storefront row */}
      {scene.shops.map((s, i) => {
        const y = 600 - s.h;
        return (
          <g key={i}>
            <rect x={s.x} y={y} width={s.w} height={s.h} fill="#140d12" />
            <rect x={s.x - 3} y={y - 6} width={s.w + 6} height={8} fill="#1d1218" />
            <rect x={s.x - 4} y={y - 9} width={s.w + 8} height={6} rx={3} fill="#f1f6ff" />
            {[0.18, 0.5, 0.82].map((p, j) => (
              <rect key={j} x={s.x + s.w * p - 8} y={y + 12} width={16} height={22} rx={1} fill="#ffcf73" opacity={0.85} />
            ))}
            <rect x={s.x + 10} y={558} width={s.w * 0.55} height={30} fill="#ffb84d" opacity={0.75} />
            <rect x={s.x + s.w - 30} y={554} width={18} height={40} fill="#2a1a20" />
          </g>
        );
      })}

      {/* String lights: four colour groups twinkling in turn */}
      <path d={Array.from({ length: 16 }, (_, i) => `M${i * 200 - 400},506 Q${i * 200 - 300},534 ${i * 200 - 200},506`).join(" ")} fill="none" stroke="#3a2a30" strokeWidth={1.2} />
      {scene.lights.map((l, i) => (
        <path key={i} d={l.d} fill={l.c} className="hol-twinkle" style={{ animationDelay: `${i * 0.6}s` }} />
      ))}

      {[-220, 180, 620, 1040, 1480, 1900, 2300, 2700].map((x) => (
        <g key={x}>
          <circle cx={x} cy={528} r={34} fill="url(#hol-lamp)" />
          <rect x={x - 2} y={528} width={4} height={62} fill="#0a0a0f" />
          <rect x={x - 7} y={520} width={14} height={10} rx={2} fill="#ffe3a3" />
          <rect x={x - 9} y={516} width={18} height={4} rx={2} fill="#f1f6ff" />
        </g>
      ))}

      <path d={`M-400,588 ${Array.from({ length: 8 }, (_, i) => `C${i * 400 - 200},578 ${i * 400},594 ${i * 400 + 200},586`).join(" ")} L2800,600 L-400,600 Z`} fill="url(#hol-ground)" />
    </svg>
  );
}
