import type { MetaDescriptor } from "react-router";
import { absoluteUrl, site } from "~/content/site";

/** Gambar preview tautan (1200×630): render meja dari scene asli. */
export const OG_IMAGE = "/media/og.jpg";

/**
 * Meta per halaman: <title>, description, Open Graph (WhatsApp, LinkedIn, dll.),
 * kartu Twitter, dan canonical. Alamat absolut butuh site.url (src/content/site.ts).
 */
export function pageMeta({
  title,
  description,
  path,
}: {
  title: string;
  description?: string;
  path?: string;
}): MetaDescriptor[] {
  // gaya santai: judul dan deskripsi huruf kecil, termasuk di preview link
  title = title.toLowerCase();
  const desc = (description ?? site.description).toLowerCase();
  // satu bentuk URL tanpa garis miring di akhir (sama dengan sitemap.xml)
  const clean = path ? path.replace(/\/+$/, "") || "/" : null;
  const url = clean ? absoluteUrl(clean) : null;
  const image = absoluteUrl(OG_IMAGE);
  const tags: MetaDescriptor[] = [
    { title },
    { name: "description", content: desc },
    { property: "og:site_name", content: site.name },
    { property: "og:locale", content: "en_US" },
    { property: "og:type", content: "website" },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { name: "twitter:card", content: "summary_large_image" },
    { name: "twitter:title", content: title },
    { name: "twitter:description", content: desc },
  ];
  if (url) {
    tags.push({ property: "og:url", content: url });
    tags.push({ tagName: "link", rel: "canonical", href: url });
  }
  if (image) {
    tags.push(
      { property: "og:image", content: image },
      { property: "og:image:secure_url", content: image },
      { property: "og:image:type", content: "image/jpeg" },
      { property: "og:image:width", content: "1200" },
      { property: "og:image:height", content: "630" },
      { property: "og:image:alt", content: "ziker's 3d workbench with a robot arm" },
      { name: "twitter:image", content: image },
    );
  }
  return tags;
}

export const titleFor = (page: string) => `${page} · ${site.name}`;
