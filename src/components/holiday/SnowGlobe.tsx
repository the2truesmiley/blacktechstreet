import { useEffect, useRef } from "react";
import Snowfall, { type SnowHandle } from "./Snowfall";
import TulsaSkyline from "./TulsaSkyline";

/**
 * Tulsa in a snow globe: curved glass with rim light and a passing reflection,
 * a moonlit scene on a snow hill, glitter in the snow, and a lacquered pedestal.
 * Tap to shake; the globe tilts in 3D toward the pointer (or a dragging finger),
 * with the scene's layers shifting at different depths.
 */
export default function SnowGlobe({ size = "w-[min(72vw,320px)]" }: { size?: string }) {
  const snow = useRef<SnowHandle>(null);
  const wobble = useRef<HTMLDivElement>(null);
  const tilt = useRef<HTMLDivElement>(null);
  const far = useRef<HTMLDivElement>(null);
  const near = useRef<HTMLDivElement>(null);

  const shake = () => {
    snow.current?.shake();
    const el = wobble.current;
    if (!el) return;
    el.classList.remove("hol-wobble");
    void el.offsetWidth; // restart the CSS animation without remounting the scene
    el.classList.add("hol-wobble");
  };

  useEffect(() => {
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    // Shake once on arrival so visitors see what the globe does.
    const intro = window.setTimeout(shake, 1700);

    // Pointer tilt, eased every frame. Only transforms change, so it stays on the compositor.
    let raf = 0;
    const target = { x: 0, y: 0 };
    const cur = { x: 0, y: 0 };
    const onMove = (e: PointerEvent) => {
      const el = tilt.current;
      if (!el) return;
      if (e.pointerType === "touch" && e.buttons === 0) return;
      const box = el.getBoundingClientRect();
      const nx = (e.clientX - (box.left + box.width / 2)) / (window.innerWidth / 2);
      const ny = (e.clientY - (box.top + box.height / 2)) / (window.innerHeight / 2);
      target.x = Math.max(-1, Math.min(1, nx));
      target.y = Math.max(-1, Math.min(1, ny));
    };
    const onLeave = () => { target.x = 0; target.y = 0; };
    const frame = () => {
      raf = requestAnimationFrame(frame);
      // Settled: skip the style writes entirely until the pointer moves again.
      if (Math.abs(target.x - cur.x) < 0.0005 && Math.abs(target.y - cur.y) < 0.0005) return;
      cur.x += (target.x - cur.x) * 0.08;
      cur.y += (target.y - cur.y) * 0.08;
      if (tilt.current) tilt.current.style.transform = `rotateY(${cur.x * 10}deg) rotateX(${-cur.y * 7}deg)`;
      if (far.current) far.current.style.transform = `translate3d(${cur.x * -10}px, ${cur.y * -6}px, 0)`;
      if (near.current) near.current.style.transform = `translate3d(${cur.x * 6}px, ${cur.y * 3}px, 0)`;
    };
    raf = requestAnimationFrame(frame);
    window.addEventListener("pointermove", onMove, { passive: true });
    window.addEventListener("pointerup", onLeave, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    return () => {
      window.clearTimeout(intro);
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", onMove);
      window.removeEventListener("pointerup", onLeave);
      document.removeEventListener("pointerleave", onLeave);
    };
  }, []);

  return (
    <div className={`relative ${size} [perspective:900px]`}>
      {/* table: soft shadow and green light pooling under the pedestal */}
      <div className="pointer-events-none absolute -bottom-6 left-1/2 h-14 w-[120%] -translate-x-1/2 rounded-[50%] bg-[radial-gradient(closest-side,rgba(0,0,0,0.75),transparent)]" />
      <div className="hol-breathe pointer-events-none absolute -bottom-10 -inset-x-1/4 h-24 rounded-[50%] bg-[radial-gradient(closest-side,rgba(16,185,129,0.28),transparent)]" />

      <div ref={tilt} className="relative [transform-style:preserve-3d]" style={{ willChange: "transform" }}>
        <div ref={wobble} className="relative origin-bottom">
          <button
            type="button"
            onClick={shake}
            aria-label="Shake the snow globe"
            className="relative block aspect-square w-full rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 focus-visible:ring-offset-4 focus-visible:ring-offset-[#040812]"
          >
            {/* scene */}
            <div className="absolute inset-0 overflow-hidden rounded-full [transform:translateZ(0)]">
              <div className="absolute inset-0 bg-[radial-gradient(120%_90%_at_50%_100%,#17345a_0%,#0b1a33_45%,#050b18_100%)]" />
              <div ref={far} className="absolute inset-0">
                <svg viewBox="0 0 100 100" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <defs>
                    <radialGradient id="globe-moon-glow">
                      <stop offset="0" stopColor="#fff7d6" stopOpacity="0.55" />
                      <stop offset="1" stopColor="#fff7d6" stopOpacity="0" />
                    </radialGradient>
                    <mask id="globe-crescent">
                      <rect width="100" height="100" fill="white" />
                      <circle cx="74.6" cy="21.2" r="6.2" fill="black" />
                    </mask>
                  </defs>
                  <circle cx="72" cy="23" r="16" fill="url(#globe-moon-glow)" />
                  <circle cx="72" cy="23" r="6.5" fill="#fff4cf" mask="url(#globe-crescent)" />
                  {[[22, 26, 0.5], [34, 14, 0.4], [48, 22, 0.35], [58, 10, 0.45], [84, 40, 0.4], [16, 44, 0.35], [40, 34, 0.3], [88, 24, 0.3], [28, 52, 0.3]].map(([x, y, r], i) => (
                    <circle key={i} cx={x} cy={y} r={r} fill="#fff" className="hol-twinkle" style={{ animationDelay: `${i * 0.37}s`, animationDuration: `${2.6 + (i % 3)}s` }} />
                  ))}
                </svg>
                {/* warm city glow behind the towers */}
                <div className="absolute inset-x-0 bottom-[12%] h-[45%] bg-[radial-gradient(60%_70%_at_50%_100%,rgba(255,184,77,0.28),transparent)]" />
              </div>
              <div ref={near} className="absolute inset-0">
                <TulsaSkyline viewBox="800 40 800 560" farFill="#162a47" className="absolute inset-x-0 bottom-[15%] h-[74%] w-full" />
                {/* snow hill the city stands on */}
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 h-full w-full" aria-hidden="true">
                  <defs>
                    <linearGradient id="globe-hill" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0" stopColor="#f8fbff" />
                      <stop offset="0.45" stopColor="#dce7f6" />
                      <stop offset="1" stopColor="#9fb3cf" />
                    </linearGradient>
                    <radialGradient id="globe-hill-light" cx="0.5" cy="0" r="0.6">
                      <stop offset="0" stopColor="#ffd98a" stopOpacity="0.35" />
                      <stop offset="1" stopColor="#ffd98a" stopOpacity="0" />
                    </radialGradient>
                  </defs>
                  <ellipse cx="50" cy="97" rx="64" ry="16" fill="url(#globe-hill)" />
                  <ellipse cx="50" cy="97" rx="64" ry="16" fill="url(#globe-hill-light)" />
                  {[[30, 86], [44, 84.5], [57, 85], [69, 87], [38, 90], [62, 91], [50, 88]].map(([x, y], i) => (
                    <circle key={i} cx={x} cy={y} r={0.45} fill="#fff" className="hol-twinkle" style={{ animationDelay: `${i * 0.5}s` }} />
                  ))}
                </svg>
              </div>
              <Snowfall ref={snow} fixed={false} density={7} glitter={0.16} />
            </div>

            {/* glass */}
            <div className="pointer-events-none absolute inset-0 rounded-full bg-[radial-gradient(circle_at_50%_50%,transparent_62%,rgba(190,225,255,0.10)_78%,rgba(230,245,255,0.32)_100%)]" />
            <div className="pointer-events-none absolute inset-0 rounded-full shadow-[inset_0_0_0_1px_rgba(255,255,255,0.28),inset_-22px_-28px_50px_rgba(0,0,0,0.5),inset_10px_14px_30px_rgba(255,255,255,0.08),0_25px_60px_rgba(16,185,129,0.18)]" />
            <svg viewBox="0 0 100 100" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
              <defs>
                <linearGradient id="globe-spec" x1="0" y1="1" x2="1" y2="0">
                  <stop offset="0" stopColor="#fff" stopOpacity="0" />
                  <stop offset="0.45" stopColor="#fff" stopOpacity="0.7" />
                  <stop offset="1" stopColor="#fff" stopOpacity="0.1" />
                </linearGradient>
                <filter id="globe-soft" x="-20%" y="-20%" width="140%" height="140%">
                  <feGaussianBlur stdDeviation="0.6" />
                </filter>
              </defs>
              {/* soft curved reflection hugging the upper-left of the glass */}
              <path d="M10.5,52 A40,40 0 0 1 42,10.8" stroke="url(#globe-spec)" strokeWidth="4.5" strokeLinecap="round" fill="none" filter="url(#globe-soft)" opacity="0.55" />
              <path d="M16,50 A35,35 0 0 1 24,28" stroke="#fff" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" fill="none" />
              <ellipse cx="30" cy="22" rx="3.2" ry="1.6" transform="rotate(-40 30 22)" fill="#fff" opacity="0.6" filter="url(#globe-soft)" />
              {/* faint rim light right at the lower-right edge */}
              <path d="M95.5,58 A46,46 0 0 1 70,92" stroke="#bfe9ff" strokeOpacity="0.3" strokeWidth="0.9" fill="none" strokeLinecap="round" />
            </svg>
            {/* light sweeping across the glass now and then */}
            <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-full">
              <div className="hol-sweep absolute -inset-y-1/4 left-0 w-1/3 bg-gradient-to-r from-transparent via-white/15 to-transparent" />
            </div>
          </button>

          {/* pedestal */}
          <svg viewBox="0 0 400 118" className="relative -mt-[9%] w-full overflow-visible drop-shadow-[0_18px_24px_rgba(0,0,0,0.55)]" aria-hidden="true">
            <defs>
              <linearGradient id="ped-body" x1="0" x2="1">
                <stop offset="0" stopColor="#05080e" />
                <stop offset="0.28" stopColor="#253047" />
                <stop offset="0.42" stopColor="#131b2b" />
                <stop offset="0.8" stopColor="#0b111c" />
                <stop offset="1" stopColor="#04070c" />
              </linearGradient>
              <linearGradient id="ped-gold" x1="0" x2="1">
                <stop offset="0" stopColor="#7a5418" />
                <stop offset="0.3" stopColor="#fde68a" />
                <stop offset="0.55" stopColor="#c8952f" />
                <stop offset="1" stopColor="#6b4a14" />
              </linearGradient>
              <radialGradient id="ped-top" cx="0.5" cy="0.3" r="0.7">
                <stop offset="0" stopColor="#1c2638" />
                <stop offset="1" stopColor="#070b13" />
              </radialGradient>
            </defs>
            {/* body: a gentle bell curve from the collar down to the foot */}
            <path d="M62,20 C66,52 34,74 22,96 L378,96 C366,74 334,52 338,20 Z" fill="url(#ped-body)" />
            <path d="M22,96 L378,96 L382,104 C382,111 300,116 200,116 C100,116 18,111 18,104 Z" fill="#05080d" />
            <path d="M20,99 C60,106 340,106 380,99" stroke="url(#ped-gold)" strokeWidth="3" fill="none" />
            <path d="M56,40 C110,48 290,48 344,40" stroke="url(#ped-gold)" strokeWidth="1.6" fill="none" opacity="0.8" />
            {/* collar the glass sits in */}
            <ellipse cx="200" cy="20" rx="140" ry="16" fill="url(#ped-top)" />
            <ellipse cx="200" cy="20" rx="140" ry="16" fill="none" stroke="url(#ped-gold)" strokeWidth="2.5" />
            <path d="M60,22 C110,40 290,40 340,22" stroke="#10b981" strokeOpacity="0.55" strokeWidth="1.4" fill="none" />
          </svg>
          {/* engraved brass nameplate */}
          <div className="pointer-events-none absolute bottom-[7.5%] left-1/2 -translate-x-1/2 rounded-[3px] border border-amber-200/30 bg-[linear-gradient(180deg,#46381d,#211a0d)] px-3 py-[3px] shadow-[inset_0_1px_0_rgba(255,255,255,0.2),0_1px_2px_rgba(0,0,0,0.7)]">
            <span className="block whitespace-nowrap bg-[linear-gradient(180deg,#fef3c7,#e0b354_60%,#b8862f)] bg-clip-text font-display text-[9px] font-bold uppercase tracking-[0.2em] text-transparent sm:text-[10px]">
              Black Tech Street
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
