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

/** Keyframes shared by the skyline and the holiday page variations. Everything that
 *  runs continuously animates only opacity or transform, which phones composite cheaply. */
export const holidayStyles = `
  @keyframes hol-on { from { opacity: 0 } to { opacity: var(--o, 1) } }
  @keyframes hol-flicker { 0%, 90%, 100% { opacity: var(--o, 1) } 92%, 96% { opacity: .08 } 94% { opacity: var(--o, 1) } }
  @keyframes hol-twinkle { 0%, 100% { opacity: 1 } 50% { opacity: .25 } }
  @keyframes hol-beacon { 0%, 70%, 100% { opacity: .1 } 78% { opacity: 1 } }
  @keyframes hol-draw { from { stroke-dashoffset: 1 } to { stroke-dashoffset: 0 } }
  @keyframes hol-fade { from { opacity: 0 } to { opacity: 1 } }
  @keyframes hol-rise { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
  @keyframes hol-sky { from { opacity: 0; transform: translateY(8%) } to { opacity: 1; transform: none } }
  @keyframes hol-letter { from { opacity: 0; transform: translateY(.45em) rotate(6deg) scale(.9) } to { opacity: 1; transform: none } }
  @keyframes hol-wipe { from { clip-path: inset(0 100% 0 0); opacity: .2 } to { clip-path: inset(0 0 0 0); opacity: 1 } }
  @keyframes hol-shimmer { from { background-position: 0% 50% } to { background-position: 200% 50% } }
  @keyframes hol-neon { 0% { opacity: .08 } 8% { opacity: 1 } 11% { opacity: .15 } 18% { opacity: 1 } 21% { opacity: .35 } 26%, 100% { opacity: 1 } }
  @keyframes hol-hum { 0%, 100% { opacity: 1 } 50% { opacity: .86 } }
  @keyframes hol-aurora { 0%, 100% { transform: translate3d(-6%, 0, 0) scale(1) } 50% { transform: translate3d(6%, -4%, 0) scale(1.12) } }
  @keyframes hol-star { 0% { opacity: 0; transform: translate(0, 0) rotate(-24deg) } 4% { opacity: 1 } 12% { opacity: 0; transform: translate(-340px, 150px) rotate(-24deg) } 100% { opacity: 0; transform: translate(-340px, 150px) rotate(-24deg) } }
  @keyframes hol-drop { 0% { opacity: 0; transform: translateY(-40px) scale(.92) } 60% { opacity: 1; transform: translateY(6px) scale(1.01) } 80% { transform: translateY(-2px) } 100% { opacity: 1; transform: none } }
  @keyframes hol-wobble { 0%, 100% { transform: rotate(0) } 20% { transform: rotate(-4deg) } 45% { transform: rotate(3deg) } 70% { transform: rotate(-1.5deg) } }
  @keyframes hol-breathe { 0%, 100% { opacity: .55; transform: scale(1) } 50% { opacity: 1; transform: scale(1.06) } }
  @keyframes hol-sweep { 0% { transform: translateX(-160%) rotate(20deg) } 28%, 100% { transform: translateX(420%) rotate(20deg) } }
  @keyframes hol-bokeh { 0%, 100% { opacity: var(--o, .3); transform: scale(1) } 50% { opacity: calc(var(--o, .3) * .45); transform: scale(.92) } }
  @keyframes hol-grid { from { transform: translateY(0) } to { transform: translateY(48px) } }
  @keyframes hol-pulse { 0% { stroke-dashoffset: .08 } 70%, 100% { stroke-dashoffset: -1 } }
  .hol-on { opacity: 0; animation: hol-on 1s ease-out forwards; }
  .hol-on.hol-flicker { animation: hol-on 1s ease-out forwards, hol-flicker 7s linear infinite; }
  .hol-twinkle { animation: hol-twinkle 2.4s ease-in-out infinite; }
  .hol-beacon { animation: hol-beacon 2.8s linear infinite; }
  .hol-draw { stroke-dasharray: 1; stroke-dashoffset: 1; animation: hol-draw 1.6s cubic-bezier(.6,.1,.3,1) forwards; }
  .hol-fade { opacity: 0; animation: hol-fade 1s ease-out forwards; }
  .hol-rise { opacity: 0; animation: hol-rise .9s cubic-bezier(.2,.7,.2,1) forwards; }
  .hol-sky { opacity: 0; animation: hol-sky 1.4s cubic-bezier(.2,.7,.2,1) .1s forwards; }
  .hol-letter { display: inline-block; opacity: 0; animation: hol-letter .7s cubic-bezier(.2,.8,.2,1.15) forwards; }
  .hol-wipe-shimmer { display: inline-block; padding-bottom: .12em; margin-bottom: -.12em; background-size: 200% 100%; opacity: .2; clip-path: inset(0 100% 0 0);
    animation: hol-wipe 1.1s cubic-bezier(.6,.1,.2,1) var(--d, .6s) forwards, hol-shimmer 6s linear infinite; }
  .hol-neon-on { opacity: .08; animation: hol-neon 1.6s linear var(--d, .9s) forwards, hol-hum 3.2s ease-in-out 3s infinite; }
  .hol-aurora { will-change: transform; animation: hol-aurora 18s ease-in-out infinite; }
  .hol-star { animation: hol-star 11s ease-out infinite; }
  .hol-drop { opacity: 0; animation: hol-drop 1.1s cubic-bezier(.2,.8,.2,1) .35s forwards; }
  .hol-wobble { animation: hol-wobble .9s ease-out; }
  .hol-breathe { animation: hol-breathe 4s ease-in-out infinite; }
  .hol-sweep { transform: translateX(-160%) rotate(20deg); animation: hol-sweep 8s ease-in-out 2.6s infinite; will-change: transform; }
  .hol-bokeh { opacity: var(--o, .3); animation: hol-bokeh var(--t, 7s) ease-in-out infinite; will-change: transform, opacity; }
  .hol-grid { will-change: transform; animation: hol-grid 1.6s linear infinite; }
  .hol-pulse { stroke-dasharray: .08 1.2; stroke-dashoffset: .08; animation: hol-pulse 4.5s cubic-bezier(.4,0,.2,1) 3s infinite; }
  @media (prefers-reduced-motion: reduce) {
    .hol-on, .hol-draw, .hol-fade, .hol-rise, .hol-sky, .hol-letter, .hol-wipe-shimmer, .hol-neon-on, .hol-drop {
      animation: none; opacity: var(--o, 1); stroke-dashoffset: 0; transform: none; clip-path: none;
    }
    .hol-twinkle, .hol-beacon, .hol-sweep, .hol-bokeh, .hol-aurora, .hol-star, .hol-wobble, .hol-breathe, .hol-grid, .hol-pulse, .hol-on.hol-flicker { animation: none; }
    .hol-star, .hol-pulse { display: none; }
  }
`;

export type IntroVariant = "a" | "b" | "c";

export const introSeenKey = (v: IntroVariant) => `bts-holiday-intro-${v}`;

/** Show the opening on a visitor's first visit (or when the link says ?intro=1; ?intro=0 skips it). */
export function shouldPlayIntro(v: IntroVariant, param: string | null) {
  if (param === "0") return false;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (param === "1") return true;
  try {
    return window.localStorage.getItem(introSeenKey(v)) !== "seen";
  } catch {
    return true;
  }
}
