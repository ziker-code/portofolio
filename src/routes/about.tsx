import type { MetaArgs } from "react-router";
import { about } from "~/content/about";
import { site } from "~/content/site";
import { pageMeta, titleFor } from "~/ui/meta";
import { PageTitle, rise } from "~/ui/parts";

export const meta = ({ location }: MetaArgs) => [
  ...pageMeta({ title: titleFor("tentang"), description: about.lead, path: location.pathname }),
  // data terstruktur Person untuk mesin pencari
  {
    "script:ld+json": {
      "@context": "https://schema.org",
      "@type": "Person",
      name: "Ziker",
      ...(site.url ? { url: site.url } : {}),
      jobTitle: about.spec.find(([k]) => k === "peran")?.[1],
      affiliation: { "@type": "CollegeOrUniversity", name: "IPB University" },
      address: { "@type": "PostalAddress", addressLocality: "Bogor", addressCountry: "ID" },
      knowsAbout: about.tools,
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
      <div className="split r" style={rise(3)}>
        <div>
          <h2>spesifikasi</h2>
          <dl>
            {about.spec.map(([k, v]) => (
              <div key={k} className="dl-row">
                <dt>{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>
        </div>
        <div>
          <h2>alat yang kupakai</h2>
          <div className="skills">
            {about.tools.map((s) => (
              <span key={s}>{s}</span>
            ))}
          </div>
        </div>
      </div>
      <h2 className="r" style={rise(4)}>
        riwayat
      </h2>
      <ul className="tl r" style={rise(5)}>
        {about.history.map((h) => (
          <li key={h.title}>
            {h.title}
            {h.meta && <span className="meta"> · {h.meta}</span>}
          </li>
        ))}
      </ul>
      {about.cv && (
        <p className="lnk r" style={rise(6)}>
          <a href={about.cv} target="_blank" rel="noreferrer">
            unduh CV (PDF) ↗
          </a>
        </p>
      )}
    </>
  );
}
