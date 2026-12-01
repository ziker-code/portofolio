import { site } from "~/content/site";
import { pageMeta } from "~/ui/meta";

export const meta = () => pageMeta({ title: `${site.name} · ${site.tagline}` });

/** "/" adalah meja itu sendiri: scene dan tombolnya dirender oleh shell. */
export default function Desk() {
  return <h1 className="sr-only">{site.name}: meja kerja robot, drone, dan aplikasi</h1>;
}
