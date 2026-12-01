import "~/styles/desk.css";

import { Suspense, lazy, useSyncExternalStore } from "react";
import { site } from "~/content/site";
import KeysNav from "~/ui/KeysNav";
import TopBar from "~/ui/TopBar";
import type { Route } from "./+types/desk";

// three.js dan scene dimuat terpisah setelah halaman tampil, agar teks terbaca lebih dulu
const World = lazy(() => import("~/scene/World"));
const noopSubscribe = () => () => {};

export function meta(_: Route.MetaArgs) {
  return [
    { title: "ziker · portofolio" },
    {
      name: "description",
      content:
        "Portofolio Ziker: robot, drone, dan aplikasi, di atas meja kerja yang melayang di angkasa.",
    },
  ];
}

export default function Desk() {
  // scene hanya dirender di browser (prerender HTML tidak punya WebGL)
  const client = useSyncExternalStore(
    noopSubscribe,
    () => true,
    () => false,
  );

  return (
    <>
      <div className="stage-fallback" aria-hidden />
      {client && (
        <Suspense fallback={null}>
          <World />
        </Suspense>
      )}
      <h1 className="sr-only">{site.name}: meja kerja robot, drone, dan aplikasi</h1>
      <TopBar />
      <KeysNav />
    </>
  );
}
