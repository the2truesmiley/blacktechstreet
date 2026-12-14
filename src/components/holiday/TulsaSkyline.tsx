import { useMemo } from "react";

// Deterministic random numbers so the skyline looks the same on every load.
export function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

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
        flicker: rand() < 0.04,
      });
    }
  }
  return out;
}

type Props = {
  mode?: "night" | "neon";
  /** Crop of the 2400 x 600 drawing to show. */
  viewBox?: string;
  className?: string;
};

export default function TulsaSkyline({ mode = "night", viewBox = "0 0 2400 600", className = "" }: Props) {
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
    const lights: { x: number; y: number; c: string }[] = [];
    const colors = ["#10b981", "#f5c242", "#ef4444", "#f8fafc"];
    for (let i = 0; i < 160; i++) {
      const lx = i * 20 - 390;
      lights.push({ x: lx, y: 506 + Math.sin((((lx + 400) % 200) / 200) * Math.PI) * 14, c: colors[i % colors.length] });
    }
    return { farWindows, mainWindows, shops, lights };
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
        </defs>
        <g transform="translate(0,-40)" opacity={0.45}>
          {FAR.map((t, i) => (
            <path key={i} d={outline(t)} pathLength={1} className="hol-draw" style={{ animationDelay: `${0.2 + (i % 9) * 0.08}s` }} fill="#071322" stroke="#1f9d7a" strokeWidth={1.5} />
          ))}
        </g>
        <g filter="url(#neon-glow)">
          {MAIN.map((t, i) => (
            <path key={i} d={outline(t)} pathLength={1} className="hol-draw" style={{ animationDelay: `${0.5 + i * 0.18}s` }} fill="#050d1a" stroke="#34d399" strokeWidth={2.2} strokeLinejoin="round" />
          ))}
          {MAIN.flatMap((t, i) =>
            snowCaps(t).map((d, j) => (
              <path key={`${i}-${j}`} d={d} className="hol-fade" style={{ animationDelay: `${2.2 + i * 0.1}s` }} fill="none" stroke="#f0fdf4" strokeWidth={3} strokeLinecap="round" />
            )),
          )}
          <circle cx={1196} cy={154} r={3.5} className="hol-beacon" fill="#ff4d4d" />
        </g>
        {scene.mainWindows.map((w, i) => (
          <rect key={i} x={w.x + 1} y={w.y + 2} width={3} height={3} rx={1.5} fill="#6ee7b7" className={w.flicker ? "hol-on hol-flicker" : "hol-on"} style={{ ["--o" as string]: w.o, animationDelay: `${2 + w.d}s` }} />
        ))}
        <path d="M-400,599 H2800" stroke="#34d399" strokeWidth={2} filter="url(#neon-glow)" />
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
        {FAR.map((t, i) => (
          <g key={i}>
            <path d={outline(t)} fill="#0f1b30" />
            <path d={snowCaps(t)[0]} stroke="#c8d6ee" strokeWidth={4} strokeLinecap="round" opacity={0.7} />
          </g>
        ))}
      </g>
      {scene.farWindows.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width={5} height={7} fill="#f5c56b" className="hol-on" style={{ ["--o" as string]: w.o * 0.45, animationDelay: `${w.d}s` }} />
      ))}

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
      <circle cx={1196} cy={154} r={3} className="hol-beacon" fill="#ff4d4d" />
      {scene.mainWindows.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width={5} height={7} fill="#ffd27a" className={w.flicker ? "hol-on hol-flicker" : "hol-on"} style={{ ["--o" as string]: w.o, animationDelay: `${w.d}s` }} />
      ))}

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

      {/* String lights, twinkling in a slow chase */}
      <path d={Array.from({ length: 16 }, (_, i) => `M${i * 200 - 400},506 Q${i * 200 - 300},534 ${i * 200 - 200},506`).join(" ")} fill="none" stroke="#3a2a30" strokeWidth={1.2} />
      {scene.lights.map((l, i) => (
        <circle key={i} cx={l.x} cy={l.y} r={3.2} fill={l.c} className="hol-twinkle" style={{ animationDelay: `${(i % 12) * 0.2}s` }} />
      ))}

      {[-220, 180, 620, 1040, 1480, 1900, 2300, 2700].map((x) => (
        <g key={x}>
          <circle cx={x} cy={528} r={34} fill="url(#hol-lamp)" className="hol-glow" />
          <rect x={x - 2} y={528} width={4} height={62} fill="#0a0a0f" />
          <rect x={x - 7} y={520} width={14} height={10} rx={2} fill="#ffe3a3" />
          <rect x={x - 9} y={516} width={18} height={4} rx={2} fill="#f1f6ff" />
        </g>
      ))}

      <path d={`M-400,588 ${Array.from({ length: 8 }, (_, i) => `C${i * 400 - 200},578 ${i * 400},594 ${i * 400 + 200},586`).join(" ")} L2800,600 L-400,600 Z`} fill="url(#hol-ground)" />
    </svg>
  );
}

/** Keyframes shared by the skyline and the holiday page variations. */
export const holidayStyles = `
  @keyframes hol-on { from { opacity: 0 } to { opacity: var(--o, 1) } }
  @keyframes hol-flicker { 0%, 92%, 100% { opacity: var(--o, 1) } 94%, 97% { opacity: .08 } }
  @keyframes hol-twinkle { 0%, 100% { opacity: 1 } 50% { opacity: .3 } }
  @keyframes hol-beacon { 0%, 70%, 100% { opacity: .15 } 80% { opacity: 1 } }
  @keyframes hol-glow { 0%, 100% { opacity: .85 } 50% { opacity: 1 } }
  @keyframes hol-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
  @keyframes hol-fade { from { opacity: 0 } to { opacity: 1 } }
  @keyframes hol-rise { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
  @keyframes hol-shimmer { from { background-position: 0% 50% } to { background-position: 200% 50% } }
  @keyframes hol-aurora { 0%, 100% { transform: translate3d(-6%, 0, 0) scale(1) } 50% { transform: translate3d(6%, -4%, 0) scale(1.12) } }
  @keyframes hol-star { 0% { opacity: 0; transform: translate(0, 0) rotate(-24deg) } 4% { opacity: 1 } 12% { opacity: 0; transform: translate(-340px, 150px) rotate(-24deg) } 100% { opacity: 0; transform: translate(-340px, 150px) rotate(-24deg) } }
  @keyframes hol-wobble { 0%, 100% { transform: rotate(0) } 20% { transform: rotate(-4deg) } 45% { transform: rotate(3deg) } 70% { transform: rotate(-1.5deg) } }
  @keyframes hol-grid { from { background-position: 0 0 } to { background-position: 0 48px } }
  .hol-on { opacity: 0; animation: hol-on 1.2s ease-out forwards; }
  .hol-on.hol-flicker { animation: hol-on 1.2s ease-out forwards, hol-flicker 7s 4s infinite; }
  .hol-twinkle { animation: hol-twinkle 2.4s ease-in-out infinite; }
  .hol-beacon { animation: hol-beacon 2.8s linear infinite; }
  .hol-glow { animation: hol-glow 3s ease-in-out infinite; }
  .hol-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: hol-draw 1.8s cubic-bezier(.6,.1,.3,1) forwards; }
  .hol-fade { opacity: 0; animation: hol-fade 1s ease-out forwards; }
  .hol-rise { opacity: 0; animation: hol-rise .9s cubic-bezier(.2,.7,.2,1) forwards; }
  .hol-shimmer { background-size: 200% 100%; animation: hol-shimmer 6s linear infinite; }
  .hol-aurora { animation: hol-aurora 18s ease-in-out infinite; }
  .hol-star { animation: hol-star 11s ease-out infinite; }
  .hol-wobble { animation: hol-wobble .9s ease-out; }
  .hol-grid { animation: hol-grid 2.4s linear infinite; }
  @media (prefers-reduced-motion: reduce) {
    .hol-on, .hol-draw, .hol-fade, .hol-rise { animation: none; opacity: var(--o, 1); stroke-dashoffset: 0; transform: none; }
    .hol-twinkle, .hol-beacon, .hol-glow, .hol-shimmer, .hol-aurora, .hol-star, .hol-wobble, .hol-grid, .hol-on.hol-flicker { animation: none; }
    .hol-star { display: none; }
  }
`;
