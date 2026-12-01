import { SECTIONS, site } from "~/content/site";
import { useWorld } from "~/store/useWorld";

/** Nama di kiri atas + chip status lengan (visual; pengumuman lewat Announcer). */
export default function TopBar() {
  const status = useWorld((s) => s.status);
  const notice = useWorld((s) => s.notice);
  const active = useWorld((s) => s.active);
  const led = SECTIONS.find((s) => s.id === active)?.led ?? "var(--acc)";
  return (
    <header className="top">
      <div className="brand">
        {site.name}
        <span>{site.tagline}</span>
      </div>
      <div className="top-right">
        {notice ? (
          <p className="notice" role="note">
            {notice}
          </p>
        ) : (
          <div className="chip" aria-hidden>
            <i style={{ background: led }} aria-hidden />
            <span>{status}</span>
          </div>
        )}
      </div>
    </header>
  );
}
