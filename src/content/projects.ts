/**
 * Daftar proyek. Urutan di sini = urutan tampil (yang `featured` naik ke atas).
 * Cerita lengkap tiap proyek (masalah → solusi → hasil) ada di projects/<slug>.md.
 *
 * Media: taruh foto/video di public/media/projects/ lalu isi `cover`, misalnya
 *   cover: { type: "image", src: "/media/projects/speakable.webp", alt: "..." }
 * Selama belum ada foto, kartu memakai ilustrasi garis (`type: "illustration"`).
 */

export type Media =
  | { type: "image" | "video"; src: string; alt: string }
  | { type: "illustration"; icon: IconName; alt: string };

export type Project = {
  slug: string;
  title: string;
  /** 2–3 kalimat untuk kartu */
  summary: string;
  category: "robotika" | "aplikasi" | "iot" | "lainnya";
  tags: string[];
  /** peranku */
  role: string;
  year?: string;
  cover: Media;
  gallery?: { src: string; alt: string }[];
  links?: { label: string; href: string }[];
  featured?: boolean;
};

/** Ilustrasi garis sementara (SVG, viewBox 0 0 120 82). Kelas "a" = warna aksen. */
export const ICONS = {
  drone:
    '<circle cx="30" cy="20" r="13"/><circle cx="90" cy="20" r="13"/><circle cx="30" cy="62" r="13"/><circle cx="90" cy="62" r="13"/><path d="M30 20L90 62M90 20L30 62"/><rect x="48" y="31" width="24" height="20" rx="4"/><circle class="a" cx="60" cy="41" r="3"/>',
  lips: '<path d="M24 42Q42 20 60 32Q78 20 96 42Q78 64 60 56Q42 64 24 42Z"/><path d="M24 42Q60 48 96 42"/><path class="a" d="M8 34v16M14 28v28M106 28v28M112 34v16"/>',
  silo: '<path d="M28 74V36L60 14L92 36V74Z"/><path d="M46 74V50h28v24"/><path d="M60 14v-6"/><circle class="a" cx="54" cy="62" r="2"/><circle class="a" cx="62" cy="58" r="2"/><circle class="a" cx="66" cy="66" r="2"/>',
  air: '<rect x="40" y="34" width="40" height="40" rx="5"/><circle cx="60" cy="54" r="8"/><path class="a" d="M48 26q12-10 24 0M40 16q20-16 40 0"/><path d="M84 46h14M84 56h20M84 66h10"/>',
  ar: '<path d="M60 18l26 14v28L60 74 34 60V32Z"/><path d="M34 32l26 14 26-14M60 46v28"/><path class="a" d="M14 8h10M14 8v10M106 8H96M106 8v10M14 78h10M14 78V68M106 78H96M106 78V68"/>',
  doc: '<rect x="26" y="8" width="44" height="60" rx="3"/><path d="M34 22h28M34 32h28M34 42h18"/><path class="a" d="M66 50h40v26H66zM66 50l20 14 20-14"/>',
} as const;
export type IconName = keyof typeof ICONS;

export const PROJECTS: Project[] = [
  {
    slug: "drone-navigasi-indoor",
    title: "drone navigasi indoor",
    summary:
      "Sistem drone otonom untuk bernavigasi di dalam ruangan, dikerjakan bersama tim multidisiplin.",
    category: "robotika",
    tags: ["robotika", "otonom", "drone"],
    role: "Koordinator tim",
    cover: { type: "illustration", icon: "drone", alt: "Ilustrasi garis drone quadcopter" },
    featured: true,
  },
  {
    slug: "speakable",
    title: "speakable",
    summary:
      "Aplikasi yang membaca gerak bibir dan suara lalu mengubahnya jadi teks, lengkap dengan saran kalimat AI dan text-to-speech.",
    category: "aplikasi",
    tags: ["aplikasi", "ai"],
    role: "TODO: peranmu di proyek ini",
    cover: { type: "illustration", icon: "lips", alt: "Ilustrasi garis bibir dan gelombang suara" },
  },
  {
    slug: "talungan-id",
    title: "talungan.id",
    summary: "Platform digital yang menghubungkan lumbung padi desa dengan pembeli.",
    category: "aplikasi",
    tags: ["aplikasi", "agritech"],
    role: "TODO: peranmu di proyek ini",
    cover: { type: "illustration", icon: "silo", alt: "Ilustrasi garis lumbung padi" },
  },
  {
    slug: "sensor-udara-bogor",
    title: "sensor udara bogor",
    summary: "Perangkat IoT pintar untuk memantau kualitas udara di Kota Bogor.",
    category: "iot",
    tags: ["iot", "sensor"],
    role: "TODO: peranmu di proyek ini",
    cover: { type: "illustration", icon: "air", alt: "Ilustrasi garis perangkat sensor udara" },
  },
  {
    slug: "ar-rakit-drone",
    title: "ar rakit drone",
    summary: "Platform AR untuk belajar merakit drone: buka, geser, dan gabungkan komponennya.",
    category: "aplikasi",
    tags: ["ar", "3d"],
    role: "TODO: peranmu di proyek ini",
    cover: { type: "illustration", icon: "ar", alt: "Ilustrasi garis kubus dengan bingkai AR" },
  },
  {
    slug: "ti-auto-report",
    title: "ti auto-report",
    summary:
      "Alat yang membuat raport bulanan PDF dan mengirim email otomatis untuk divisi Talent Improvement TSA IPB.",
    category: "lainnya",
    tags: ["otomasi", "pdf"],
    role: "TODO: peranmu di proyek ini",
    cover: { type: "illustration", icon: "doc", alt: "Ilustrasi garis dokumen dan amplop" },
  },
];

/** Proyek dalam urutan tampil: yang ditonjolkan dulu, sisanya sesuai urutan file. */
export const orderedProjects = () => [
  ...PROJECTS.filter((p) => p.featured),
  ...PROJECTS.filter((p) => !p.featured),
];

export const projectBySlug = (slug: string | undefined) => PROJECTS.find((p) => p.slug === slug);
