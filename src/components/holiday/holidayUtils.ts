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

/** Keyframes for the skyline and the holiday card. Everything that
 *  runs continuously animates only opacity or transform, which phones composite cheaply. */
export const holidayStyles = `
  @keyframes hol-on { from { opacity: 0 } to { opacity: var(--o, 1) } }
  @keyframes hol-flicker { 0%, 90%, 100% { opacity: var(--o, 1) } 92%, 96% { opacity: .08 } 94% { opacity: var(--o, 1) } }
  @keyframes hol-twinkle { 0%, 100% { opacity: 1 } 50% { opacity: .25 } }
  @keyframes hol-beacon { 0%, 70%, 100% { opacity: .1 } 78% { opacity: 1 } }
  @keyframes hol-rise { from { opacity: 0; transform: translateY(18px) } to { opacity: 1; transform: none } }
  @keyframes hol-sky { from { opacity: 0; transform: translateY(8%) } to { opacity: 1; transform: none } }
  @keyframes hol-letter { from { opacity: 0; transform: translateY(.45em) rotate(6deg) scale(.9) } to { opacity: 1; transform: none } }
  @keyframes hol-wipe { from { clip-path: inset(0 100% 0 0); opacity: .2 } to { clip-path: inset(0 0 0 0); opacity: 1 } }
  @keyframes hol-shimmer { from { background-position: 0% 50% } to { background-position: 200% 50% } }
  @keyframes hol-aurora { 0%, 100% { transform: translate3d(-6%, 0, 0) scale(1) } 50% { transform: translate3d(6%, -4%, 0) scale(1.12) } }
  @keyframes hol-star { 0% { opacity: 0; transform: translate(0, 0) rotate(-24deg) } 4% { opacity: 1 } 12% { opacity: 0; transform: translate(-340px, 150px) rotate(-24deg) } 100% { opacity: 0; transform: translate(-340px, 150px) rotate(-24deg) } }
  .hol-on { opacity: 0; animation: hol-on 1s ease-out forwards; }
  .hol-on.hol-flicker { animation: hol-on 1s ease-out forwards, hol-flicker 7s linear infinite; }
  .hol-twinkle { animation: hol-twinkle 2.4s ease-in-out infinite; }
  .hol-beacon { animation: hol-beacon 2.8s linear infinite; }
  .hol-rise { opacity: 0; animation: hol-rise .9s cubic-bezier(.2,.7,.2,1) forwards; }
  .hol-sky { opacity: 0; animation: hol-sky 1.4s cubic-bezier(.2,.7,.2,1) .1s forwards; }
  .hol-letter { display: inline-block; opacity: 0; animation: hol-letter .7s cubic-bezier(.2,.8,.2,1.15) forwards; }
  .hol-wipe-shimmer { display: inline-block; padding-bottom: .12em; margin-bottom: -.12em; background-size: 200% 100%; opacity: .2; clip-path: inset(0 100% 0 0);
    animation: hol-wipe 1.1s cubic-bezier(.6,.1,.2,1) var(--d, .6s) forwards, hol-shimmer 6s linear infinite; }
  .hol-aurora { will-change: transform; animation: hol-aurora 18s ease-in-out infinite; }
  .hol-star { animation: hol-star 11s ease-out infinite; }
  @media (prefers-reduced-motion: reduce) {
    .hol-on, .hol-rise, .hol-sky, .hol-letter, .hol-wipe-shimmer {
      animation: none; opacity: var(--o, 1); transform: none; clip-path: none;
    }
    .hol-twinkle, .hol-beacon, .hol-aurora, .hol-star, .hol-on.hol-flicker { animation: none; }
    .hol-star { display: none; }
  }
`;

// Same key the page used while it had three versions, so visitors who already saw
// the City Lights opening are not shown it again.
const INTRO_SEEN_KEY = "bts-holiday-intro-a";

export function markIntroSeen() {
  try { window.localStorage.setItem(INTRO_SEEN_KEY, "seen"); } catch { /* private mode: fine */ }
}

/** Show the opening on a visitor's first visit (or when the link says ?intro=1; ?intro=0 skips it). */
export function shouldPlayIntro(param: string | null) {
  if (param === "0") return false;
  if (typeof window !== "undefined" && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return false;
  if (param === "1") return true;
  try {
    return window.localStorage.getItem(INTRO_SEEN_KEY) !== "seen";
  } catch {
    return true;
  }
}
