import { type CSSProperties, type ReactNode, useEffect, useRef, useSyncExternalStore } from "react";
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

/**
 * Video tanpa suara yang hanya diputar saat terlihat di layar (hemat data & baterai).
 * Belum diunduh sampai pertama kali terlihat; poster tampil sebelumnya. Saat
 * prefers-reduced-motion aktif, video tidak berputar sendiri dan diberi kontrol.
 */
function LazyVideo({ src, poster, alt }: { src: string; poster: string; alt: string }) {
  const ref = useRef<HTMLVideoElement>(null);
  const reduced = useSyncExternalStore(
    noopSubscribe,
    () => matchMedia("(prefers-reduced-motion: reduce)").matches,
    () => false,
  );

  useEffect(() => {
    const v = ref.current;
    if (!v || reduced) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e?.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.4 },
    );
    io.observe(v);
    return () => io.disconnect();
  }, [reduced]);

  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      aria-label={alt}
      muted
      loop
      playsInline
      preload="none"
      controls={reduced}
    />
  );
}
const noopSubscribe = () => () => {};

/**
 * Media proyek: foto (versi kecil `thumb` untuk kartu), video loop tanpa suara, atau
 * ilustrasi garis sementara.
 */
export function Media({
  media,
  priority = false,
  variant = "full",
}: {
  media: MediaT;
  priority?: boolean;
  variant?: "card" | "full";
}) {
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
        <LazyVideo src={media.src} poster={media.poster} alt={media.alt} />
      </div>
    );
  }
  const src = variant === "card" && media.thumb ? media.thumb : media.src;
  return (
    <div className="media">
      <img
        src={src}
        alt={media.alt}
        width={variant === "card" ? 800 : 1440}
        height={variant === "card" ? 500 : 900}
        loading={priority ? "eager" : "lazy"}
        decoding="async"
      />
    </div>
  );
}
