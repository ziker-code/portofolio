import { SECTIONS, site } from "~/content/site";
import { useWorld } from "~/store/useWorld";

/**
 * Tombol HTML di bawah layar: jalan pintas keyboard (Tab + Enter) dan sentuh.
 * Menekan tombol di sini menyuruh lengan menekan tombol 3D yang sama.
 */
export default function KeysNav() {
  const pressKey = useWorld((s) => s.pressKey);
  const active = useWorld((s) => s.active);
  return (
    <div className="bottom">
      <nav className="keys" aria-label="Menu">
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-current={active === s.id ? "true" : undefined}
            onClick={() => pressKey(s.id)}
          >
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
