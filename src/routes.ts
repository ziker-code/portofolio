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
      route("proyek", "routes/projects.tsx"),
      route("proyek/:slug", "routes/project.tsx"),
      route("tentang", "routes/about.tsx"),
      route("kontak", "routes/contact.tsx"),
      route("*", "routes/not-found.tsx"),
    ]),
  ]),
] satisfies RouteConfig;
