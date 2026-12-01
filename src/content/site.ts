/**
 * Konten umum situs. Ubah teks di sini tanpa menyentuh kode 3D atau komponen.
 */

export type SectionId = "home" | "projects" | "about" | "contact";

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
  { id: "projects", label: "projects", path: "/projects", led: "#30d0ff" },
  { id: "about", label: "about", path: "/about", led: "#50e070" },
  { id: "contact", label: "contact", path: "/contact", led: "#ff6a8a" },
];

/** Bagian aktif untuk sebuah URL (mis. /projects/yugenx → projects). */
export function sectionForPath(pathname: string): Section | null {
  const first = pathname.split("/").filter(Boolean)[0];
  return SECTIONS.find((s) => s.id === first) ?? null;
}

export type Link = { label: string; href: string };

export const site = {
  name: "ziker",
  tagline: "portfolio",
  description: "Ziker's portfolio: drones, robots, and apps, on a workbench floating in space.",
  hint: "move your cursor · click a key on the desk · stay still for 3 seconds and watch",
  hintTouch: "tap the desk · tap a key · wait a moment and watch",

  /** email publik di halaman kontak */
  email: "zikrabaer@gmail.com",
  socials: [
    { label: "github", href: "https://github.com/ziker-code" },
    { label: "linkedin", href: "https://www.linkedin.com/in/mazzikra/" },
    { label: "instagram", href: "https://www.instagram.com/zikrabc/" },
  ] as Link[],

  /**
   * Alamat situs yang tayang, tanpa garis miring di akhir (ganti bila memakai domain
   * sendiri). Dipakai untuk preview tautan (gambar OG), canonical, dan sitemap.xml.
   */
  url: "https://portofolio.zikrabaer.workers.dev",

  /**
   * Access key Web3Forms (https://web3forms.com, gratis). Key ini memang dirancang
   * untuk ditaruh di kode situs; pesan dikirim ke email yang didaftarkan di sana.
   * Bila kosong, form menampilkan email di atas sebagai cadangan.
   */
  formAccessKey: "c37958be-cbda-4500-be57-7f312c265bd7",

  /** Opsional: token Cloudflare Web Analytics (tanpa cookie). Kosong = tidak aktif. */
  analyticsToken: "",
};

/** Alamat absolut untuk sebuah path, atau null bila site.url belum diisi. */
export const absoluteUrl = (path: string) =>
  site.url ? `${site.url.replace(/\/+$/, "")}${path}` : null;

/** Isi halaman /home. */
export const home = {
  title: "hi, I'm ziker",
  lead: "Computer Science student at IPB University. I build drones, robots, and the apps around them.",
  intro: [
    "Most of my time goes into drones: autonomous navigation, wiring, and the vision code that helps a VTOL drone find where it's supposed to land. I'm on the drone team at IPB Robotic Club, doing software, electrical, and some of the flying.",
    "When I'm not in the lab, I build web and mobile apps, usually for competitions or for people who need one. The desk behind this text is my workspace, and the robot arm is the one pressing the buttons for you.",
  ],
  nowTitle: "right now",
  now: [
    "working on autonomous navigation for the IPB Robotic Club VTOL drone",
    "improving ArUco marker detection for precision landing",
    "studying Computer Science at IPB University",
  ],
  quickLinks: [
    { label: "see my projects →", href: "/projects" },
    { label: "get in touch →", href: "/contact" },
  ] as Link[],
};

/** Isi halaman /contact. */
export const contact = {
  title: "contact",
  lead: "Got a project, a competition, or a wild idea? Drop me a message.",
};
