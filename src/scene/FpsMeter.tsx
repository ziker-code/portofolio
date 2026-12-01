import { useFrame } from "@react-three/fiber";
import { useEffect, useRef } from "react";

/**
 * Penghitung fps kecil untuk menguji di perangkat sungguhan: buka situs dengan
 * ?fps di URL (mis. https://…/?fps). Tidak dirender tanpa parameter itu.
 */
export default function FpsMeter() {
  const el = useRef<HTMLDivElement | null>(null);
  const acc = useRef({ frames: 0, time: 0 });

  useEffect(() => {
    const d = document.createElement("div");
    d.style.cssText =
      "position:fixed;left:12px;bottom:12px;z-index:20;font:12px monospace;color:#9f9;background:#000a;padding:4px 8px;border-radius:4px;pointer-events:none";
    document.body.appendChild(d);
    el.current = d;
    return () => d.remove();
  }, []);

  useFrame((state, delta) => {
    const a = acc.current;
    a.frames++;
    a.time += delta;
    if (a.time >= 0.5 && el.current) {
      const dpr = state.gl.getPixelRatio().toFixed(2);
      el.current.textContent = `${Math.round(a.frames / a.time)} fps · dpr ${dpr} · ${state.performance.current.toFixed(2)}`;
      a.frames = 0;
      a.time = 0;
    }
  });
  return null;
}
