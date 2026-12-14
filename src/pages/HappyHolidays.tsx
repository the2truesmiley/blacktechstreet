import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Share2, Check } from "lucide-react";
import btsLogo from "@/assets/logo_bts_dark_glow.png";
import { useSEO } from "@/hooks/useSEO";

const PAGE_URL = "https://blacktechstreet.ai/holidays";

// Deterministic random numbers so the skyline's lit windows look the same on every load.
function seeded(seed: number) {
  let t = seed >>> 0;
  return () => {
    t += 0x6d2b79f5;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r ^= r + Math.imul(r ^ (r >>> 7), 61 | r);
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
}

type Tower = {
  x: number;
  w: number;
  h: number;
  top?: "flat" | "pyramid" | "spire" | "crown" | "fins" | "steps";
};

// Skyline drawn on a 2400 x 600 canvas (wide, so it scales by height and never
// grows into the message on wide screens); ground line at y = 600.
// Downtown Tulsa landmarks, simplified: 320 South Boston (deco spire),
// Mid-Continent Tower (stepped crown), BOK Tower (tallest, vertical fins),
// First Place Tower (flat box), Philtower (steep pyramid roof).
const FAR: Tower[] = (() => {
  const rand = seeded(74106);
  const out: Tower[] = [];
  let x = 20;
  while (x < 2380) {
    const w = 55 + Math.floor(rand() * 40);
    // Keep the far row low near the landmarks so the downtown towers stand out.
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

function windowsFor(t: Tower, rand: () => number, litChance: number, base = 600) {
  const out: { x: number; y: number; w: number; h: number; o: number }[] = [];
  const cols = Math.max(2, Math.floor((t.w - 10) / 11));
  const rows = Math.floor((t.h - 24) / 14);
  const colGap = (t.w - 10) / cols;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      if (rand() > litChance) continue;
      out.push({
        x: t.x + 5 + c * colGap + colGap / 2 - 2.5,
        y: base - t.h + 18 + r * 14,
        w: 5,
        h: 7,
        o: 0.35 + rand() * 0.6,
      });
    }
  }
  return out;
}

function TowerShape({ t, fill }: { t: Tower; fill: string }) {
  const y = 600 - t.h;
  const cx = t.x + t.w / 2;
  return (
    <g>
      <rect x={t.x} y={y} width={t.w} height={t.h} fill={fill} />
      {t.top === "spire" && (
        <>
          <rect x={t.x + 10} y={y - 18} width={t.w - 20} height={18} fill={fill} />
          <rect x={t.x + 22} y={y - 34} width={t.w - 44} height={16} fill={fill} />
          <rect x={cx - 2} y={y - 90} width={4} height={56} fill={fill} />
          {/* snow */}
          <rect x={t.x - 2} y={y - 2} width={t.w + 4} height={4} rx={2} fill="#eef4ff" />
          <rect x={t.x + 8} y={y - 20} width={t.w - 16} height={4} rx={2} fill="#eef4ff" />
          <rect x={t.x + 20} y={y - 36} width={t.w - 40} height={4} rx={2} fill="#eef4ff" />
        </>
      )}
      {t.top === "crown" && (
        <>
          <rect x={t.x + 8} y={y - 22} width={t.w - 16} height={22} fill={fill} />
          <polygon points={`${t.x + 16},${y - 22} ${cx},${y - 58} ${t.x + t.w - 16},${y - 22}`} fill={fill} />
          <rect x={t.x - 2} y={y - 2} width={t.w + 4} height={4} rx={2} fill="#eef4ff" />
          <rect x={t.x + 6} y={y - 24} width={t.w - 12} height={4} rx={2} fill="#eef4ff" />
          <polyline points={`${t.x + 22},${y - 27} ${cx},${y - 55} ${t.x + t.w - 22},${y - 27}`} fill="none" stroke="#eef4ff" strokeWidth={3} strokeLinecap="round" />
        </>
      )}
      {t.top === "fins" && (
        <>
          {Array.from({ length: 6 }).map((_, i) => (
            <rect key={i} x={t.x + 6 + i * ((t.w - 12) / 6)} y={y} width={1.2} height={t.h} fill="#1c2b45" />
          ))}
          <rect x={t.x - 2} y={y - 2} width={t.w + 4} height={5} rx={2.5} fill="#eef4ff" />
          <rect x={cx - 1.5} y={y - 26} width={3} height={24} fill={fill} />
          <circle cx={cx} cy={y - 28} r={3} className="bts-beacon" fill="#ff4d4d" />
        </>
      )}
      {t.top === "pyramid" && (
        <>
          <polygon points={`${t.x - 2},${y} ${cx},${y - 70} ${t.x + t.w + 2},${y}`} fill={fill} />
          <polyline points={`${t.x + 4},${y - 3} ${cx},${y - 66} ${t.x + t.w - 4},${y - 3}`} fill="none" stroke="#eef4ff" strokeWidth={3} strokeLinecap="round" />
          <rect x={cx - 1} y={y - 84} width={2} height={16} fill={fill} />
        </>
      )}
      {t.top === "steps" && (
        <>
          <rect x={t.x + 10} y={y - 16} width={t.w - 20} height={16} fill={fill} />
          <rect x={t.x - 2} y={y - 2} width={t.w + 4} height={4} rx={2} fill="#eef4ff" />
          <rect x={t.x + 8} y={y - 18} width={t.w - 16} height={4} rx={2} fill="#eef4ff" />
        </>
      )}
      {(!t.top || t.top === "flat") && (
        <rect x={t.x - 2} y={y - 2} width={t.w + 4} height={5} rx={2.5} fill="#eef4ff" />
      )}
    </g>
  );
}

function Skyline() {
  const { farWindows, mainWindows, shops, lights } = useMemo(() => {
    const rand = seeded(1921);
    const farWindows = FAR.flatMap((t) => windowsFor(t, rand, 0.18, 560));
    const mainWindows = MAIN.flatMap((t) => windowsFor(t, rand, 0.32));
    // Greenwood Avenue storefront row across the foreground.
    const shops: { x: number; w: number; h: number }[] = [];
    let x = -10;
    while (x < 2410) {
      const w = 90 + Math.floor(rand() * 70);
      shops.push({ x, w, h: 78 + Math.floor(rand() * 44) });
      x += w + 2;
    }
    // A string of holiday lights draped along the storefront row.
    const lights: { x: number; y: number; c: string; d: number }[] = [];
    const colors = ["#10b981", "#f5c242", "#ef4444", "#f8fafc"];
    for (let i = 0; i < 120; i++) {
      const lx = i * 20 + 10;
      const sag = Math.sin(((lx % 200) / 200) * Math.PI) * 14;
      lights.push({ x: lx, y: 506 + sag, c: colors[i % colors.length], d: rand() * 3 });
    }
    return { farWindows, mainWindows, shops, lights };
  }, []);

  return (
    <svg
      viewBox="0 0 2400 600"
      preserveAspectRatio="xMidYMax slice"
      className="absolute inset-x-0 bottom-0 h-[46vh] min-h-[300px] w-full"
      role="img"
      aria-label="Snow falling over the downtown Tulsa skyline and the storefronts of Greenwood Avenue at night"
    >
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
            <rect x={t.x} y={600 - t.h} width={t.w} height={t.h} fill="#0f1b30" />
            <rect x={t.x - 2} y={598 - t.h} width={t.w + 4} height={4} rx={2} fill="#c8d6ee" opacity={0.7} />
          </g>
        ))}
      </g>
      {farWindows.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} fill="#f5c56b" opacity={w.o * 0.45} />
      ))}

      {/* Downtown landmarks */}
      {MAIN.map((t, i) => (
        <TowerShape key={i} t={t} fill="#0b1426" />
      ))}
      {mainWindows.map((w, i) => (
        <rect key={i} x={w.x} y={w.y} width={w.w} height={w.h} fill="#ffd27a" opacity={w.o} />
      ))}

      {/* Greenwood storefronts */}
      {shops.map((s, i) => {
        const y = 600 - s.h;
        return (
          <g key={i}>
            <rect x={s.x} y={y} width={s.w} height={s.h} fill="#140d12" />
            <rect x={s.x - 3} y={y - 6} width={s.w + 6} height={8} fill="#1d1218" />
            <rect x={s.x - 4} y={y - 9} width={s.w + 8} height={6} rx={3} fill="#f1f6ff" />
            {/* upper windows */}
            {[0.18, 0.5, 0.82].map((p, j) => (
              <rect key={j} x={s.x + s.w * p - 8} y={y + 12} width={16} height={22} rx={1} fill="#ffcf73" opacity={0.85} />
            ))}
            {/* shop window and door */}
            <rect x={s.x + 10} y={600 - 42} width={s.w * 0.55} height={30} fill="#ffb84d" opacity={0.75} />
            <rect x={s.x + s.w - 30} y={600 - 46} width={18} height={40} fill="#2a1a20" />
          </g>
        );
      })}

      {/* String lights */}
      <path
        d={Array.from({ length: 12 }, (_, i) => `M${i * 200},506 Q${i * 200 + 100},534 ${i * 200 + 200},506`).join(" ")}
        fill="none"
        stroke="#3a2a30"
        strokeWidth={1.2}
      />
      {lights.map((l, i) => (
        <circle key={i} cx={l.x} cy={l.y} r={3.2} fill={l.c} className="bts-twinkle" style={{ animationDelay: `${l.d}s` }} />
      ))}

      {/* Street lamps */}
      {[180, 620, 1040, 1480, 1900, 2300].map((x) => (
        <g key={x}>
          <circle cx={x} cy={528} r={34} fill="url(#hol-lamp)" />
          <rect x={x - 2} y={528} width={4} height={62} fill="#0a0a0f" />
          <rect x={x - 7} y={520} width={14} height={10} rx={2} fill="#ffe3a3" />
          <rect x={x - 9} y={516} width={18} height={4} rx={2} fill="#f1f6ff" />
        </g>
      ))}

      {/* Snowy ground */}
      <path d="M0,588 C200,578 400,594 600,586 C800,578 1000,594 1200,586 C1400,578 1600,594 1800,586 C2000,578 2200,594 2400,584 L2400,600 L0,600 Z" fill="url(#hol-ground)" />
    </svg>
  );
}

function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let width = 0;
    let height = 0;
    let raf = 0;
    type Flake = { x: number; y: number; r: number; vy: number; sway: number; phase: number; a: number };
    let flakes: Flake[] = [];

    const make = (anywhere: boolean): Flake => {
      const depth = Math.random();
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -10,
        r: 0.8 + depth * 2.6,
        vy: 0.35 + depth * 1.1,
        sway: 0.3 + Math.random() * 0.9,
        phase: Math.random() * Math.PI * 2,
        a: 0.45 + depth * 0.5,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = window.innerWidth;
      height = window.innerHeight;
      canvas.width = width * dpr;
      canvas.height = height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.min(320, Math.round((width * height) / 5200));
      flakes = Array.from({ length: target }, () => make(true));
      if (reduced) draw();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.globalAlpha = f.a;
        ctx.beginPath();
        ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
        ctx.fillStyle = "#ffffff";
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    let t = 0;
    const tick = () => {
      t += 0.01;
      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        f.y += f.vy;
        f.x += Math.sin(t * 2 + f.phase) * f.sway * 0.4 + 0.15;
        if (f.y > height + 10 || f.x > width + 10) flakes[i] = make(false);
      }
      draw();
      raf = requestAnimationFrame(tick);
    };

    const onVisibility = () => {
      cancelAnimationFrame(raf);
      if (!document.hidden && !reduced) raf = requestAnimationFrame(tick);
    };

    resize();
    window.addEventListener("resize", resize);
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduced) raf = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  return <canvas ref={canvasRef} className="pointer-events-none fixed inset-0 z-20" aria-hidden="true" />;
}

const HappyHolidays = () => {
  const [copied, setCopied] = useState(false);

  useSEO({
    title: "Happy Holidays | Black Tech Street",
    description: "Happy holidays from all of us at Black Tech Street in Greenwood, Tulsa.",
    ogUrl: PAGE_URL,
    canonical: PAGE_URL,
  });

  const share = async () => {
    const data = { title: "Happy Holidays from Black Tech Street", url: PAGE_URL };
    try {
      if (navigator.share) {
        await navigator.share(data);
        return;
      }
      await navigator.clipboard.writeText(PAGE_URL);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2200);
    } catch {
      /* share sheet dismissed */
    }
  };

  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-[#050914] text-white">
      <style>{`
        @keyframes bts-twinkle { 0%,100% { opacity: 1 } 50% { opacity: .35 } }
        @keyframes bts-beacon { 0%,70%,100% { opacity: .15 } 80% { opacity: 1 } }
        .bts-twinkle { animation: bts-twinkle 2.4s ease-in-out infinite; }
        .bts-beacon { animation: bts-beacon 2.8s linear infinite; }
        @media (prefers-reduced-motion: reduce) { .bts-twinkle, .bts-beacon { animation: none; } }
      `}</style>

      {/* Night sky */}
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 70% at 50% 100%, rgba(16,185,129,0.22) 0%, rgba(16,185,129,0) 55%), linear-gradient(180deg, #03060f 0%, #08142a 55%, #0d2038 100%)",
        }}
      />

      <Skyline />
      <Snowfall />

      <div className="relative z-30 mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-6 pt-[7vh] text-center [text-shadow:0_2px_18px_rgba(3,6,15,0.85)]">
        <Link to="/" aria-label="Black Tech Street home" className="block w-44 sm:w-56">
          <div className="aspect-[1080/400] overflow-hidden">
            <img src={btsLogo} alt="Black Tech Street" className="w-full -translate-y-[30%]" />
          </div>
        </Link>

        <p className="mt-8 font-display text-xs font-semibold uppercase tracking-[0.35em] text-emerald-400 sm:text-sm">
          Greenwood · Tulsa
        </p>
        <h1 className="mt-3 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl md:text-8xl">
          Happy
          <br />
          <span className="bg-gradient-to-r from-emerald-300 via-white to-amber-300 bg-clip-text text-transparent [text-shadow:none]">
            Holidays
          </span>
        </h1>
        <p className="mt-6 max-w-md text-base text-slate-200 sm:text-lg">
          Thank you for building with us this year. From all of us at Black Tech Street, wishing you rest, warmth, and a
          bright new year.
        </p>

        <button
          type="button"
          onClick={share}
          className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium backdrop-blur transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
        >
          {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
          {copied ? "Link copied" : "Share this card"}
        </button>
      </div>
    </main>
  );
};

export default HappyHolidays;
