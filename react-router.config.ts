import type { Config } from "@react-router/dev/config";
import { PROJECTS } from "./src/content/projects";
import { SECTIONS } from "./src/content/site";

export default {
  appDirectory: "src",
  // Situs statis: tanpa server. Setiap route di-prerender jadi HTML sendiri
  // (SEO + preview tautan); URL lain jatuh ke 404.html (SPA) lewat scripts/postbuild.mjs.
  ssr: false,
  prerender: () => [
    "/",
    ...SECTIONS.map((s) => s.path),
    ...PROJECTS.map((p) => `/projects/${p.slug}`),
  ],
} satisfies Config;
