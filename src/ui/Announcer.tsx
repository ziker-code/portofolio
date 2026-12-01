import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router";
import { sectionForPath } from "~/content/site";
import { useWorld } from "~/store/useWorld";

/**
 * Pengumuman sopan untuk pembaca layar. Hanya kejadian penting yang diumumkan
 * (halaman terbuka, kembali ke meja, lengan menekan/tidur), bukan setiap animasi
 * idle yang tampil di chip status.
 */
export default function Announcer() {
  const { pathname } = useLocation();
  const [message, setMessage] = useState("");
  const first = useRef(true);

  useEffect(() => {
    // jangan umumkan halaman pertama yang dimuat (sudah dibaca dari judulnya)
    if (first.current) {
      first.current = false;
      return;
    }
    const sec = sectionForPath(pathname);
    const text =
      pathname === "/" ? "kembali ke meja" : `halaman ${sec?.label ?? "tidak ditemukan"} terbuka`;
    const t = setTimeout(() => setMessage(text), 100);
    return () => clearTimeout(t);
  }, [pathname]);

  useEffect(
    () =>
      useWorld.subscribe((s, prev) => {
        if (s.status === prev.status) return;
        if (s.status.startsWith("menekan")) setMessage(`lengan robot ${s.status}`);
        else if (s.status.startsWith("tidur")) setMessage("lengan robot tertidur");
      }),
    [],
  );

  return (
    <p className="sr-only" role="status" aria-live="polite">
      {message}
    </p>
  );
}
