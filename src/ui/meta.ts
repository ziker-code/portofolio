import { site } from "~/content/site";

/** Tag <title> dan description per halaman. Gambar OG ditambahkan di Tahap 6. */
export function pageMeta({ title, description }: { title: string; description?: string }) {
  const desc = description ?? site.description;
  return [
    { title },
    { name: "description", content: desc },
    { property: "og:title", content: title },
    { property: "og:description", content: desc },
    { property: "og:type", content: "website" },
  ];
}

export const titleFor = (page: string) => `${page} · ${site.name}`;
