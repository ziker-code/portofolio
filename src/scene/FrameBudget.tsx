import { useThree } from "@react-three/fiber";
import { useEffect } from "react";
import { useWorld } from "~/store/useWorld";
import { runtime } from "./runtime";

/** fps saat hemat: halaman terbuka, kamera sudah jauh, lengan tidur */
const IDLE_FPS = 15;

/**
 * Menurunkan frame rate saat scene hanya menjadi latar yang nyaris diam, agar baterai
 * dan GPU tidak terkuras sementara pengunjung membaca. Render juga otomatis berhenti
 * saat tab tidak terlihat (requestAnimationFrame berhenti).
 */
export default function FrameBudget() {
  const setFrameloop = useThree((s) => s.setFrameloop);
  const invalidate = useThree((s) => s.invalidate);

  useEffect(() => {
    let mode: "always" | "demand" = "always";
    let ticker: ReturnType<typeof setInterval> | undefined;
    const check = setInterval(() => {
      const calm = useWorld.getState().pageOpen && runtime.sleeping && runtime.camT === 1;
      if (calm && mode === "always") {
        mode = runtime.frameMode = "demand";
        setFrameloop("demand");
        ticker = setInterval(() => invalidate(), 1000 / IDLE_FPS);
      } else if (!calm && mode === "demand") {
        mode = runtime.frameMode = "always";
        clearInterval(ticker);
        setFrameloop("always");
      }
    }, 250);
    return () => {
      clearInterval(check);
      clearInterval(ticker);
      runtime.frameMode = "always";
      setFrameloop("always");
    };
  }, [setFrameloop, invalidate]);

  return null;
}
