import { useRef, useState, type CSSProperties } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Share2, Check, Hand } from "lucide-react";
import btsLogo from "@/assets/logo_bts_dark_glow.png";
import { useSEO } from "@/hooks/useSEO";
import Snowfall, { type SnowHandle } from "@/components/holiday/Snowfall";
import TulsaSkyline, { holidayStyles } from "@/components/holiday/TulsaSkyline";

const PAGE_URL = "https://blacktechstreet.ai/holidays";

const VARIATIONS = [
  { id: "a", name: "City Lights" },
  { id: "b", name: "Snow Globe" },
  { id: "c", name: "Neon Circuit" },
] as const;
type VariationId = (typeof VARIATIONS)[number]["id"];

const delay = (s: number): CSSProperties => ({ animationDelay: `${s}s` });

function ShareButton({ className = "" }: { className?: string }) {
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
      className={`inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-2.5 text-sm font-medium text-white backdrop-blur transition hover:bg-white/20 focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400 ${className}`}
    >
      {copied ? <Check className="h-4 w-4" /> : <Share2 className="h-4 w-4" />}
      {copied ? "Link copied" : "Share this card"}
    </button>
  );
}

function Logo({ className = "" }: { className?: string }) {
  return (
    <Link to="/" aria-label="Black Tech Street home" className={`block ${className}`}>
      <div className="aspect-[1080/400] overflow-hidden">
        <img src={btsLogo} alt="Black Tech Street" className="w-full -translate-y-[30%]" />
      </div>
    </Link>
  );
}

/** The card's message: a lead line, a softer wish, and a sign-off, balanced so no word hangs alone. */
function Message({ className = "", style, signOff = "text-emerald-300/90" }: { className?: string; style?: CSSProperties; signOff?: string }) {
  return (
    <div className={`hol-rise max-w-md [text-wrap:balance] ${className}`} style={style}>
      <p className="font-display text-lg font-medium leading-snug tracking-tight text-white sm:text-xl">
        Thank you for building with us this year.
      </p>
      <p className="mt-1.5 text-[15px] leading-relaxed text-slate-300 sm:text-base">
        Wishing you rest, warmth, and a bright new year.
      </p>
      <p className={`mt-3 font-display text-sm font-medium ${signOff}`}>From all of us at Black Tech Street</p>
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

      <TulsaSkyline className="absolute inset-x-0 bottom-0 h-[46vh] min-h-[300px] w-full" />
      <Snowfall />

      <div className="relative z-30 mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-6 pt-[7vh] text-center [text-shadow:0_2px_18px_rgba(3,6,15,0.85)]">
        <Logo className="hol-rise w-44 sm:w-56" />
        <h1 className="hol-rise mt-8 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl md:text-8xl" style={delay(0.25)}>
          Happy
          <br />
          <span className="hol-shimmer bg-[linear-gradient(90deg,#6ee7b7,#ffffff,#fcd34d,#ffffff,#6ee7b7)] bg-clip-text text-transparent [text-shadow:none]">
            Holidays
          </span>
        </h1>
        <Message className="mt-7" style={delay(0.5)} />
        <ShareButton className="hol-rise mt-8" />
      </div>
    </main>
  );
}

/* B · Snow Globe: Tulsa inside a glass globe; tap it to shake the snow. */
function SnowGlobe() {
  const snow = useRef<SnowHandle>(null);
  const globe = useRef<HTMLDivElement>(null);
  const shake = () => {
    snow.current?.shake();
    // Restart the wobble without remounting the globe (which would reset the scene).
    const el = globe.current;
    if (!el) return;
    el.classList.remove("hol-wobble");
    void el.offsetWidth;
    el.classList.add("hol-wobble");
  };

  return (
    <main className="relative min-h-[100svh] overflow-hidden bg-[#040812] text-white">
      <div
        className="absolute inset-0"
        style={{ background: "radial-gradient(60% 50% at 50% 58%, rgba(16,185,129,0.18), transparent 70%), linear-gradient(180deg,#03060f,#0a1628)" }}
      />
      <Snowfall density={0.35} />

      <div className="relative z-30 mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-6 pb-16 pt-[5vh] text-center">
        <Logo className="hol-rise w-36 sm:w-44" />
        <h1 className="hol-rise mt-5 font-display text-4xl font-bold tracking-tight sm:text-6xl" style={delay(0.2)}>
          Happy{" "}
          <span className="hol-shimmer bg-[linear-gradient(90deg,#6ee7b7,#ffffff,#fcd34d,#ffffff,#6ee7b7)] bg-clip-text text-transparent">Holidays</span>
        </h1>

        <div className="hol-rise mt-6 flex flex-col items-center" style={delay(0.4)}>
          <button
            type="button"
            onClick={shake}
            aria-label="Shake the snow globe"
            className="relative aspect-square w-[min(78vw,360px)] rounded-full focus:outline-none focus-visible:ring-2 focus-visible:ring-emerald-400"
          >
            <div ref={globe} className="absolute inset-0 origin-bottom">
              <div className="absolute inset-0 overflow-hidden rounded-full bg-[linear-gradient(180deg,#071021_0%,#0b1c36_60%,#10294a_100%)]">
                <div className="absolute inset-x-0 bottom-0 h-[40%] bg-[radial-gradient(80%_100%_at_50%_100%,rgba(16,185,129,0.25),transparent)]" />
                <TulsaSkyline viewBox="780 60 840 540" className="absolute inset-x-0 bottom-0 h-[78%] w-full" />
                <Snowfall ref={snow} fixed={false} density={3.2} />
              </div>
              {/* glass */}
              <div className="pointer-events-none absolute inset-0 rounded-full border border-white/25 shadow-[inset_0_0_40px_rgba(255,255,255,0.12),inset_-18px_-24px_60px_rgba(0,0,0,0.45),0_30px_80px_rgba(16,185,129,0.15)]" />
              <div className="pointer-events-none absolute left-[14%] top-[9%] h-[34%] w-[22%] rotate-[24deg] rounded-full bg-gradient-to-b from-white/30 to-transparent blur-[2px]" />
              <div className="pointer-events-none absolute bottom-[16%] right-[12%] h-[8%] w-[8%] rounded-full bg-white/15 blur-sm" />
            </div>
          </button>
          {/* base */}
          <div className="-mt-6 flex h-16 w-[min(62vw,320px)] flex-col items-center bg-[linear-gradient(180deg,#1b2436,#0b111c)] shadow-2xl [clip-path:polygon(8%_0,92%_0,100%_100%,0_100%)]">
            <div className="h-[3px] w-full bg-gradient-to-r from-emerald-500/0 via-emerald-400 to-emerald-500/0" />
            {/* engraved brass nameplate */}
            <div className="mt-3.5 rounded-[3px] border border-amber-200/25 bg-[linear-gradient(180deg,#3b301b,#1f180c)] px-3 py-1 shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_1px_2px_rgba(0,0,0,0.6)]">
              <span className="block bg-[linear-gradient(180deg,#fef3c7,#e0b354_60%,#b8862f)] bg-clip-text font-display text-[10px] font-bold uppercase tracking-[0.2em] text-transparent sm:text-[11px]">
                Black Tech Street
              </span>
            </div>
          </div>
        </div>

        <p className="hol-rise mt-4 inline-flex items-center gap-1.5 text-[13px] text-slate-400" style={delay(0.8)}>
          <Hand className="h-3.5 w-3.5" aria-hidden="true" />
          Tap the globe to shake the snow
        </p>
        <Message className="mt-6" style={delay(0.6)} />
        <ShareButton className="hol-rise mt-6" />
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
          className="hol-grid absolute -inset-x-1/2 top-0 h-[200%] origin-top [transform:rotateX(62deg)]"
          style={{
            backgroundImage:
              "linear-gradient(rgba(52,211,153,0.35) 1px, transparent 1px), linear-gradient(90deg, rgba(52,211,153,0.35) 1px, transparent 1px)",
            backgroundSize: "48px 48px",
            maskImage: "linear-gradient(180deg, black, transparent 85%)",
            WebkitMaskImage: "linear-gradient(180deg, black, transparent 85%)",
          }}
        />
      </div>
      <TulsaSkyline mode="neon" viewBox="-300 0 3000 600" className="absolute inset-x-0 bottom-[11vh] h-[30vh] min-h-[240px] w-full" />
      <Snowfall look="crystal" color="#a7f3d0" density={1.3} />

      <div className="relative z-30 mx-auto flex min-h-[100svh] max-w-3xl flex-col items-center px-6 pt-[7vh] text-center">
        <Logo className="hol-rise w-44 sm:w-56" />
        <h1 className="hol-rise mt-8 font-display text-5xl font-bold leading-[0.95] tracking-tight sm:text-7xl md:text-8xl" style={delay(0.25)}>
          Happy
          <br />
          <span className="text-emerald-300 [text-shadow:0_0_12px_rgba(52,211,153,0.8),0_0_40px_rgba(16,185,129,0.6)]">Holidays</span>
        </h1>
        <Message className="mt-7" style={delay(0.5)} />
        <ShareButton className="hol-rise mt-8 border-emerald-400/40 bg-emerald-400/10 hover:bg-emerald-400/20" />
      </div>
    </main>
  );
}

const HappyHolidays = () => {
  const [params, setParams] = useSearchParams();
  const requested = params.get("v");
  const current: VariationId = VARIATIONS.find((v) => v.id === requested)?.id ?? "a";

  useSEO({
    title: "Happy Holidays | Black Tech Street",
    description: "Happy holidays from all of us at Black Tech Street.",
    ogUrl: PAGE_URL,
    canonical: PAGE_URL,
  });

  return (
    <>
      <style>{holidayStyles}</style>
      {current === "a" && <CityLights />}
      {current === "b" && <SnowGlobe />}
      {current === "c" && <NeonCircuit />}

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
        </nav>
      )}
    </>
  );
};

export default HappyHolidays;
