import { Link } from "react-router";
import { orderedProjects, projectBySlug } from "~/content/projects";
import { projectBodyHtml } from "~/content/projectBodies";
import { pageMeta, titleFor } from "~/ui/meta";
import { Media, PageTitle, rise } from "~/ui/parts";
import NotFound from "./not-found";
import type { Route } from "./+types/project";

export function meta({ params, location }: Route.MetaArgs) {
  const p = projectBySlug(params.slug);
  if (!p)
    return [
      ...pageMeta({ title: titleFor("tidak ditemukan") }),
      { name: "robots", content: "noindex" },
    ];
  return pageMeta({ title: titleFor(p.title), description: p.summary, path: location.pathname });
}

export default function ProjectDetail({ params }: Route.ComponentProps) {
  const p = projectBySlug(params.slug);
  if (!p) return <NotFound />;

  const list = orderedProjects();
  const next = list[(list.indexOf(p) + 1) % list.length]!;
  const body = projectBodyHtml(p.slug);

  return (
    <>
      <p className="crumb r" style={rise(0)}>
        <Link to="/proyek">← semua proyek</Link>
      </p>
      <PageTitle lead={p.summary}>{p.title}</PageTitle>

      <div className="r" style={rise(2)}>
        <Media media={p.cover} priority />
      </div>

      <dl className="facts r" style={rise(3)}>
        <dt>peranku</dt>
        <dd>{p.role}</dd>
        {p.year && (
          <>
            <dt>tahun</dt>
            <dd>{p.year}</dd>
          </>
        )}
        <dt>stack</dt>
        <dd className="tags">
          {p.tags.map((t) => (
            <span key={t}>{t}</span>
          ))}
        </dd>
      </dl>

      {body && (
        <div
          className="prose r"
          style={rise(4)}
          // Markdown dari src/content/projects/*.md milik sendiri, dirender saat build
          dangerouslySetInnerHTML={{ __html: body }}
        />
      )}

      {p.gallery && p.gallery.length > 0 && (
        <>
          <h2 className="r" style={rise(5)}>
            galeri
          </h2>
          <div className="gallery r" style={rise(6)}>
            {p.gallery.map((g) => (
              <img key={g.src} src={g.src} alt={g.alt} loading="lazy" decoding="async" />
            ))}
          </div>
        </>
      )}

      {p.links && p.links.length > 0 && (
        <div className="lnk r" style={rise(7)}>
          {p.links.map((l) => (
            <a key={l.href} href={l.href} target="_blank" rel="noreferrer">
              {l.label} ↗
            </a>
          ))}
        </div>
      )}

      <nav className="pager r" style={rise(8)} aria-label="Navigasi proyek">
        <Link to="/proyek">← semua proyek</Link>
        <Link to={`/proyek/${next.slug}`}>berikutnya: {next.title} →</Link>
      </nav>
    </>
  );
}
