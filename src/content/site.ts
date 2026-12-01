/**
 * Konten umum situs. Ubah teks di sini tanpa menyentuh kode 3D atau komponen.
 */

export type SectionId = "home" | "proyek" | "tentang" | "kontak";

export type Section = {
  id: SectionId;
  label: string;
  /** URL halaman */
  path: string;
  /** warna LED base saat halaman ini aktif */
  led: string;
};

export const SECTIONS: readonly Section[] = [
  { id: "home", label: "home", path: "/home", led: "#ffb020" },
  { id: "proyek", label: "proyek", path: "/proyek", led: "#30d0ff" },
  { id: "tentang", label: "tentang", path: "/tentang", led: "#50e070" },
  { id: "kontak", label: "kontak", path: "/kontak", led: "#ff6a8a" },
];

/** Bagian aktif untuk sebuah URL (mis. /proyek/drone → proyek). */
export function sectionForPath(pathname: string): Section | null {
  const first = pathname.split("/").filter(Boolean)[0];
  return SECTIONS.find((s) => s.id === first) ?? null;
}

export type Link = { label: string; href: string };

export const site = {
  name: "ziker",
  tagline: "portofolio",
  description:
    "Portofolio Ziker: robot, drone, dan aplikasi, di atas meja kerja yang melayang di angkasa.",
  hint: "gerakkan kursor · klik tombol di meja · diam 3 detik untuk lihat tingkahnya",
  hintTouch: "ketuk meja · ketuk tombol · diam sebentar untuk lihat tingkahnya",

  /** TODO(ziker): ganti dengan email yang ingin ditampilkan publik */
  email: "email@contoh.com",
  socials: [{ label: "github", href: "https://github.com/ziker-code" }] as Link[],
};

/** Isi halaman /home. */
export const home = {
  title: "halo, aku ziker",
  lead: "mahasiswa IPB University yang suka membangun hal-hal yang bergerak dan berpikir.",
  intro: [
    "Kebanyakan waktuku habis di antara solder, sensor, dan editor kode: merakit drone, mengoprek robot, lalu membuat aplikasi yang menyambungkan semuanya ke orang yang memakainya.",
    "Meja yang kamu lihat di belakang tulisan ini adalah tempat kerjaku. Lengan robotnya asistenku: dia yang menekan tombol untukmu.",
  ],
  nowTitle: "sekarang sedang",
  now: [
    "memimpin tim drone untuk navigasi indoor otonom",
    "membangun aplikasi lewat layanan jasa pembuatan aplikasi",
    "bereksperimen dengan web 3D, salah satunya situs ini",
  ],
  quickLinks: [
    { label: "lihat proyek →", href: "/proyek" },
    { label: "hubungi aku →", href: "/kontak" },
  ] as Link[],
};

/** Isi halaman /kontak. */
export const contact = {
  title: "kontak",
  lead: "punya proyek, lomba, atau ide gila? kirim pesan.",
};
