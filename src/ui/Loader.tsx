import { useWorld } from "~/store/useWorld";

/** Layar pemuatan singkat: progres aset 3D. Konten halaman tetap bisa dibaca. */
export default function Loader({ active }: { active: boolean }) {
  const progress = useWorld((s) => s.loadProgress);
  const done = !active || progress >= 100;
  return (
    <div className={done ? "loader done" : "loader"} aria-hidden>
      <span className="loader-text">memuat meja 3D · {progress}%</span>
      <span className="loader-bar">
        <i style={{ transform: `scaleX(${progress / 100})` }} />
      </span>
    </div>
  );
}
