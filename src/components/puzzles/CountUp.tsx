import { useEffect, useRef } from "react";

export function CountUp({ from, to }: { from: number; to: number }) {
  const ref = useRef<HTMLSpanElement>(null);
  useEffect(() => {
    const node = ref.current;
    if (!node || from === to || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const start = performance.now();
    let frame = 0;
    function draw(now: number) {
      const progress = Math.min(1, (now - start) / 200);
      node!.textContent = String(Math.round(from + (to - from) * progress));
      if (progress < 1) frame = requestAnimationFrame(draw);
    }
    draw(start);
    return () => cancelAnimationFrame(frame);
  }, [from, to]);
  return <span ref={ref}>{to}</span>;
}
