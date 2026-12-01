import "~/styles/desk.css";
import "~/styles/pages.css";

import { Suspense, lazy, useEffect, useSyncExternalStore } from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { SECTIONS, sectionForPath } from "~/content/site";
import { useWorld } from "~/store/useWorld";
import KeysNav from "~/ui/KeysNav";
import TopBar from "~/ui/TopBar";

// three.js dan scene dimuat terpisah setelah halaman tampil, agar teks terbaca lebih dulu
const World = lazy(() => import("~/scene/World"));
const noopSubscribe = () => () => {};

/**
 * Layout bersama semua route. Scene 3D dirender sekali di sini sehingga tetap hidup
 * (tidak dimuat ulang) saat pindah halaman.
 */
export default function Shell() {
  // scene hanya dirender di browser (HTML prerender tidak punya WebGL)
  const client = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );
  const { pathname } = useLocation();
  const navigate = useNavigate();
  const pageOpen = pathname !== "/";
  const sectionId = sectionForPath(pathname)?.id ?? null;

  // URL adalah sumber kebenaran: store (lengan, LED, tombol) mengikuti route
  useEffect(() => {
    const s = useWorld.getState();
    s.setPageOpen(pageOpen);
    s.setActive(sectionId);
  }, [pageOpen, sectionId]);

  // lengan menekan tombol → buka halamannya
  useEffect(() => {
    const s = useWorld.getState();
    s.setOnPressed((id) => {
      const sec = SECTIONS.find((x) => x.id === id);
      if (sec) navigate(sec.path);
    });
    return () => s.setOnPressed(null);
  }, [navigate]);

  return (
    <div className={pageOpen ? "app far" : "app"}>
      <div className="stage-fallback" aria-hidden />
      {client && (
        <Suspense fallback={null}>
          <World />
        </Suspense>
      )}
      <TopBar />
      <KeysNav hidden={pageOpen} />
      <Outlet />
    </div>
  );
}
