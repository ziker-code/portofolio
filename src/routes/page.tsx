import { useEffect, useRef } from "react";
import { Link, Outlet, useLocation, useNavigate } from "react-router";
import { SECTIONS, sectionForPath } from "~/content/site";
import { runtime } from "~/scene/runtime";
import { useWorld } from "~/store/useWorld";

/**
 * Lapisan halaman transparan di atas scene: tombol kembali, tab, lalu isi halaman.
 * Esc atau tombol kembali membawa ke meja ("/").
 */
export default function PageLayout() {
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const scroller = useRef<HTMLDivElement>(null);
  const back = useRef<HTMLButtonElement>(null);
  const active = sectionForPath(pathname);

  // halaman baru mulai dari atas
  useEffect(() => {
    scroller.current?.scrollTo({ top: 0 });
    runtime.pageScroll = 0;
  }, [pathname]);

  // kembali ke meja: scroll tidak lagi memundurkan kamera
  useEffect(() => () => void (runtime.pageScroll = 0), []);

  // fokus ke tombol kembali setelah lapisan muncul (untuk pengguna keyboard)
  useEffect(() => {
    const t = setTimeout(() => back.current?.focus({ preventScroll: true }), 900);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") navigate("/");
    };
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [navigate]);

  return (
    <div
      className="ui"
      ref={scroller}
      // scroll halaman membuat kamera mundur sedikit lagi
      onScroll={(e) => (runtime.pageScroll = e.currentTarget.scrollTop)}
    >
      <div className="scrim" aria-hidden />
      <div className="col">
        <div className="unav">
          <button type="button" className="back" ref={back} onClick={() => navigate("/")}>
            ← kembali ke meja
          </button>
          <nav className="tabs" aria-label="Halaman">
            {SECTIONS.map((s) => (
              <Link
                key={s.id}
                to={s.path}
                aria-current={active?.id === s.id ? "page" : undefined}
                // di kejauhan, lengan ikut menekan tombol yang sesuai (animasi saja)
                onClick={() => {
                  if (pathname !== s.path) useWorld.getState().pressKey(s.id, false);
                }}
              >
                {s.label}
              </Link>
            ))}
          </nav>
        </div>
        <main className="page" key={pathname}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
