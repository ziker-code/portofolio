/**
 * Data per-frame yang dibagi antarbagian scene (kursor, tombol, lengan).
 * Sengaja objek biasa yang bisa diubah, bukan state React: berubah tiap frame
 * dan tidak boleh memicu render ulang.
 */
export type V3 = { x: number; y: number; z: number };

export const runtime = {
  /** titik bidik lengan (melayang di atas meja / di atas tombol) */
  aim: { x: 1.6, y: 0.75, z: 0.5 } as V3,
  /** titik kursor di permukaan (untuk cincin penanda) */
  hit: { x: 1.6, y: 0, z: 0.5 } as V3,
  /** id tombol 3D di bawah kursor */
  hoverKey: null as string | null,
  /** bertambah setiap kursor bergerak di atas meja */
  moves: 0,
  /** tombol yang sedang ditekan lengan dan detik sejak mulai menekan */
  pressing: { id: null as string | null, t: 0, down: false },
  /** apakah lengan sedang tidur (untuk cincin & Zzz) */
  sleeping: false,
  /** detik sejak kursor terakhir bergerak */
  still: 0,
  /** scrollTop halaman konten (px), ditulis oleh lapisan halaman */
  pageScroll: 0,
  /** kemajuan kamera 0 (dekat) .. 1 (jauh) */
  camT: 0,
  /** jumlah frame yang sudah dirender (untuk uji frame rate) */
  frames: 0,
  /** "always" normal, "demand" saat hemat (lihat FrameBudget) */
  frameMode: "always" as "always" | "demand",
};

/** Batas area kursor di meja (PRD § Robotic arm). */
export const REACH = { xMin: -3.3, xMax: 3.3, zMin: -0.5, zMax: 2.0, hover: 0.75 } as const;
