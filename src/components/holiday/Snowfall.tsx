import { useEffect, useRef } from "react";

type Props = {
  /** Flakes per 10,000 px² of the viewport. */
  density?: number;
  className?: string;
};

type Flake = {
  x: number; y: number; vx: number; vy: number;
  r: number; depth: number; phase: number; a: number;
};

const SPRITE = 64;

/** Pre-rendered flake images, so each frame is cheap drawImage calls instead of
 *  building gradients and paths per flake (the main cost on phones). */
function makeSprites() {
  const make = (paint: (c: CanvasRenderingContext2D) => void) => {
    const c = document.createElement("canvas");
    c.width = c.height = SPRITE;
    const ctx = c.getContext("2d");
    if (ctx) paint(ctx);
    return c;
  };
  const h = SPRITE / 2;
  const dot = make((c) => {
    const g = c.createRadialGradient(h, h, 0, h, h, h);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.55, "rgba(255,255,255,0.95)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, SPRITE, SPRITE);
  });
  const bokeh = make((c) => {
    const g = c.createRadialGradient(h, h, 0, h, h, h);
    g.addColorStop(0, "rgba(255,255,255,0.85)");
    g.addColorStop(0.4, "rgba(255,255,255,0.45)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    c.fillStyle = g;
    c.fillRect(0, 0, SPRITE, SPRITE);
  });
return { dot, bokeh };
}

/**
 * Canvas snowfall over the whole viewport: depth bands with parallax speeds, slow
 * wind gusts, and flakes that drift away from the pointer. Pauses in background
 * tabs; draws a still frame for reduced-motion users.
 */
export default function Snowfall({ density = 1.9, className = "" }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sprites = makeSprites();

    let width = 0, height = 0, raf = 0, last = 0, time = 0;
    let flakes: Flake[] = [];
    const pointer = { x: -999, y: -999, vx: 0, vy: 0, active: false };

    const spawn = (anywhere: boolean): Flake => {
      const depth = Math.random() ** 1.6; // most flakes far away, a few close
      return {
        x: Math.random() * width,
        y: anywhere ? Math.random() * height : -20 - Math.random() * 40,
        vx: 0,
        vy: 0.4 + depth * 1.4,
        r: 0.8 + depth * 3.2,
        depth,
        phase: Math.random() * Math.PI * 2,
        a: 0.4 + depth * 0.6,
      };
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.globalAlpha = f.a;
        if (f.depth > 0.8) {
          const s = f.r * 4.4;
          ctx.drawImage(sprites.bokeh, f.x - s / 2, f.y - s / 2, s, s);
        } else {
          const s = f.r * 2.4;
          ctx.drawImage(sprites.dot, f.x - s / 2, f.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      if (w === width && h === height) return;
      const widthChanged = w !== width;
      width = w;
      height = h;
      // Soft snow does not need 3x pixels; capping halves the fill work on phones.
      const dpr = Math.min(window.devicePixelRatio || 1, width < 600 ? 1.5 : 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.min(360, Math.round(((width * height) / 10000) * density));
      if (flakes.length === 0 || widthChanged) {
        flakes = Array.from({ length: target }, () => spawn(true));
      } else {
        // Height-only change (a phone's address bar showing or hiding): keep the
        // snow where it is instead of re-scattering it.
        while (flakes.length < target) flakes.push(spawn(true));
        flakes.length = target;
      }
      if (reduced) draw();
    };

    const step = (now: number) => {
      const dt = Math.min(2.5, last ? (now - last) / 16.67 : 1);
      last = now;
      time += dt * 0.008;
      // Slow gusts: layered sines give wind that builds and fades.
      const wind = Math.sin(time * 0.9) * 0.55 + Math.sin(time * 2.3 + 1.3) * 0.3 + 0.2;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const terminal = 0.4 + f.depth * 1.4;
        f.vy += (terminal - f.vy) * 0.03 * dt;
        const targetVx = wind * (0.4 + f.depth) + Math.sin(time * 6 + f.phase) * 0.35;
        f.vx += (targetVx - f.vx) * 0.02 * dt;
        if (pointer.active) {
          const dx = f.x - pointer.x, dy = f.y - pointer.y;
          const d2 = dx * dx + dy * dy;
          if (d2 < 9000) {
            const push = (1 - d2 / 9000) * 0.08 * (0.3 + f.depth);
            f.vx += (pointer.vx * 0.5 + dx * 0.05) * push;
            f.vy += (pointer.vy * 0.5 + dy * 0.05) * push;
          }
        }
        f.x += f.vx * dt;
        f.y += f.vy * dt;
        if (f.y > height + 20) flakes[i] = spawn(false);
        else if (f.x > width + 20) f.x = -20;
        else if (f.x < -20) f.x = width + 20;
        else if (f.y < -120) f.y = -20;
      }
      pointer.vx *= 0.85;
      pointer.vy *= 0.85;
      draw();
      raf = requestAnimationFrame(step);
    };

    const onPointer = (e: PointerEvent) => {
      const box = canvas.getBoundingClientRect();
      const x = e.clientX - box.left, y = e.clientY - box.top;
      if (pointer.active) {
        pointer.vx = x - pointer.x;
        pointer.vy = y - pointer.y;
      }
      pointer.x = x;
      pointer.y = y;
      pointer.active = true;
    };
    const onLeave = () => { pointer.active = false; };
    const onVisibility = () => {
      cancelAnimationFrame(raf);
      last = 0;
      if (!document.hidden && !reduced) raf = requestAnimationFrame(step);
    };

    resize();
    window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerup", onLeave, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduced) raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerup", onLeave);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none fixed inset-0 h-full w-full ${className}`}
    />
  );
}
