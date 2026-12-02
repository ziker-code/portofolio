import type { MetaArgs } from "react-router";
import { Link } from "react-router";
import { orderedProjects } from "~/content/projects";
import { pageMeta, titleFor } from "~/ui/meta";
import { Media, PageTitle, rise } from "~/ui/parts";

const LEAD = "Things I've built, from drones to web apps.";

export const meta = ({ location }: MetaArgs) =>
  pageMeta({ title: titleFor("projects"), description: LEAD, path: location.pathname });

export default function Projects() {
  return (
    <>
      <PageTitle lead={LEAD}>projects</PageTitle>
      <div className="grid">
        {orderedProjects().map((p, i) => (
          <article key={p.slug} className="card r" style={rise(i + 2)}>
            <Link to={`/projects/${p.slug}`} className="card-link">
              <Media media={p.cover} priority={i < 2} variant="card" />
              <h2>{p.title}</h2>
            </Link>
            <p>{p.summary}</p>
            <div className="tags">
              {p.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
          </article>
        ))}
      </div>
    </>
  );
}
