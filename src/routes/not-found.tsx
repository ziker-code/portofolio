import { Link } from "react-router";
import { pageMeta, titleFor } from "~/ui/meta";
import { PageTitle, rise } from "~/ui/parts";

export const meta = () => [
  ...pageMeta({ title: titleFor("not found") }),
  { name: "robots", content: "noindex" },
];

export default function NotFound() {
  return (
    <>
      <PageTitle lead="My robot arm searched the whole desk, but this page isn't here.">
        hmm, nothing here
      </PageTitle>
      <div className="lnk r" style={rise(2)}>
        <Link to="/">← back to the desk</Link>
        <Link to="/projects">see my projects →</Link>
      </div>
    </>
  );
}
