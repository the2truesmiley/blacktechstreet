import { useEffect, useRef, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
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
const BURST = Array.from({ length: 30 }, (_, i) => ({ c: i % 3 === 0 ? "#6ee7b7" : i % 5 === 0 ? "#ffffff" : "#fcd34d", s: 2 + (i % 4) }));

gsap.registerPlugin(useGSAP);
const BOOT = ["> bts://holiday --init", "loading skyline .......... ok", "powering lights .......... ok", "ready."];

/**
 * First-visit opening for each version of the holiday card:
 *  A · lights on a string switch on one by one, then the night curtain lifts;
 *  B · a spotlight warms up on the logo, glitter bursts and falls, and the view zooms through (GSAP);
 *  C · a terminal boots the holiday, then the screen powers on like a CRT.
 * Tap, click, or press Escape to skip.
 */
export default function IntroOverlay({ variant, onReveal, onDone }: { variant: IntroVariant; onReveal: () => void; onDone: () => void }) {
  const root = useRef<HTMLDivElement>(null);
  const finished = useRef(false);
  const tl = useRef<gsap.core.Timeline | null>(null);

  // B runs on a GSAP timeline: a lamp warms up over the logo, glitter bursts out and falls
  // under gravity, then the view zooms through into the page. Timed to match TIMING.b.
  useGSAP(
    () => {
      if (variant !== "b") return;
      const q = gsap.utils.selector(root);
      const rand = gsap.utils.random;
      const t = gsap.timeline();
      t.fromTo(q(".ib-spot"), { autoAlpha: 0 }, { keyframes: { autoAlpha: [0, 0.55, 0.2, 0.7, 1] }, duration: 1, ease: "none" }, 0.1)
        .fromTo(q(".ib-logo"), { autoAlpha: 0, scale: 0.9, filter: "blur(12px)" }, { autoAlpha: 1, scale: 1, filter: "blur(0px)", duration: 0.9, ease: "power3.out" }, 0.45)
        // the logo kicks as the glitter bursts
        .to(q(".ib-logo"), { scale: 1.06, duration: 0.12, ease: "power2.out" }, 1.15)
        .to(q(".ib-logo"), { scale: 1, duration: 0.8, ease: "elastic.out(1, 0.35)" }, 1.27)
        .fromTo(q(".ib-ring"), { scale: 0.2, autoAlpha: 0.9 }, { scale: 3.2, autoAlpha: 0, duration: 0.9, ease: "power2.out", immediateRender: false }, 1.15);
      q(".ib-spark").forEach((el) => {
        const angle = rand(0, Math.PI * 2);
        const dist = rand(70, 190);
        const at = 1.15 + rand(0, 0.08);
        const life = rand(0.9, 1.3);
        t.set(el, { autoAlpha: 1 }, at)
          .fromTo(el, { x: 0 }, { x: Math.cos(angle) * dist, duration: life, ease: "power3.out" }, at)
          // up and out fast, then falling as it slows: two eases on y fake the gravity
          .fromTo(el, { y: 0 }, { y: Math.sin(angle) * dist * 0.75, duration: life * 0.4, ease: "power3.out" }, at)
          .to(el, { y: `+=${rand(40, 90)}`, duration: life * 0.6, ease: "power1.in" }, at + life * 0.4)
          .fromTo(el, { scale: rand(0.8, 1.4), rotation: 0 }, { scale: 0, rotation: rand(-180, 180), duration: life, ease: "power1.in" }, at)
          .to(el, { keyframes: { opacity: [1, 0.3, 1, 0.5, 1, 0] }, duration: life, ease: "none" }, at);
      });
      // zoom through: the overlay scales up past the viewer while fading out
      t.to(root.current, { scale: 1.6, duration: 0.8, ease: "power2.in" }, TIMING.b.reveal / 1000)
        .to(root.current, { autoAlpha: 0, duration: 0.45, ease: "power1.in" }, TIMING.b.reveal / 1000);
      tl.current = t;
    },
    { scope: root },
  );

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
    tl.current?.pause();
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
          <div className="ib-spot invisible absolute left-1/2 top-[-10%] h-[120%] w-[80vmin] -translate-x-1/2 bg-[radial-gradient(50%_60%_at_50%_55%,rgba(255,244,214,0.16),transparent_70%)]" />
          <div className="relative flex flex-col items-center">
            <img src={btsLogo} alt="" width={480} height={178} className="ib-logo invisible w-48 sm:w-60" />
            <div className="absolute left-1/2 top-1/2">
              <span className="ib-ring invisible absolute -left-16 -top-16 h-32 w-32 rounded-full border border-amber-200/60 shadow-[0_0_24px_rgba(252,211,77,0.45)]" />
              {BURST.map((p, i) => (
                <span
                  key={i}
                  className="ib-spark invisible absolute rounded-full"
                  style={{ width: p.s, height: p.s, marginLeft: -p.s / 2, marginTop: -p.s / 2, background: p.c, boxShadow: `0 0 8px ${p.c}` }}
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
  @keyframes intro-type { from { width: 0 } to { width: calc(var(--n) * 1ch) } }
  @keyframes intro-crt { 0% { transform: scale(1, 1); opacity: 1; filter: brightness(1) } 45% { transform: scale(1, .006); filter: brightness(4) } 70% { transform: scale(.001, .006); opacity: 1 } 100% { transform: scale(0, 0); opacity: 0 } }
  @keyframes intro-fade { to { opacity: 0 } }

  .intro-glow { opacity: 0; animation: intro-glow .9s cubic-bezier(.2,.7,.2,1) forwards; }
  .intro-wire { opacity: 0; animation: intro-in .5s .55s forwards; }
  .intro-bulb { opacity: .12; animation: intro-bulb .45s ease-out forwards; }
  .intro-halo { opacity: 0; transform-box: fill-box; transform-origin: center; animation: intro-halo .6s ease-out forwards; }
  .intro-a { animation: intro-lift .8s cubic-bezier(.7,0,.2,1) 2.1s forwards; }
  .intro-a::after { content: ""; position: absolute; inset: auto 0 0 0; height: 2px; background: linear-gradient(90deg, transparent, #34d399, #fcd34d, #34d399, transparent); box-shadow: 0 0 24px #34d399; }


  /* Each line types out with a block caret at its end; the caret stays and blinks on the last line. */
  .intro-line { width: 0; box-sizing: content-box; border-right: .6em solid transparent; animation: intro-type .38s steps(28, end) forwards, intro-caret .38s step-end; }
  .intro-line.intro-last { animation: intro-type .38s steps(28, end) forwards, intro-caret-blink .8s steps(1) infinite; }
  @keyframes intro-caret { 0%, 99% { border-color: #6ee7b7 } }
  @keyframes intro-caret-blink { 0%, 49% { border-color: #6ee7b7 } 50%, 100% { border-color: transparent } }
  .intro-c { animation: intro-crt .7s cubic-bezier(.6,0,.4,1) 2.3s forwards; transform-origin: center; }

  .intro.intro-skip { animation: intro-fade .35s ease-out forwards !important; }
`;
