/**
 * Lintasan kamera dekat ↔ jauh. Fungsi murni (tanpa three.js) agar bisa dites.
 *
 * Dekat : kamera di depan meja, cukup mundur agar keempat tombol muat di layar.
 * Jauh  : meja mengecil ke kanan layar dan menjadi latar halaman konten
 *         (di layar sempit meja tetap di tengah, di belakang teks).
 */
import { easeInOutCubic } from "~/lib/math";

export type P3 = { x: number; y: number; z: number };

export const CAMERA_FOV = 38;
/** durasi transisi (detik); 0,3 s saat prefers-reduced-motion */
export const TRANSITION = 1.5;
export const TRANSITION_REDUCED = 0.3;
/** tinggi lengkung kamera di tengah perjalanan */
export const ARC = 2.2;
/** lebar layar (px) yang dianggap sempit */
export const NARROW_PX = 760;

const NEAR_POS = { x: 0, y: 6.0, z: 8.2 };
const NEAR_LOOK = { x: 0, y: 0.9, z: 0.4 };
const NEAR_DIST = Math.hypot(NEAR_POS.y - NEAR_LOOK.y, NEAR_POS.z - NEAR_LOOK.z);
/** setengah lebar yang harus terlihat di posisi dekat: empat tombol (±3,1) + ruang */
const FIT_HALF_WIDTH = 3.5;

/** Faktor mundur kamera dekat agar baris tombol muat secara horizontal. */
export function nearFit(aspect: number, fov = CAMERA_FOV) {
  const halfW = Math.tan(((fov / 2) * Math.PI) / 180) * aspect * NEAR_DIST;
  return Math.max(1, FIT_HALF_WIDTH / halfW);
}

export function poses(aspect: number, widthPx: number) {
  const m = nearFit(aspect);
  const narrow = widthPx <= NARROW_PX;
  return {
    nearPos: { x: NEAR_POS.x, y: NEAR_POS.y * m, z: NEAR_POS.z * m },
    nearLook: NEAR_LOOK,
    farPos: narrow ? { x: 0, y: 8, z: 34 } : { x: -11, y: 8, z: 30 },
    farLook: narrow ? { x: 0, y: 4.5, z: 0 } : { x: -9, y: 1.2, z: 0 },
  };
}

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const lerp3 = (a: P3, b: P3, t: number): P3 => ({
  x: lerp(a.x, b.x, t),
  y: lerp(a.y, b.y, t),
  z: lerp(a.z, b.z, t),
});

export type CamInput = {
  /** kemajuan transisi 0 (dekat) .. 1 (jauh), belum di-easing */
  t: number;
  aspect: number;
  widthPx: number;
  /** scrollTop halaman konten (px) */
  scroll: number;
  /** waktu (detik) untuk drift pelan */
  time: number;
};

/** Posisi dan titik pandang kamera untuk satu frame. */
export function cameraAt({ t, aspect, widthPx, scroll, time }: CamInput) {
  const p = poses(aspect, widthPx);
  const e = easeInOutCubic(Math.min(1, Math.max(0, t)));
  const pos = lerp3(p.nearPos, p.farPos, e);
  const look = lerp3(p.nearLook, p.farLook, e);

  // melengkung naik di tengah perjalanan
  pos.y += Math.sin(e * Math.PI) * ARC;

  // scroll halaman membuat kamera mundur sedikit lagi (hanya saat jauh)
  const s = Math.min(scroll, 2000) * 0.003 * e;
  pos.z += s;
  pos.y += s * 0.4;

  // drift pelan: kuat saat jauh, napas halus saat dekat
  pos.x += Math.sin(time * 0.15) * (0.12 + 0.48 * e);
  pos.y += Math.sin(time * 0.17) * 0.05;

  return { pos, look, eased: e };
}

/** Maju satu frame menuju target (0 = dekat, 1 = jauh). */
export function advance(t: number, target: 0 | 1, dt: number, duration: number) {
  if (t === target) return t;
  const step = dt / duration;
  return target > t ? Math.min(1, t + step) : Math.max(0, t - step);
}
