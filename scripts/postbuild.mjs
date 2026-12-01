// Setelah build:
// 1. SPA fallback → 404.html (Cloudflare menyajikannya untuk URL yang tidak di-prerender;
//    React Router lalu merender halaman "tidak ditemukan").
// 2. robots.txt, dan sitemap.xml dari semua halaman yang di-prerender (butuh site.url).
import {
  copyFileSync,
  existsSync,
  readFileSync,
  readdirSync,
  statSync,
  writeFileSync,
} from "node:fs";
import { join, relative, sep } from "node:path";

const dir = "build/client";
const fallback = `${dir}/__spa-fallback.html`;
if (!existsSync(fallback)) {
  console.error(`postbuild: ${fallback} tidak ditemukan`);
  process.exit(1);
}
copyFileSync(fallback, `${dir}/404.html`);
console.log("postbuild: 404.html dibuat dari SPA fallback");

// site.url dibaca langsung dari file konten (satu sumber kebenaran)
const siteSrc = readFileSync("src/content/site.ts", "utf8");
const siteUrl = (siteSrc.match(/^\s*url:\s*"([^"]*)"/m)?.[1] ?? "").replace(/\/$/, "");

// halaman = setiap index.html hasil prerender
function pages(d) {
  const out = [];
  for (const name of readdirSync(d)) {
    const p = join(d, name);
    if (statSync(p).isDirectory()) {
      if (name !== "assets") out.push(...pages(p));
    } else if (name === "index.html") {
      const route = "/" + relative(dir, d).split(sep).join("/");
      out.push(route === "/" ? "/" : route);
    }
  }
  return out;
}
const routes = pages(dir).sort();

const robots = ["User-agent: *", "Allow: /"];
if (siteUrl) {
  const today = new Date().toISOString().slice(0, 10);
  const urls = routes
    .map(
      (r) => `  <url><loc>${siteUrl}${r === "/" ? "/" : r}</loc><lastmod>${today}</lastmod></url>`,
    )
    .join("\n");
  writeFileSync(
    `${dir}/sitemap.xml`,
    `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`,
  );
  robots.push("", `Sitemap: ${siteUrl}/sitemap.xml`);
  console.log(`postbuild: sitemap.xml (${routes.length} halaman)`);
} else {
  console.warn("postbuild: site.url belum diisi di src/content/site.ts, sitemap.xml dilewati");
}
writeFileSync(`${dir}/robots.txt`, robots.join("\n") + "\n");
console.log("postbuild: robots.txt");
