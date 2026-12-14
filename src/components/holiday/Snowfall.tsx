import { forwardRef, useEffect, useImperativeHandle, useRef } from "react";

export type SnowHandle = { shake: () => void };

type Props = {
  /** Flakes per 10,000 px² of canvas. */
  density?: number;
  /** "soft" draws round flakes with blurred close-up bokeh; "crystal" draws
   *  six-armed circuit-style crystals for the nearest flakes. */
  look?: "soft" | "crystal";
  /** Tint for crystal flakes. */
  color?: string;
  /** Fill the viewport (fixed) or the parent element (absolute). */
  fixed?: boolean;
  /** Share of flakes drawn as twinkling gold/green glitter (snow-globe style), 0 to 1. */
  glitter?: number;
  className?: string;
};

type Flake = {
  x: number; y: number; vx: number; vy: number;
  r: number; depth: number; phase: number; spin: number; angle: number; a: number;
  /** 0 = snow, 1 = gold glitter, 2 = green glitter */
  g: 0 | 1 | 2;
};

const SPRITE = 64;

/** Pre-rendered flake images, so each frame is cheap drawImage calls instead of
 *  building gradients and paths per flake (the main cost on phones). */
function makeSprites(color: string) {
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
  const crystal = make((c) => {
    c.translate(h, h);
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = 3;
    c.lineCap = "round";
    c.shadowColor = color;
    c.shadowBlur = 6;
    const arm = h - 8;
    for (let i = 0; i < 6; i++) {
      c.rotate(Math.PI / 3);
      c.beginPath();
      c.moveTo(0, 0);
      c.lineTo(0, -arm);
      c.moveTo(0, -arm * 0.55);
      c.lineTo(arm * 0.28, -arm * 0.8);
      c.stroke();
      c.beginPath();
      c.arc(0, -arm, 3.2, 0, Math.PI * 2);
      c.fill();
    }
  });
  const tinted = make((c) => {
    c.fillStyle = color;
    c.beginPath();
    c.arc(h, h, h * 0.6, 0, Math.PI * 2);
    c.fill();
  });
  // Four-point sparkle for glitter.
  const sparkle = (tint: string) =>
    make((c) => {
      c.translate(h, h);
      c.fillStyle = tint;
      c.shadowColor = tint;
      c.shadowBlur = 10;
      c.beginPath();
      for (let i = 0; i < 8; i++) {
        const rad = i % 2 === 0 ? h - 6 : 5;
        const a = (i * Math.PI) / 4 - Math.PI / 2;
        c.lineTo(Math.cos(a) * rad, Math.sin(a) * rad);
      }
      c.closePath();
      c.fill();
      c.fillStyle = "#fff";
      c.beginPath();
      c.arc(0, 0, 4, 0, Math.PI * 2);
      c.fill();
    });
  return { dot, bokeh, crystal, tinted, gold: sparkle("#fcd34d"), green: sparkle("#6ee7b7") };
}

/**
 * Canvas snowfall: depth bands with parallax speeds, slow wind gusts, flakes
 * that drift away from the pointer, and an optional shake burst. Pauses in
 * background tabs; draws a still frame for reduced-motion users.
 */
const Snowfall = forwardRef<SnowHandle, Props>(function Snowfall(
  { density = 1.9, look = "soft", color = "#ffffff", fixed = true, glitter = 0, className = "" },
  ref,
) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const shakeRef = useRef(0);

  useImperativeHandle(ref, () => ({ shake: () => { shakeRef.current = 1; } }), []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;
    const host = fixed ? null : canvas.parentElement;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const sprites = makeSprites(color);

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
        spin: (Math.random() - 0.5) * 0.02,
        angle: Math.random() * Math.PI,
        a: 0.4 + depth * 0.6,
        g: Math.random() < glitter ? (Math.random() < 0.65 ? 1 : 2) : 0,
      };
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        if (f.g) {
          // Glitter catches the light as it tumbles.
          ctx.globalAlpha = 0.25 + 0.75 * Math.abs(Math.sin(time * 9 + f.phase));
          const s = 4 + f.r * 2.4;
          ctx.drawImage(f.g === 1 ? sprites.gold : sprites.green, f.x - s / 2, f.y - s / 2, s, s);
          continue;
        }
        ctx.globalAlpha = f.a;
        if (look === "crystal" && f.depth > 0.74) {
          const s = f.r * 5;
          ctx.save();
          ctx.translate(f.x, f.y);
          ctx.rotate(f.angle);
          ctx.drawImage(sprites.crystal, -s / 2, -s / 2, s, s);
          ctx.restore();
        } else if (f.depth > 0.8) {
          const s = f.r * 4.4;
          ctx.drawImage(sprites.bokeh, f.x - s / 2, f.y - s / 2, s, s);
        } else {
          const s = f.r * 2.4;
          ctx.drawImage(look === "crystal" ? sprites.tinted : sprites.dot, f.x - s / 2, f.y - s / 2, s, s);
        }
      }
      ctx.globalAlpha = 1;
    };

    const resize = () => {
      const box = host?.getBoundingClientRect();
      const w = box ? box.width : window.innerWidth;
      const h = box ? box.height : window.innerHeight;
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
      if (shakeRef.current === 1) {
        for (const f of flakes) {
          f.vy -= 2 + Math.random() * 5;
          f.vx += (Math.random() - 0.5) * 10;
        }
      }
      shakeRef.current = shakeRef.current > 0 ? Math.max(0, shakeRef.current - 0.012 * dt) : 0;
      const swirl = shakeRef.current;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const terminal = (0.4 + f.depth * 1.4) * (f.g ? 0.55 : 1);
        f.vy += (terminal - f.vy) * 0.03 * dt;
        const targetVx = wind * (0.4 + f.depth) + Math.sin(time * 6 + f.phase) * 0.35;
        f.vx += (targetVx - f.vx) * 0.02 * dt;
        if (swirl > 0) {
          const dx = f.x - width / 2, dy = f.y - height / 2;
          f.vx += -dy * 0.0009 * swirl * dt;
          f.vy += dx * 0.0009 * swirl * dt;
        }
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
        f.angle += f.spin * dt;
        // Inside a container (the snow globe), flakes bounce off the top instead of leaving.
        if (!fixed && f.y < f.r) { f.y = f.r; f.vy = Math.abs(f.vy) * 0.35; }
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
    const ro = host ? new ResizeObserver(resize) : null;
    if (ro && host) ro.observe(host);
    else window.addEventListener("resize", resize);
    window.addEventListener("pointermove", onPointer, { passive: true });
    window.addEventListener("pointerup", onLeave, { passive: true });
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduced) raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      window.removeEventListener("pointerup", onLeave);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density, look, color, fixed, glitter]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${fixed ? "fixed" : "absolute"} inset-0 h-full w-full ${className}`}
    />
  );
});

export default Snowfall;
