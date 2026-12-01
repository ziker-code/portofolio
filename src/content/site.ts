export type SectionId = "home" | "proyek" | "tentang" | "kontak";

export type Section = {
  id: SectionId;
  label: string;
  /** warna LED base saat halaman ini aktif */
  led: string;
};

export const SECTIONS: readonly Section[] = [
  { id: "home", label: "home", led: "#ffb020" },
  { id: "proyek", label: "proyek", led: "#30d0ff" },
  { id: "tentang", label: "tentang", led: "#50e070" },
  { id: "kontak", label: "kontak", led: "#ff6a8a" },
];

export const site = {
  name: "ziker",
  tagline: "portofolio",
  hint: "gerakkan kursor · klik tombol di meja · diam 3 detik untuk lihat tingkahnya",
  hintTouch: "ketuk meja · ketuk tombol · diam sebentar untuk lihat tingkahnya",
};
