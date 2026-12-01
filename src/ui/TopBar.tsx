import { site } from "~/content/site";
import { useWorld } from "~/store/useWorld";

/**
 * Nama di kiri atas. Kanan atas kosong, kecuali pesan kecil saat 3D tidak jalan
 * penuh (tanpa WebGL / model gagal dimuat).
 */
export default function TopBar() {
  const notice = useWorld((s) => s.notice);
  return (
    <header className="top">
      <div className="brand">
        {site.name}
        <span>{site.tagline}</span>
      </div>
      {notice && (
        <p className="notice" role="note">
          {notice}
        </p>
      )}
    </header>
  );
}
