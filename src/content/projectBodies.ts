import { marked } from "marked";

/**
 * Memuat cerita proyek dari projects/<slug>.md saat build. Dipisah dari projects.ts
 * karena `import.meta.glob` hanya tersedia di Vite (projects.ts juga dibaca oleh
 * konfigurasi prerender).
 */
const files = import.meta.glob("./projects/*.md", {
  query: "?raw",
  import: "default",
  eager: true,
}) as Record<string, string>;

/** HTML cerita proyek, atau null bila file .md belum ada. */
export function projectBodyHtml(slug: string): string | null {
  const md = files[`./projects/${slug}.md`];
  return md ? (marked.parse(md, { async: false }) as string) : null;
}
