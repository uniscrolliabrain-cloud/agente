import { useEffect, useRef } from "react";
/** Nieve ligera sobre la escena. Quieta si la persona prefiere menos movimiento. */
export default function Snow() {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const canvas = ref.current, ink = canvas?.getContext("2d");
    if (!canvas || !ink || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0, last = performance.now();
    const flakes = Array.from({ length: 46 }, () => ({ x: Math.random(), y: Math.random(), r: .7 + Math.random() * 2.1, v: .018 + Math.random() * .035, s: Math.random() * 6 }));
    const size = () => { const d = Math.min(2, devicePixelRatio); canvas.width = canvas.clientWidth * d; canvas.height = canvas.clientHeight * d; ink.setTransform(d, 0, 0, d, 0, 0); };
    const draw = (now: number) => {
      const dt = Math.min(.05, (now - last) / 1000), w = canvas.clientWidth, h = canvas.clientHeight; last = now;
      ink.clearRect(0, 0, w, h); ink.fillStyle = "rgba(255,255,255,.62)";
      for (const f of flakes) { f.y += f.v * dt; if (f.y > 1.02) { f.y = -.02; f.x = Math.random(); } ink.beginPath(); ink.arc((f.x + Math.sin(now / 1900 + f.s) * .012) * w, f.y * h, f.r, 0, 7); ink.fill(); }
      frame = requestAnimationFrame(draw);
    };
    size(); addEventListener("resize", size); frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); removeEventListener("resize", size); };
  }, []);
  return <canvas ref={ref} className="gift-snow" aria-hidden="true" />;
}
