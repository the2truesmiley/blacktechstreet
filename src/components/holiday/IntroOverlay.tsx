import { useEffect, useRef, type CSSProperties } from "react";
import btsLogo from "@/assets/logo_bts_wordmark_glow.webp";
import { markIntroSeen } from "./holidayUtils";

/** When the page is revealed underneath the opening (ms), and when the opening is gone. */
const REVEAL_MS = 2100;
const DONE_MS = 2900;

const d = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

const BULBS = ["#10b981", "#f5c242", "#ef4444", "#f8fafc", "#10b981", "#f5c242", "#ef4444"];

/**
 * First-visit opening for the holiday card: lights on a string switch on one by one,
 * then the night curtain lifts to reveal the card. Tap, click, or press Escape to skip.
 */
export default function IntroOverlay({ onReveal, onDone }: { onReveal: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const finished = useRef(false);


  useEffect(() => {
    markIntroSeen();
    const reveal = window.setTimeout(onReveal, REVEAL_MS);
    const done = window.setTimeout(() => { finished.current = true; onDone(); }, DONE_MS);
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") skip(); };
    window.addEventListener("keydown", onKey);
    return () => { window.clearTimeout(reveal); window.clearTimeout(done); window.removeEventListener("keydown", onKey); };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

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
      className="intro intro-a fixed inset-0 z-[60] flex cursor-pointer items-center justify-center overflow-hidden bg-[#02040a] text-white"
    >
      <style>{introStyles}</style>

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
  @keyframes intro-fade { to { opacity: 0 } }

  .intro-glow { opacity: 0; animation: intro-glow .9s cubic-bezier(.2,.7,.2,1) forwards; }
  .intro-wire { opacity: 0; animation: intro-in .5s .55s forwards; }
  .intro-bulb { opacity: .12; animation: intro-bulb .45s ease-out forwards; }
  .intro-halo { opacity: 0; transform-box: fill-box; transform-origin: center; animation: intro-halo .6s ease-out forwards; }
  .intro-a { animation: intro-lift .8s cubic-bezier(.7,0,.2,1) 2.1s forwards; }
  .intro-a::after { content: ""; position: absolute; inset: auto 0 0 0; height: 2px; background: linear-gradient(90deg, transparent, #34d399, #fcd34d, #34d399, transparent); box-shadow: 0 0 24px #34d399; }

  .intro.intro-skip { animation: intro-fade .35s ease-out forwards !important; }
`;
