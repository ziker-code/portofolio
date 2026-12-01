import { SECTIONS, site } from "~/content/site";
import { useWorld } from "~/store/useWorld";

/**
 * Tombol HTML di bawah layar: jalan pintas keyboard (Tab + Enter) dan sentuh.
 * Menekan tombol di sini menyuruh lengan menekan tombol 3D yang sama; setelah
 * tombol amblas, halamannya terbuka.
 */
export default function KeysNav({ hidden = false }: { hidden?: boolean }) {
  const pressKey = useWorld((s) => s.pressKey);
  return (
    // inert: saat halaman terbuka tombol ini tersembunyi dan tidak bisa difokus
    <div className="bottom" inert={hidden} aria-hidden={hidden || undefined}>
      <nav className="keys" aria-label="Menu">
        {SECTIONS.map((s) => (
          <button key={s.id} type="button" onClick={() => pressKey(s.id)}>
            {s.label}
          </button>
        ))}
      </nav>
      <p className="hint">
        <span className="hint-fine">{site.hint}</span>
        <span className="hint-touch">{site.hintTouch}</span>
      </p>
    </div>
  );
}
