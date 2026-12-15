import { useEffect, useRef, useState, type CSSProperties } from "react";
import gsap from "gsap";
import { useGSAP } from "@gsap/react";
import { Link, useSearchParams } from "react-router-dom";
import { Share2, Check, Hand, RotateCcw } from "lucide-react";
import btsLogo from "@/assets/logo_bts_wordmark_glow.webp";
import { useSEO } from "@/hooks/useSEO";
import Snowfall from "@/components/holiday/Snowfall";
import SnowGlobe, { type GlobeHandle } from "@/components/holiday/SnowGlobe";
import IntroOverlay from "@/components/holiday/IntroOverlay";
import TulsaSkyline from "@/components/holiday/TulsaSkyline";
import { holidayStyles, shouldPlayIntro } from "@/components/holiday/holidayUtils";

const PAGE_URL = "https://blacktechstreet.ai/holidays";

const VARIATIONS = [
  { id: "a", name: "City Lights" },
  { id: "b", name: "Snow Globe" },
  { id: "c", name: "Neon Circuit" },
] as const;
type VariationId = (typeof VARIATIONS)[number]["id"];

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
function Letters({ text, start = 0.2, step = 0.06, letterClass = "hol-letter" }: { text: string; start?: number; step?: number; letterClass?: string }) {
  return (
    <span>
      <span className="sr-only">{text}</span>
      {[...text].map((ch, i) => (
        <span key={i} aria-hidden="true" className={letterClass} style={delay(start + i * step)}>
          {ch}
        </span>
      ))}
    </span>
  );
}

/** A few dozen stars in three groups that twinkle out of phase. */
function Stars({ seed = 7, className = "" }: { seed?: number; className?: string }) {
  const groups = useStars(seed);
  return (
    <svg viewBox="0 0 1000 600" preserveAspectRatio="xMidYMid slice" className={`pointer-events-none absolute inset-0 h-full w-full ${className}`} aria-hidden="true">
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

/** The card's message: a lead line, a softer wish, and a sign-off, balanced so no word hangs alone. */
function Message({ className = "", style, signOff = "text-emerald-300/90", rise = true, large = false }: { className?: string; style?: CSSProperties; signOff?: string; rise?: boolean; large?: boolean }) {
  // `large` is City Lights: bigger, brighter text on a dark panel so it reads clearly over the snow and stars.
  return (
    <div
      className={`${rise ? "hol-rise " : ""}[text-wrap:balance] ${large ? "max-w-2xl rounded-2xl bg-[#040a18]/70 px-6 py-5 shadow-[0_10px_40px_rgba(0,0,0,0.45)] ring-1 ring-white/10 [text-shadow:none] sm:px-9 sm:py-6 sm:[@media(max-height:820px)]:py-5" : "max-w-md"} ${className}`}
      style={style}
    >
      <p className={`msg-line font-display font-medium tracking-tight text-white ${large ? "text-2xl font-semibold leading-tight sm:text-3xl md:text-4xl md:[@media(max-height:820px)]:text-[2rem]" : "text-lg leading-snug sm:text-xl"}`}>
        Thank you for building with us this year.
      </p>
      <p className={`msg-line ${large ? "mt-2.5 text-lg leading-relaxed text-slate-100 sm:text-xl md:text-2xl" : "mt-1.5 text-[15px] leading-relaxed text-slate-300 sm:text-base"}`}>
        Wishing you rest, warmth, and a bright new year.
      </p>
      <p className={`msg-line font-display font-medium ${large ? "mt-3.5 text-base font-semibold text-emerald-300 sm:text-lg md:text-xl" : `mt-3 text-sm ${signOff}`}`}>From all of us at Black Tech Street</p>
    </div>
  );
}

/* A · City Lights: the full skyline under falling snow, northern lights, a shooting star. */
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
        <Message large className="mt-6 md:mt-7 md:[@media(max-height:820px)]:mt-5" style={delay(1.1)} />
        <ShareButton className="hol-rise mt-6 [@media(max-height:820px)]:mt-5" style={delay(1.3)} />
      </div>
    </main>
  );
}

/* Out-of-focus holiday lights in the room behind the globe. Plain radial gradients
   (no blur filter), animating only opacity and scale. */
const BOKEH: [number, number, number, string, number][] = [
  [8, 18, 120, "16,185,129", 0.35], [88, 14, 90, "252,211,77", 0.3], [18, 62, 70, "239,68,68", 0.22],
  [80, 58, 140, "16,185,129", 0.25], [94, 82, 80, "252,211,77", 0.28], [4, 88, 110, "252,211,77", 0.2],
  [30, 8, 60, "255,255,255", 0.16], [66, 6, 70, "16,185,129", 0.22], [50, 92, 160, "16,185,129", 0.16],
  [72, 34, 46, "239,68,68", 0.18], [22, 36, 40, "255,255,255", 0.14],
];

function Bokeh() {
  return (
    <div className="pointer-events-none absolute inset-0" aria-hidden="true">
      {BOKEH.map(([x, y, size, rgb, o], i) => (
        <div
          key={i}
          className="hol-bokeh absolute rounded-full"
          style={{
            left: `${x}%`, top: `${y}%`, width: size, height: size, marginLeft: -size / 2, marginTop: -size / 2,
            background: `radial-gradient(closest-side, rgba(${rgb},0.9), rgba(${rgb},0.35) 60%, rgba(${rgb},0) 100%)`,
            ["--o" as string]: o, ["--t" as string]: `${6 + (i % 4) * 1.7}s`, animationDelay: `${-i * 1.3}s`,
          }}
        />
      ))}
    </div>
  );
}

/* B · Snow Globe: Tulsa inside a glass globe; tap it to shake the snow.
   The arrival is one GSAP timeline: logo, "Happy" letters, the "Holidays" wipe, the globe
   dropping onto the table, then the message, the share button, and the tap hint. */
function SnowGlobeCard() {
  const root = useRef<HTMLElement>(null);
  const globe = useRef<GlobeHandle>(null);
  const hand = useRef<HTMLSpanElement>(null);

  const { contextSafe } = useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const q = gsap.utils.selector(root);
        const tl = gsap.timeline({ defaults: { ease: "power3.out" } });
        tl.from(q(".g-logo"), { autoAlpha: 0, y: 14, duration: 0.8 })
          .from(q(".g-letter"), { autoAlpha: 0, yPercent: 55, rotation: 8, scale: 0.85, duration: 0.7, stagger: 0.05, ease: "back.out(2.2)" }, 0.15)
          .fromTo(q(".g-holidays"), { clipPath: "inset(0% 100% 0% 0%)", autoAlpha: 0.2 }, { clipPath: "inset(0% 0% 0% 0%)", autoAlpha: 1, duration: 1.1, ease: "power3.inOut" }, 0.45);
        if (globe.current) tl.add(globe.current.enter(), 0.5);
        tl.from(q(".msg-line"), { autoAlpha: 0, y: 16, duration: 0.8, stagger: 0.12 }, 1.35)
          .from(q(".g-share"), { autoAlpha: 0, y: 10, duration: 0.7 }, "-=0.45")
          .from(q(".g-hint"), { autoAlpha: 0, y: 8, duration: 0.6 }, 2.3)
          // the hand taps a few times to show what to do, until someone shakes the globe
          .to(hand.current, { keyframes: { rotation: [0, -16, 6, 0], y: [0, -3, 1, 0] }, transformOrigin: "60% 90%", duration: 0.7, ease: "sine.inOut", repeat: 3, repeatDelay: 1.4 }, ">");
      });
    },
    { scope: root },
  );

  const stopHint = contextSafe(() => {
    gsap.to(hand.current, { rotation: 0, y: 0, duration: 0.2, overwrite: true });
  });

  return (
    <main ref={root} className="relative min-h-[100svh] overflow-hidden bg-[#040812] text-white">
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(70% 55% at 50% 55%, #0d2036 0%, #060c18 60%, #03050b 100%)" }}
      />
      <Bokeh />
      <Snowfall density={0.3} />

      <div className="relative z-30 mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-6 pb-16 pt-[5vh] text-center">
        <Logo className="g-logo relative z-10 w-36 sm:w-44" />
        <h1 className="relative z-10 mt-5 font-display text-4xl font-bold tracking-tight sm:text-6xl">
          <Letters text="Happy" letterClass="g-letter inline-block" />{" "}
          <span className="g-holidays hol-shimmer bg-[linear-gradient(90deg,#6ee7b7,#ffffff,#fcd34d,#ffffff,#6ee7b7)] bg-clip-text text-transparent">
            Holidays
          </span>
        </h1>

        <div className="mt-5">
          <SnowGlobe ref={globe} onShake={stopHint} />
        </div>

        <p className="g-hint mt-7 inline-flex items-center gap-1.5 text-[13px] text-slate-400">
          <span ref={hand} className="inline-flex">
            <Hand className="h-3.5 w-3.5" aria-hidden="true" />
          </span>
          Tap the globe to shake the snow
        </p>
        <Message className="mt-4" rise={false} />
        <ShareButton className="g-share mt-5" />
      </div>
    </main>
  );
}

/* C · Neon Circuit: the skyline drawn in BTS emerald line art over a moving grid,
   with circuit-style snowflakes. */
function NeonCircuit() {
  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-[#02050c] text-white">
      <div className="absolute inset-0 bg-[radial-gradient(90%_60%_at_50%_80%,rgba(16,185,129,0.16),transparent_70%)]" />
      <div className="absolute inset-x-0 bottom-0 h-[11vh] overflow-hidden [perspective:420px]">
        <div
          className="absolute -inset-x-1/2 top-0 h-[200%] origin-top overflow-hidden [transform:rotateX(62deg)]"
          style={{
            maskImage: "linear-gradient(180deg, black, transparent 85%)",
            WebkitMaskImage: "linear-gradient(180deg, black, transparent 85%)",
          }}
        >
          {/* The grid tile moves with a transform (composited) rather than background-position (repainted). */}
          <div
            className="hol-grid absolute inset-x-0 -top-12 bottom-0"
            style={{
            backgroundImage:
              "linear-gradient(rgba(52,211,153,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.35) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            }}
          />
        </div>
      </div>
      <Stars seed={23} className="opacity-50" />
      <TulsaSkyline mode="neon" viewBox="-300 0 3000 600" className="absolute inset-x-0 bottom-[11vh] h-[30vh] min-h-[240px] w-full" />
      <Snowfall look="crystal" color="#a7f3d0" density={1.3} />

      <div className="relative z-30 mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-6 pt-[7vh] text-center">
        <Logo className="hol-rise w-44 sm:w-56" />
        <h1 className="mt-8 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl md:text-8xl">
          <Letters text="Happy" start={0.25} />
          <br />
          {/* Switches on like a neon tube: a few stutters, then a steady hum. */}
          <span className="hol-neon-on inline-block text-emerald-300 [text-shadow:0_0_12px_rgba(52,211,153,0.8),0_0_40px_rgba(16,185,129,0.6)]" style={{ ["--d" as string]: "0.8s" }}>
            Holidays
          </span>
        </h1>
        <Message className="mt-7" style={delay(1.4)} />
        <ShareButton className="hol-rise mt-8 border-emerald-400/40 bg-emerald-400/10 hover:bg-emerald-400/20" style={delay(1.6)} />
      </div>
    </main>
  );
}

const HappyHolidays = () => {
  const [params, setParams] = useSearchParams();
  // ?v= is the review link (shows the switcher); ?card= is what each email links to.
  const requested = params.get("v");
  const fromEmail = params.get("card");
  const current: VariationId = VARIATIONS.find((v) => v.id === (requested ?? fromEmail))?.id ?? "a";
  const introParam = params.get("intro");

  // First-visit opening: the page mounts when the intro starts revealing it, so the
  // page's own entrance animations play as the intro clears.
  const [intro, setIntro] = useState<{ v: VariationId; n: number } | null>(() =>
    shouldPlayIntro(current, introParam) ? { v: current, n: 0 } : null,
  );
  const [pageShown, setPageShown] = useState(() => intro === null);
  const firstRender = useRef(true);
  useEffect(() => {
    if (firstRender.current) { firstRender.current = false; return; }
    if (shouldPlayIntro(current, introParam)) {
      setPageShown(false);
      setIntro((prev) => ({ v: current, n: (prev?.n ?? 0) + 1 }));
    } else {
      // Switched away mid-opening to a version that has none: clear it now.
      setIntro(null);
      setPageShown(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [current]);
  const replay = () => {
    // Same rule as the first visit: no opening for reduced-motion visitors.
    if (!shouldPlayIntro(current, "1")) return;
    setPageShown(false);
    setIntro((prev) => ({ v: current, n: (prev?.n ?? 0) + 1 }));
  };

  useSEO({
    title: "Happy Holidays | Black Tech Street",
    description: "Happy holidays from all of us at Black Tech Street.",
    ogUrl: PAGE_URL,
    canonical: PAGE_URL,
  });

  return (
    <>
      <style>{holidayStyles}</style>
      {pageShown && current === "a" && <CityLights />}
      {pageShown && current === "b" && <SnowGlobeCard />}
      {pageShown && current === "c" && <NeonCircuit />}
      {intro && (
        <IntroOverlay key={`${intro.v}-${intro.n}`} variant={intro.v} onReveal={() => setPageShown(true)} onDone={() => setIntro(null)} />
      )}

      {/* Review switcher: shown only when a variation is named in the link (?v=a, b or c). */}
      {requested && (
        <nav aria-label="Page variations" className="fixed bottom-4 left-1/2 z-50 flex -translate-x-1/2 gap-1 whitespace-nowrap rounded-full border border-white/15 bg-black/70 p-1 text-xs text-white backdrop-blur">
          {VARIATIONS.map((v) => (
            <button
              key={v.id}
              type="button"
              onClick={() => setParams({ v: v.id }, { replace: true })}
              className={`rounded-full px-3 py-1.5 transition ${current === v.id ? "bg-emerald-500 text-black" : "hover:bg-white/10"}`}
            >
              {v.id.toUpperCase()}
              <span className="hidden sm:inline"> · {v.name}</span>
            </button>
          ))}
          <button type="button" onClick={replay} aria-label="Replay intro" title="Replay intro" className="rounded-full px-2.5 py-1.5 hover:bg-white/10">
            <RotateCcw className="h-3.5 w-3.5" />
          </button>
        </nav>
      )}
    </>
  );
};

export default HappyHolidays;
