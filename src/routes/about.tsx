import { about } from "~/content/about";
import { pageMeta, titleFor } from "~/ui/meta";
import { PageTitle, rise } from "~/ui/parts";

export const meta = () => pageMeta({ title: titleFor("tentang"), description: about.lead });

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
