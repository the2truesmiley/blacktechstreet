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
  className?: string;
};

type Flake = {
  x: number; y: number; vx: number; vy: number;
  r: number; depth: number; phase: number; spin: number; angle: number; a: number;
};

/**
 * Canvas snowfall: three depth bands with parallax speeds, slow wind gusts,
 * flakes that drift away from the pointer, and an optional shake burst.
 * Pauses in background tabs; draws a still frame for reduced-motion users.
 */
const Snowfall = forwardRef<SnowHandle, Props>(function Snowfall(
  { density = 1.9, look = "soft", color = "#ffffff", fixed = true, className = "" },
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
        r: 0.7 + depth * 3.2,
        depth,
        phase: Math.random() * Math.PI * 2,
        spin: (Math.random() - 0.5) * 0.02,
        angle: Math.random() * Math.PI,
        a: 0.35 + depth * 0.6,
      };
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const box = host?.getBoundingClientRect();
      width = box ? box.width : window.innerWidth;
      height = box ? box.height : window.innerHeight;
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const target = Math.min(420, Math.round(((width * height) / 10000) * density));
      flakes = Array.from({ length: target }, () => spawn(true));
      if (reduced) draw();
    };

    const crystal = (f: Flake) => {
      const arm = f.r * 2.1;
      ctx.save();
      ctx.translate(f.x, f.y);
      ctx.rotate(f.angle);
      ctx.strokeStyle = color;
      ctx.lineWidth = Math.max(0.8, f.r * 0.35);
      ctx.lineCap = "round";
      for (let i = 0; i < 6; i++) {
        ctx.rotate(Math.PI / 3);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(0, -arm);
        ctx.moveTo(0, -arm * 0.55);
        ctx.lineTo(arm * 0.28, -arm * 0.8);
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(0, -arm, ctx.lineWidth * 1.1, 0, Math.PI * 2);
        ctx.fillStyle = color;
        ctx.fill();
      }
      ctx.restore();
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      for (const f of flakes) {
        ctx.globalAlpha = f.a;
        if (look === "crystal" && f.depth > 0.74) {
          crystal(f);
          continue;
        }
        if (f.depth > 0.8) {
          // Close-up flakes: soft out-of-focus bokeh.
          const g = ctx.createRadialGradient(f.x, f.y, 0, f.x, f.y, f.r * 2.2);
          g.addColorStop(0, "rgba(255,255,255,0.9)");
          g.addColorStop(1, "rgba(255,255,255,0)");
          ctx.fillStyle = g;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r * 2.2, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = look === "crystal" ? color : "#ffffff";
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.r, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      ctx.globalAlpha = 1;
    };

    const step = (now: number) => {
      const dt = Math.min(2.5, last ? (now - last) / 16.67 : 1);
      last = now;
      time += dt * 0.008;
      // Slow gusts: layered sines give wind that builds and fades.
      const wind = Math.sin(time * 0.9) * 0.55 + Math.sin(time * 2.3 + 1.3) * 0.3 + 0.2;
      const shake = shakeRef.current;
      if (shake === 1) {
        for (const f of flakes) {
          f.vy -= 2 + Math.random() * 5;
          f.vx += (Math.random() - 0.5) * 10;
        }
      }
      shakeRef.current = shake > 0 ? Math.max(0, shake - 0.012 * dt) : 0;
      const swirl = shakeRef.current;

      for (let i = 0; i < flakes.length; i++) {
        const f = flakes[i];
        const terminal = 0.4 + f.depth * 1.4;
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
    document.addEventListener("pointerleave", onLeave);
    document.addEventListener("visibilitychange", onVisibility);
    if (!reduced) raf = requestAnimationFrame(step);

    return () => {
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", resize);
      window.removeEventListener("pointermove", onPointer);
      document.removeEventListener("pointerleave", onLeave);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [density, look, color, fixed]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`pointer-events-none ${fixed ? "fixed" : "absolute"} inset-0 h-full w-full ${className}`}
    />
  );
});

export default Snowfall;
