import type { MetaArgs } from "react-router";
import { Link } from "react-router";
import { home } from "~/content/site";
import { pageMeta, titleFor } from "~/ui/meta";
import { PageTitle, rise } from "~/ui/parts";

export const meta = ({ location }: MetaArgs) =>
  pageMeta({ title: titleFor("home"), description: home.lead, path: location.pathname });

export default function Home() {
  return (
    <>
      <PageTitle lead={home.lead}>{home.title}</PageTitle>
      {home.intro.map((p, i) => (
        <p key={i} className="r" style={rise(2 + i)}>
          {p}
        </p>
      ))}
      <h2 className="r" style={rise(4)}>
        {home.nowTitle}
      </h2>
      <ul className="tl r" style={rise(5)}>
        {home.now.map((n) => (
          <li key={n}>{n}</li>
        ))}
      </ul>
      <div className="lnk r" style={rise(6)}>
        {home.quickLinks.map((l) => (
          <Link key={l.href} to={l.href}>
            {l.label}
          </Link>
        ))}
      </div>
    </>
  );
}
