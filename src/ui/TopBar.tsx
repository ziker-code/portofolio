import { SECTIONS, site } from "~/content/site";
import { useWorld } from "~/store/useWorld";

/** Nama di kiri atas + chip status lengan (diumumkan sopan ke pembaca layar). */
export default function TopBar() {
  const status = useWorld((s) => s.status);
  const active = useWorld((s) => s.active);
  const led = SECTIONS.find((s) => s.id === active)?.led ?? "var(--acc)";
  return (
    <header className="top">
      <div className="brand">
        {site.name}
        <span>{site.tagline}</span>
      </div>
      <div className="chip" role="status" aria-live="polite">
        <i style={{ background: led }} aria-hidden />
        <span>{status}</span>
      </div>
    </header>
  );
}
