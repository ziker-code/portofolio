import type { CSSProperties, ReactNode } from "react";
import { ICONS, type Media as MediaT } from "~/content/projects";

/** Ikon mata kecil di samping judul halaman. */
export function Eye() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden>
      <path d="M2 12s3.6-6 10-6 10 6 10 6-3.6 6-10 6S2 12 2 12z" />
      <circle cx="12" cy="12" r="2.6" />
    </svg>
  );
}

/** Gaya animasi naik berurutan: elemen ke-i muncul 80 ms setelah elemen sebelumnya. */
export const rise = (i: number) => ({ "--i": i }) as CSSProperties;

export function PageTitle({ children, lead }: { children: ReactNode; lead?: ReactNode }) {
  return (
    <>
      <h1 className="r" style={rise(0)}>
        {children}
        <Eye />
      </h1>
      {lead && (
        <p className="lead r" style={rise(1)}>
          {lead}
        </p>
      )}
    </>
  );
}

/** Media proyek: foto, video loop tanpa suara, atau ilustrasi garis sementara. */
export function Media({ media, priority = false }: { media: MediaT; priority?: boolean }) {
  if (media.type === "illustration") {
    return (
      <div className="media media-art">
        <svg
          viewBox="0 0 120 82"
          role="img"
          aria-label={media.alt}
          // ikon berasal dari file konten sendiri (src/content/projects.ts), bukan input pengunjung
          dangerouslySetInnerHTML={{ __html: ICONS[media.icon] }}
        />
      </div>
    );
  }
  if (media.type === "video") {
    return (
      <div className="media">
        <video
          src={media.src}
          aria-label={media.alt}
          muted
          loop
          playsInline
          autoPlay
          preload="none"
        />
      </div>
    );
  }
  return (
    <div className="media">
      <img src={media.src} alt={media.alt} loading={priority ? "eager" : "lazy"} decoding="async" />
    </div>
  );
}
