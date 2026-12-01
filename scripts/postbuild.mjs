// Setelah build: jadikan SPA fallback sebagai 404.html.
// Cloudflare menyajikannya (status 404) untuk URL yang tidak di-prerender; React Router
// lalu merender halaman "tidak ditemukan" di browser.
import { copyFileSync, existsSync } from "node:fs";

const dir = "build/client";
const src = `${dir}/__spa-fallback.html`;
if (!existsSync(src)) {
  console.error(`postbuild: ${src} tidak ditemukan`);
  process.exit(1);
}
copyFileSync(src, `${dir}/404.html`);
console.log("postbuild: 404.html dibuat dari SPA fallback");
