import { create } from "zustand";
import type { SectionId } from "~/content/site";

type WorldState = {
  /** teks status lengan untuk role="status" */
  status: string;
  /** halaman yang terakhir dipilih (menentukan warna LED) */
  active: SectionId | null;
  /** permintaan tekan dari UI; `n` naik setiap permintaan agar tekan berulang tetap terbaca */
  pressRequest: { id: SectionId; n: number } | null;
  /** true bila canvas 3D sudah siap */
  sceneReady: boolean;
  /** true bila halaman konten terbuka (kamera jauh). Dipakai mulai Tahap 2–3. */
  pageOpen: boolean;

  setStatus: (s: string) => void;
  setActive: (id: SectionId | null) => void;
  pressKey: (id: SectionId) => void;
  setSceneReady: (v: boolean) => void;
};

export const useWorld = create<WorldState>((set) => ({
  status: "mengikuti kursor",
  active: null,
  pressRequest: null,
  sceneReady: false,
  pageOpen: false,

  setStatus: (status) => set({ status }),
  setActive: (active) => set({ active }),
  pressKey: (id) => set((s) => ({ pressRequest: { id, n: (s.pressRequest?.n ?? 0) + 1 } })),
  setSceneReady: (sceneReady) => set({ sceneReady }),
}));
