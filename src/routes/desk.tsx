import type { MetaArgs } from "react-router";
import { site } from "~/content/site";
import { pageMeta } from "~/ui/meta";

export const meta = ({ location }: MetaArgs) =>
  pageMeta({ title: `${site.name} · ${site.tagline}`, path: location.pathname });

/** "/" adalah meja itu sendiri: scene dan tombolnya dirender oleh shell. */
export default function Desk() {
  return <h1 className="sr-only">{site.name}: a workbench for drones, robots, and apps</h1>;
}
