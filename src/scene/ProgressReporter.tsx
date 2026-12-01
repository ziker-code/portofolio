import { useProgress } from "@react-three/drei";
import { useEffect } from "react";
import { useWorld } from "~/store/useWorld";

/**
 * Meneruskan progres unduhan model ke store, untuk layar pemuatan HTML (ui/Loader).
 * Maksimal 90%: sisanya kompilasi shader, ditandai 100 oleh Precompile.
 */
export default function ProgressReporter() {
  const progress = useProgress((s) => s.progress);
  useEffect(() => {
    useWorld.getState().setLoadProgress(Math.min(90, Math.round(progress * 0.9)));
  }, [progress]);
  return null;
}
