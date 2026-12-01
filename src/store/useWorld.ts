import { create } from "zustand";
import type { SectionId } from "~/content/site";

type WorldState = {
  /** teks status lengan untuk role="status" */
  status: string;
  /** halaman yang terakhir dipilih (menentukan warna LED) */
  active: SectionId | null;
  /**
   * Permintaan tekan dari UI; `n` naik setiap permintaan agar tekan berulang tetap
   * terbaca. `fire: false` = hanya animasi (halaman sudah dibuka lewat tab).
   */
  pressRequest: { id: SectionId; n: number; fire: boolean } | null;
  /** dipanggil saat lengan benar-benar menekan tombol; diisi oleh layout (navigasi) */
  onPressed: ((id: SectionId) => void) | null;
  /** true bila canvas 3D sudah siap */
  sceneReady: boolean;
  /** true bila halaman konten terbuka (URL selain "/") */
  pageOpen: boolean;
  /** pesan kecil bila 3D tidak jalan penuh (tanpa WebGL / model gagal dimuat) */
  notice: string | null;
  /** progres pemuatan scene 0..100 (100 = tampil) */
  loadProgress: number;
  /** naik setiap kali lengan diminta melambai (mis. pesan kontak terkirim) */
  waveRequest: number;

  setStatus: (s: string) => void;
  setActive: (id: SectionId | null) => void;
  pressKey: (id: SectionId, fire?: boolean) => void;
  setSceneReady: (v: boolean) => void;
  setPageOpen: (v: boolean) => void;
  setNotice: (v: string | null) => void;
  setLoadProgress: (v: number) => void;
  requestWave: () => void;
  setOnPressed: (fn: ((id: SectionId) => void) | null) => void;
};

export const useWorld = create<WorldState>((set) => ({
  status: "following your cursor",
  active: null,
  pressRequest: null,
  onPressed: null,
  sceneReady: false,
  pageOpen: false,
  notice: null,
  loadProgress: 0,
  waveRequest: 0,

  setStatus: (status) => set({ status }),
  setActive: (active) => set({ active }),
  pressKey: (id, fire = true) =>
    set((s) => ({ pressRequest: { id, fire, n: (s.pressRequest?.n ?? 0) + 1 } })),
  setSceneReady: (sceneReady) => set({ sceneReady }),
  setPageOpen: (pageOpen) => set({ pageOpen }),
  setNotice: (notice) => set({ notice }),
  setLoadProgress: (loadProgress) => set({ loadProgress }),
  requestWave: () => set((s) => ({ waveRequest: s.waveRequest + 1 })),
  setOnPressed: (onPressed) => set({ onPressed }),
}));
