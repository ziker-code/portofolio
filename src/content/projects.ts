/**
 * Daftar proyek. Urutan di sini = urutan tampil (yang `featured` naik ke atas).
 * Cerita lengkap tiap proyek ada di projects/<slug>.md.
 *
 * Media: taruh foto/video di public/media/projects/ lalu isi `cover`, misalnya
 *   cover: { type: "image", src: "/media/projects/yugenx.webp", alt: "..." }
 * Selama belum ada foto, kartu memakai ilustrasi garis (`type: "illustration"`).
 */

export type Media =
  /** `thumb`: versi kecil (800×500) untuk kartu di halaman projects */
  | { type: "image"; src: string; thumb?: string; alt: string }
  /** video tanpa suara; `poster` tampil sebelum video dimuat */
  | { type: "video"; src: string; poster: string; alt: string }
  | { type: "illustration"; icon: IconName; alt: string };

export type Project = {
  slug: string;
  title: string;
  /** 1–2 kalimat untuk kartu */
  summary: string;
  category: "robotics" | "app" | "web";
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
  marker:
    '<rect x="38" y="10" width="44" height="44"/><rect class="a" x="46" y="18" width="10" height="10"/><rect x="64" y="18" width="10" height="10"/><rect x="46" y="36" width="10" height="10"/><rect class="a" x="64" y="36" width="10" height="10"/><path d="M60 62v14M53 69h14"/>',
  web: '<rect x="18" y="12" width="84" height="58" rx="4"/><path d="M18 24h84"/><circle cx="26" cy="18" r="1.5"/><circle cx="32" cy="18" r="1.5"/><path d="M28 36h34M28 44h26M28 52h30"/><rect class="a" x="70" y="34" width="22" height="26" rx="2"/>',
  coast:
    '<path d="M12 58q12-10 24 0t24 0 24 0 24 0"/><path d="M12 70q12-10 24 0t24 0 24 0 24 0"/><path class="a" d="M60 8c-9 0-15 7-15 15 0 11 15 22 15 22s15-11 15-22c0-8-6-15-15-15z"/><circle class="a" cx="60" cy="23" r="5"/>',
  fish: '<path d="M18 36q20-22 50-10 10 4 18 10-8 6-18 10-30 12-50-10z"/><path d="M86 36l16-12v24z"/><circle cx="32" cy="32" r="2"/><path class="a" d="M30 66h14l6-8 6 16 6-8h28"/>',
  chart:
    '<path d="M16 72h88"/><rect x="24" y="50" width="12" height="22"/><rect x="44" y="40" width="12" height="32"/><rect x="64" y="30" width="12" height="42"/><path class="a" d="M22 34l22-12 20 8 26-18M82 12h8v8"/>',
  sheet:
    '<rect x="26" y="8" width="44" height="60" rx="3"/><path d="M26 24h44M26 38h44M26 52h44M44 8v60"/><path class="a" d="M80 30l14 10-14 10M94 40H74"/>',
  leaf: '<path d="M28 70C28 36 54 16 94 12c-2 40-24 60-58 60"/><path class="a" d="M28 70C46 52 62 40 80 28"/>',
} as const;
export type IconName = keyof typeof ICONS;

export const PROJECTS: Project[] = [
  {
    slug: "yugenx",
    title: "yugenx",
    summary:
      "Autonomous VTOL drone for emergency-aid drops, built for KRTI 2026. I worked on the navigation system, the vision pipeline, and the wiring.",
    category: "robotics",
    tags: ["ROS2", "MAVROS2", "Pixhawk", "Raspberry Pi 5", "Hailo-8"],
    role: "Electrical & software division",
    year: "2026",
    cover: {
      type: "image",
      src: "/media/projects/yugenx.webp",
      thumb: "/media/projects/yugenx-card.webp",
      alt: "The YugenX VTOL drone, with orange arms and a white body, on a tiled floor",
    },
    featured: true,
  },
  {
    slug: "aruco-vision",
    title: "aruco vision",
    summary:
      "ArUco marker detection for the IPB Robotic Club drone, used to estimate the drone's position and land it precisely on a marker.",
    category: "robotics",
    tags: ["Python", "ArUco", "pose estimation"],
    role: "Software",
    year: "2026",
    cover: {
      type: "video",
      src: "/media/projects/aruco-vision.mp4",
      poster: "/media/projects/aruco-vision-poster.webp",
      alt: "ArUco Vision stream detecting markers and showing their IDs and XYZ positions",
    },
    featured: true,
  },
  {
    slug: "tsa-ipb-website",
    title: "tsa ipb website",
    summary:
      "Profile website for the Tanoto Scholars Association at IPB. The team can post news and photos from an admin panel without touching code.",
    category: "web",
    tags: ["Next.js", "Supabase", "Vercel"],
    role: "Developer",
    year: "2026",
    cover: {
      type: "image",
      src: "/media/projects/tsa-ipb-website.webp",
      thumb: "/media/projects/tsa-ipb-website-card.webp",
      alt: "Home page of the TSA IPB website with a group photo of the members",
    },
    links: [
      { label: "live site", href: "https://tsaipb.vercel.app" },
      { label: "github", href: "https://github.com/ziker-code/tsaipb" },
    ],
  },
  {
    slug: "seakeeper",
    title: "seakeeper",
    summary:
      "Mobile app where locals, volunteers, and NGOs report threats to the coast with geotagged photos and raise money to restore it. Your sea-creature pet grows as you help.",
    category: "app",
    tags: ["React Native", "Expo"],
    role: "Developer (team project)",
    year: "2026",
    cover: { type: "illustration", icon: "coast", alt: "Line drawing of waves and a map pin" },
    links: [{ label: "github", href: "https://github.com/marimoria/seakeeper-app" }],
  },
  {
    slug: "fisherchain-id",
    title: "fisherchain.id",
    summary:
      "Web app for fishing cooperatives: live stock and fish prices, cold-storage temperature alerts from IoT sensors, and direct orders from restaurants.",
    category: "app",
    tags: ["Expo", "React Native Web", "Supabase", "PWA"],
    role: "Developer",
    year: "2026",
    cover: {
      type: "image",
      src: "/media/projects/fisherchain-id.webp",
      thumb: "/media/projects/fisherchain-id-card.webp",
      alt: "Fisherchain.id welcome screen on a phone",
    },
    links: [
      { label: "live app", href: "https://fisherchain-app.vercel.app" },
      { label: "github", href: "https://github.com/ziker-code/fisherchain-app" },
    ],
  },
  {
    slug: "artanaya",
    title: "artanaya",
    summary:
      "Prototype of a sharia crowdfunding platform that connects coastal fishers and fish farmers with small investors, with credit scoring and fraud checks built in.",
    category: "web",
    tags: ["React", "TypeScript", "Supabase", "PWA"],
    role: "Frontend developer",
    year: "2026",
    cover: {
      type: "image",
      src: "/media/projects/artanaya.webp",
      thumb: "/media/projects/artanaya-card.webp",
      alt: "Artanaya sign-in screen",
    },
    links: [
      { label: "live app", href: "https://artanaya.vercel.app" },
      { label: "github", href: "https://github.com/ziker-code/artanaya" },
    ],
  },
  {
    slug: "autoconvert",
    title: "autoconvert",
    summary:
      "Chrome extension that fills in the IPB Student Portal activity log from an Excel file, photos included, so you don't have to type every entry by hand.",
    category: "app",
    tags: ["Chrome extension", "JavaScript", "SheetJS"],
    role: "Solo project",
    year: "2026",
    cover: {
      type: "image",
      src: "/media/projects/autoconvert.webp",
      thumb: "/media/projects/autoconvert-card.webp",
      alt: "AutoConvert Logbook website with download links",
    },
    links: [
      { label: "website", href: "https://autoconvert-ipb.vercel.app" },
      { label: "github", href: "https://github.com/ziker-code/autoconvert" },
    ],
  },
  {
    slug: "releaf",
    title: "releaf",
    summary: "My first website: an online shop for eco-friendly notebooks made from real leaves.",
    category: "web",
    tags: ["React", "Vite", "Tailwind CSS"],
    role: "Solo project",
    year: "2025",
    cover: {
      type: "image",
      src: "/media/projects/releaf.webp",
      thumb: "/media/projects/releaf-card.webp",
      alt: "Releaf home page with a notebook made from a leaf",
    },
    links: [{ label: "github", href: "https://github.com/ziker-code/releaf-website" }],
  },
];

/** Proyek dalam urutan tampil: yang ditonjolkan dulu, sisanya sesuai urutan file. */
export const orderedProjects = () => [
  ...PROJECTS.filter((p) => p.featured),
  ...PROJECTS.filter((p) => !p.featured),
];

export const projectBySlug = (slug: string | undefined) => PROJECTS.find((p) => p.slug === slug);
