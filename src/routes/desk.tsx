import type { Route } from "./+types/desk";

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

// Tahap 0: halaman kosong bertema gelap. Scene 3D masuk di Tahap 1.
export default function Desk() {
  return (
    <main
      style={{
        minHeight: "100dvh",
        display: "grid",
        placeItems: "center",
        textAlign: "center",
        padding: 24,
      }}
    >
      <div>
        <h1 style={{ fontSize: "var(--fs-title)", fontWeight: 500, margin: 0 }}>ziker</h1>
        <p className="meta">meja kerja sedang dirakit · tahap 0</p>
      </div>
    </main>
  );
}
