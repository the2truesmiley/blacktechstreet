import { useState, type CSSProperties } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Share2, Check } from "lucide-react";
import btsLogo from "@/assets/logo_bts_wordmark_glow.webp";
import { useSEO } from "@/hooks/useSEO";
import Snowfall from "@/components/holiday/Snowfall";
import IntroOverlay from "@/components/holiday/IntroOverlay";
import TulsaSkyline from "@/components/holiday/TulsaSkyline";
import { holidayStyles, shouldPlayIntro } from "@/components/holiday/holidayUtils";

const PAGE_URL = "https://blacktechstreet.ai/holidays";

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

function ShareButton({ className = "", style }: { className?: string; style?: CSSProperties }) {
  const [copied, setCopied] = useState(false);
  const share = async () => {
    try {
      if (navigator.share) {
        await navigator.share({ title: "Happy Holidays from Black Tech Street", url: PAGE_URL });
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
    <button
      type="button"
      onClick={share}
      style={style}
      className={`inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur transition-colors hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${className}`}
    >
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {copied ? "Link copied" : "Share this card"}
    </button>
  );
}

function Logo({ className = "" }: { className?: string }) {
  // Cropped 480px WebP of the glow wordmark (26 KB instead of the 116 KB square PNG).
  return (
    <Link to="/" aria-label="Black Tech Street home" className={`block ${className}`}>
      <img src={btsLogo} alt="Black Tech Street" width={480} height={178} fetchPriority="high" decoding="async" className="h-auto w-full" />
    </Link>
  );
}

/** "Happy" dropping in letter by letter. */
function Letters({ text, start = 0.2, step = 0.06 }: { text: string; start?: number; step?: number }) {
  return (
    <span>
      <span className="sr-only">{text}</span>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden="true" className="hol-letter" style={delay(start + i * step)}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/** A few dozen stars in three groups that twinkle out of phase. */
function Stars() {
  const groups = useStars(7);
  return (
    <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className="pointer-events-none absolute inset-0 h-full w-full" aria-hidden="true">
      {groups.map((d, i) => (
        <path key={i} d={d} fill="#fff" className="hol-twinkle" style={{ animationDelay: `${i * 0.9}s`, animationDuration: `${3 + i}s` }} />
      ))}
    </svg>
  );
}
function useStars(seed: number) {
  const [groups] = useState(() => {
    let t = seed;
    const rand = () => ((t = (t * 16807) % 2147483647) / 2147483647);
    const g = ["", "", ""];
    for (let i = 0; i < 90; i++) {
      const x = rand() * 1000, y = rand() * 380, r = 0.6 + rand() * 1.3;
      g[i % 3] += `M${(x - r).toFixed(1)},${y.toFixed(1)}a${r.toFixed(2)},${r.toFixed(2)} 0 1,0 ${(2 * r).toFixed(2)},0a${r.toFixed(2)},${r.toFixed(2)} 0 1,0 ${(-2 * r).toFixed(2)},0`;
    }
    return g;
  });
  return groups;
}

/** The card's message on a dark panel, so it reads clearly over the snow and stars.
 *  Lines are balanced so no word hangs alone. */
function Message({ className = "", style }: { className?: string; style?: CSSProperties }) {
  return (
    <div
      className={`hol-rise max-w-2xl rounded-2xl bg-[#040a18]/70 px-6 py-5 shadow-[0_10px_40px_rgba(0,0,0,0.45)] ring-1 ring-white/10 [text-shadow:none] [text-wrap:balance] sm:px-9 sm:py-6 sm:[@media(max-height:820px)]:py-5 ${className}`}
      style={style}
    >
      <p className="font-display text-2xl font-semibold leading-tight tracking-tight text-white sm:text-3xl md:text-4xl md:[@media(max-height:820px)]:text-[2rem]">
        Thank you for building with us this year.
      </p>
      <p className="mt-2.5 text-lg leading-relaxed text-slate-100 sm:text-xl md:text-2xl">
        Wishing you rest, warmth, and a bright new year.
      </p>
      <p className="mt-3.5 font-display text-base font-semibold text-emerald-300 sm:text-lg md:text-xl">From all of us at Black Tech Street</p>
    </div>
  );
}

/* City Lights: the full skyline under falling snow, northern lights, a shooting star. */
function CityLights() {
  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-[#050914] text-white">
      <div
        className="absolute inset-0"
        style={{
          background:
            "radial-gradient(120% 70% at 50% 100%, rgba(16,185,129,0.22) 0%, rgba(16,185,129,0) 55%), linear-gradient(180deg, #03060f 0%, #08142a 55%, #0d2038 100%)",
        }}
      />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[60vh] overflow-hidden opacity-60">
        <div className="hol-aurora absolute -left-1/4 top-[-20%] h-[70%] w-[90%] rounded-full bg-[radial-gradient(closest-side,rgba(52,211,153,0.35),transparent)] blur-3xl" />
        <div className="hol-aurora absolute -right-1/4 top-[-10%] h-[60%] w-[80%] rounded-full bg-[radial-gradient(closest-side,rgba(168,85,247,0.22),transparent)] blur-3xl" style={{ animationDelay: "-9s" }} />
      </div>
      <div className="hol-star pointer-events-none absolute right-[12%] top-[10%] h-px w-28 bg-gradient-to-r from-transparent via-white to-white" style={delay(3)} />

      <Stars />
      <TulsaSkyline className="hol-sky absolute inset-x-0 bottom-0 h-[46vh] min-h-[300px] w-full" />
      <Snowfall />

      <div className="relative z-30 mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-6 pt-[7vh] [@media(max-height:820px)]:pt-[4vh] text-center [text-shadow:0_2px_18px_rgba(3,6,15,0.85)]">
        <Logo className="hol-rise w-44 sm:w-56 sm:[@media(max-height:820px)]:w-44" />
        <h1 className="mt-8 [@media(max-height:820px)]:mt-5 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl md:text-8xl md:[@media(max-height:820px)]:text-7xl">
          <Letters text="Happy" start={0.25} />
          <br />
          <span className="hol-wipe-shimmer bg-[linear-gradient(90deg,#6ee7b7,#ffffff,#fcd34d,#ffffff,#6ee7b7)] bg-clip-text text-transparent [text-shadow:none]" style={{ ["--d" as string]: "0.6s" }}>
            Holidays
          </span>
        </h1>
        <Message className="mt-6 md:mt-7 md:[@media(max-height:820px)]:mt-5" style={delay(1.1)} />
        <ShareButton className="hol-rise mt-6 [@media(max-height:820px)]:mt-5" style={delay(1.3)} />
      </div>
    </main>
  );
}

const HappyHolidays = () => {
  const [params] = useSearchParams();
  // ?intro=1 always plays the opening (handy for presenting); ?intro=0 skips it.
  const introParam = params.get("intro");

  // First-visit opening: the card mounts when the opening starts revealing it, so the
  // card's own entrance animations play as the opening clears.
  const [intro, setIntro] = useState(() => shouldPlayIntro(introParam));
  const [pageShown, setPageShown] = useState(() => !intro);

  useSEO({
    title: "Happy Holidays | Black Tech Street",
    description: "Happy holidays from all of us at Black Tech Street.",
    ogUrl: PAGE_URL,
    canonical: PAGE_URL,
  });

  return (
    <>
      <style>{holidayStyles}</style>
      {pageShown && <CityLights />}
      {intro && <IntroOverlay onReveal={() => setPageShown(true)} onDone={() => setIntro(false)} />}
    </>
  );
};

export default HappyHolidays;
