import { useEffect, useRef, type CSSProperties } from "react";
import btsLogo from "@/assets/logo_bts_wordmark_glow.webp";
import { introSeenKey, type IntroVariant } from "./holidayUtils";


/** How long each opening runs before the page is revealed underneath, and when it is gone. */
const TIMING: Record<IntroVariant, { reveal: number; done: number }> = {
  a: { reveal: 2100, done: 2900 },
  b: { reveal: 2000, done: 2800 },
  c: { reveal: 2300, done: 3000 },
};

const d = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

const BULBS = ["#10b981", "#f5c242", "#ef4444", "#f8fafc", "#10b981", "#f5c242", "#ef4444"];
const BURST = Array.from({ length: 14 }, (_, i) => {
  const a = (i / 14) * Math.PI * 2;
  const r = 90 + (i % 3) * 35;
  return { x: Math.cos(a) * r, y: Math.sin(a) * r, c: i % 3 === 0 ? "#6ee7b7" : "#fcd34d", s: 3 + (i % 3) };
});
const BOOT = ["> bts://holiday --init", "loading skyline .......... ok", "powering lights .......... ok", "ready."];

/**
 * First-visit opening for each version of the holiday card:
 *  A · lights on a string switch on one by one, then the night curtain lifts;
 *  B · a spotlight finds the logo, glitter bursts, and the view zooms through;
 *  C · a terminal boots the holiday, then the screen powers on like a CRT.
 * Tap, click, or press Escape to skip.
 */
export default function IntroOverlay({ variant, onReveal, onDone }: { variant: IntroVariant; onReveal: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const finished = useRef(false);

  useEffect(() => {
    try { window.localStorage.setItem(introSeenKey(variant), "seen"); } catch { /* private mode: fine */ }
    const t = TIMING[variant];
    const reveal = window.setTimeout(onReveal, t.reveal);
    const done = window.setTimeout(() => { finished.current = true; onDone(); }, t.done);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") skip(); };
    window.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(reveal); window.clearTimeout(done); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [variant]);

  const skip = () => {
    if (finished.current) return;
    finished.current = true;
    onReveal();
    root.current?.classList.add("intro-skip");
    window.setTimeout(onDone, 350);
  };

  return (
    <div
      ref={root}
      onClick={skip}
      className={`intro intro-${variant} fixed inset-0 z-[60] flex cursor-pointer items-center justify-center overflow-hidden bg-[#02040a] text-white`}
    >
      <style>{introStyles}</style>

      {variant === "a" && (
        <div className="flex flex-col items-center">
          <img src={btsLogo} alt="" width={480} height={178} className="intro-glow w-48 sm:w-60" style={d(0.15)} />
          <svg viewBox="0 0 280 40" className="mt-8 w-64 overflow-visible sm:w-72" aria-hidden="true">
            <path d="M0,8 Q70,34 140,8 Q210,34 280,8" fill="none" stroke="#3a2a30" strokeWidth="1.5" className="intro-wire" />
            {BULBS.map((c, i) => {
              const x = 20 + i * 40;
              const y = 8 + Math.sin(((x % 140) / 140) * Math.PI) * 13;
              return (
                <g key={i}>
                  <circle cx={x} cy={y + 6} r="14" fill={c} className="intro-halo" style={d(0.75 + i * 0.13)} />
                  <circle cx={x} cy={y + 6} r="5" fill={c} className="intro-bulb" style={d(0.75 + i * 0.13)} />
                </g>
              );
            })}
          </svg>
        </div>
      )}

      {variant === "b" && (
        <>
          <div className="intro-spot absolute left-1/2 top-[-10%] h-[120%] w-[80vmin] -translate-x-1/2 bg-[radial-gradient(50%_60%_at_50%_55%,rgba(255,244,214,0.16),transparent_70%)]" />
          <div className="relative flex flex-col items-center">
            <img src={btsLogo} alt="" width={480} height={178} className="intro-glow w-48 sm:w-60" style={d(0.45)} />
            <div className="absolute left-1/2 top-1/2">
              {BURST.map((p, i) => (
                <span
                  key={i}
                  className="intro-spark absolute rounded-full"
                  style={{ width: p.s, height: p.s, background: p.c, boxShadow: `0 0 8px ${p.c}`, ["--x" as string]: `${p.x}px`, ["--y" as string]: `${p.y}px`, animationDelay: `${1.15 + (i % 4) * 0.04}s` }}
                />
              ))}
            </div>
          </div>
        </>
      )}

      {variant === "c" && (
        <div aria-hidden="true" className="intro-screen w-[min(88vw,420px)] font-mono text-[13px] leading-7 text-emerald-300 sm:text-sm">
          {BOOT.map((line, i) => (
            <div
              key={i}
              className={`intro-line overflow-hidden whitespace-nowrap ${i === BOOT.length - 1 ? "intro-last text-white" : ""}`}
              style={{ ["--n" as string]: line.length, animationDelay: `${0.2 + i * 0.42}s` }}
            >
              {line}
            </div>
          ))}
        </div>
      )}

      <button
        type="button"
        onClick={(e) => { e.stopPropagation(); skip(); }}
        className="absolute bottom-6 right-6 rounded-full px-3 py-1.5 text-xs text-white/50 transition hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
      >
        Skip intro
      </button>
    </div>
  );
}

const introStyles = `
  @keyframes intro-glow { 0% { opacity: 0; filter: blur(10px); transform: scale(.94) } 100% { opacity: 1; filter: blur(0); transform: none } }
  @keyframes intro-in { from { opacity: 0 } to { opacity: 1 } }
  @keyframes intro-bulb { 0% { opacity: .12 } 40% { opacity: 1 } 55% { opacity: .5 } 100% { opacity: 1 } }
  @keyframes intro-halo { 0% { opacity: 0; transform: scale(.4) } 60% { opacity: .45 } 100% { opacity: .22; transform: scale(1) } }
  @keyframes intro-lift { from { transform: translateY(0) } to { transform: translateY(-100%) } }
  @keyframes intro-spot { 0% { opacity: 0 } 25% { opacity: .5 } 35% { opacity: .2 } 100% { opacity: 1 } }
  @keyframes intro-spark { 0% { opacity: 0; transform: translate(0,0) scale(.4) } 25% { opacity: 1 } 100% { opacity: 0; transform: translate(var(--x), var(--y)) scale(1) } }
  @keyframes intro-zoom { 0% { opacity: 1; transform: scale(1) } 55% { opacity: 0 } 100% { opacity: 0; transform: scale(1.6) } }
  @keyframes intro-type { from { width: 0 } to { width: calc(var(--n) * 1ch) } }
  @keyframes intro-crt { 0% { transform: scale(1, 1); opacity: 1; filter: brightness(1) } 45% { transform: scale(1, .006); filter: brightness(4) } 70% { transform: scale(.001, .006); opacity: 1 } 100% { transform: scale(0, 0); opacity: 0 } }
  @keyframes intro-fade { to { opacity: 0 } }

  .intro-glow { opacity: 0; animation: intro-glow .9s cubic-bezier(.2,.7,.2,1) forwards; }
  .intro-wire { opacity: 0; animation: intro-in .5s .55s forwards; }
  .intro-bulb { opacity: .12; animation: intro-bulb .45s ease-out forwards; }
  .intro-halo { opacity: 0; transform-box: fill-box; transform-origin: center; animation: intro-halo .6s ease-out forwards; }
  .intro-a { animation: intro-lift .8s cubic-bezier(.7,0,.2,1) 2.1s forwards; }
  .intro-a::after { content: ""; position: absolute; inset: auto 0 0 0; height: 2px; background: linear-gradient(90deg, transparent, #34d399, #fcd34d, #34d399, transparent); box-shadow: 0 0 24px #34d399; }

  .intro-spot { opacity: 0; animation: intro-spot 1s ease-out .1s forwards; }
  .intro-spark { opacity: 0; animation: intro-spark .9s cubic-bezier(.2,.8,.2,1) forwards; }
  .intro-b { animation: intro-zoom .8s cubic-bezier(.6,0,.4,1) 2s forwards; }

  /* Each line types out with a block caret at its end; the caret stays and blinks on the last line. */
  .intro-line { width: 0; box-sizing: content-box; border-right: .6em solid transparent; animation: intro-type .38s steps(28, end) forwards, intro-caret .38s step-end; }
  .intro-line.intro-last { animation: intro-type .38s steps(28, end) forwards, intro-caret-blink .8s steps(1) infinite; }
  @keyframes intro-caret { 0%, 99% { border-color: #6ee7b7 } }
  @keyframes intro-caret-blink { 0%, 49% { border-color: #6ee7b7 } 50%, 100% { border-color: transparent } }
  .intro-c { animation: intro-crt .7s cubic-bezier(.6,0,.4,1) 2.3s forwards; transform-origin: center; }

  .intro.intro-skip { animation: intro-fade .35s ease-out forwards !important; }
`;
