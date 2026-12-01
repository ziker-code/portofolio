import type { Config } from "@react-router/dev/config";

export default {
  appDirectory: "src",
  // Situs statis: tanpa server. Setiap route di-prerender jadi HTML sendiri
  // (SEO + preview tautan), sisanya jatuh ke SPA fallback.
  ssr: false,
  prerender: ["/"],
} satisfies Config;
