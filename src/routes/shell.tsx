import "~/styles/desk.css";
import "~/styles/pages.css";

import {
  Component,
  type ReactNode,
  Suspense,
  lazy,
  useEffect,
  useState,
  useSyncExternalStore,
} from "react";
import { Outlet, useLocation, useNavigate } from "react-router";
import { SECTIONS, sectionForPath } from "~/content/site";
import { hasWebGL } from "~/lib/webgl";
import { useWorld } from "~/store/useWorld";
import Announcer from "~/ui/Announcer";
import KeysNav from "~/ui/KeysNav";
import Loader from "~/ui/Loader";
import TopBar from "~/ui/TopBar";

// three.js dan scene dimuat terpisah setelah halaman tampil, agar teks terbaca lebih dulu
const World = lazy(() => import("~/scene/World"));
const noopSubscribe = () => () => {};

const NO_WEBGL = "3D isn't supported in this browser · showing a picture of the desk";

/** Bila canvas gagal dibuat (driver/GPU), tampilkan gambar statis alih-alih scene. */
class SceneBoundary extends Component<
  { children: ReactNode; onFail: () => void },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("scene 3D gagal dibuat", error);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

/**
 * Pengganti scene tanpa WebGL: gambar meja yang dirender dari scene asli
 * (public/media/desk-near.webp & desk-far.webp). Semua halaman tetap berfungsi.
 */
function StaticDesk({ far }: { far: boolean }) {
  return (
    <div className={far ? "stage-static far" : "stage-static"} aria-hidden>
      <img src="/media/desk-near.webp" alt="" className="near-img" decoding="async" />
      <img src="/media/desk-far.webp" alt="" className="far-img" decoding="async" />
    </div>
  );
}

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
  // null saat prerender; di browser: apakah WebGL tersedia
  const webglSupported = useSyncExternalStore(noopSubscribe, hasWebGL, () => null);
  // canvas bisa tetap gagal dibuat walau WebGL terdeteksi (driver/GPU)
  const [sceneFailed, setSceneFailed] = useState(false);
  const webgl = webglSupported === null ? null : webglSupported && !sceneFailed;
  useEffect(() => {
    if (webgl === false) useWorld.getState().setNotice(NO_WEBGL);
  }, [webgl]);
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
      {webgl === false && <StaticDesk far={pageOpen} />}
      {client && webgl && (
        <SceneBoundary onFail={() => setSceneFailed(true)}>
          <Suspense fallback={null}>
            <World />
          </Suspense>
        </SceneBoundary>
      )}
      <Loader active={!!(client && webgl)} />
      <TopBar />
      <Announcer />
      <KeysNav hidden={pageOpen} />
      <Outlet />
    </div>
  );
}
