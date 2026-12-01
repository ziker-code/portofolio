import type { MetaArgs } from "react-router";
import { about } from "~/content/about";
import { site } from "~/content/site";
import { pageMeta, titleFor } from "~/ui/meta";
import { PageTitle, rise } from "~/ui/parts";

export const meta = ({ location }: MetaArgs) => [
  ...pageMeta({ title: titleFor("about"), description: about.lead, path: location.pathname }),
  // data terstruktur Person untuk mesin pencari
  {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "M. Azzikra Al Buchori",
      alternateName: "Ziker",
      ...(site.url ? { url: site.url } : {}),
      affiliation: { "@type": "CollegeOrUniversity", name: "IPB University" },
      address: {
        "@type": "PostalAddress",
        addressLocality: "Bogor",
        addressRegion: "West Java",
        addressCountry: "ID",
      },
      knowsAbout: about.skills[0]?.items,
      sameAs: site.socials.map((s) => s.href),
    },
  },
];

export default function About() {
  return (
    <>
      <PageTitle lead={about.lead}>{about.title}</PageTitle>
      {about.profile.map((p, i) => (
        <p key={i} className="r" style={rise(2 + i)}>
          {p}
        </p>
      ))}

      <h2 className="r" style={rise(4)}>
        details
      </h2>
      <dl className="details r" style={rise(5)}>
        {about.details.map(([k, v]) => (
          <div key={k} className="dl-row">
            <dt>{k}</dt>
            <dd>{v}</dd>
          </div>
        ))}
      </dl>

      <h2 className="r" style={rise(6)}>
        skills
      </h2>
      <div className="skill-groups r" style={rise(7)}>
        {about.skills.map((g) => (
          <div key={g.group}>
            <h3 className="meta">{g.group}</h3>
            <div className="skills">
              {g.items.map((s) => (
                <span key={s}>{s}</span>
              ))}
            </div>
          </div>
        ))}
      </div>

      <h2 className="r" style={rise(8)}>
        highlights
      </h2>
      <ul className="tl r" style={rise(9)}>
        {about.history.map((h) => (
          <li key={h.title}>
            <span>
              {h.title}
              {h.meta && <span className="meta"> · {h.meta}</span>}
            </span>
          </li>
        ))}
      </ul>

      {about.cv && (
        <p className="lnk r" style={rise(10)}>
          <a href={about.cv} target="_blank" rel="noreferrer">
            download my CV (PDF) ↗
          </a>
        </p>
      )}
    </>
  );
}
