import { type RouteConfig, index, layout, route } from "@react-router/dev/routes";

/**
 * shell.tsx  : scene 3D + top bar + tombol bawah, tetap hidup di semua route
 * page.tsx   : lapisan halaman transparan (tombol kembali, tab) untuk semua halaman konten
 */
export default [
  layout("routes/shell.tsx", [
    index("routes/desk.tsx"),
    layout("routes/page.tsx", [
      route("home", "routes/home.tsx"),
      route("projects", "routes/projects.tsx"),
      route("projects/:slug", "routes/project.tsx"),
      route("about", "routes/about.tsx"),
      route("contact", "routes/contact.tsx"),
      route("*", "routes/not-found.tsx"),
    ]),
  ]),
] satisfies RouteConfig;
