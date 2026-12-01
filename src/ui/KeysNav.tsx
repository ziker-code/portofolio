import { useEffect, useRef } from "react";
import { useNavigate } from "react-router";
import { SECTIONS, site } from "~/content/site";
import { useWorld } from "~/store/useWorld";

/**
 * Tombol HTML di bawah layar: jalan pintas keyboard (Tab + Enter) dan sentuh.
 * Menekan tombol di sini menyuruh lengan menekan tombol 3D yang sama; setelah
 * tombol amblas, halamannya terbuka.
 */
export default function KeysNav({ hidden = false }: { hidden?: boolean }) {
  const pressKey = useWorld((s) => s.pressKey);
  const navigate = useNavigate();
  const nav = useRef<HTMLElement>(null);
  const lastActive = useRef<string | null>(null);

  // kembali ke meja: kembalikan fokus keyboard ke tombol halaman yang tadi dibuka.
  // Hanya bergantung pada `hidden`: store mengosongkan `active` tepat setelah kembali,
  // dan itu tidak boleh membatalkan timer fokus.
  useEffect(() => {
    if (hidden) {
      lastActive.current = useWorld.getState().active;
      return;
    }
    const id = lastActive.current;
    if (!id) return;
    lastActive.current = null;
    const t = setTimeout(() => {
      if (document.activeElement && document.activeElement !== document.body) return;
      nav.current?.querySelector<HTMLButtonElement>(`[data-id="${id}"]`)?.focus();
    }, 50);
    return () => clearTimeout(t);
  }, [hidden]);
  return (
    // inert: saat halaman terbuka tombol ini tersembunyi dan tidak bisa difokus
    <div className="bottom" inert={hidden} aria-hidden={hidden || undefined}>
      <nav className="keys" aria-label="Menu" ref={nav}>
        {SECTIONS.map((s) => (
          <button
            key={s.id}
            data-id={s.id}
            type="button"
            onClick={() => {
              // lengan belum siap (scene masih dimuat / tanpa WebGL): buka langsung
              if (useWorld.getState().sceneReady) pressKey(s.id);
              else navigate(s.path);
            }}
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
