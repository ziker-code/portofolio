import { reactRouter } from "@react-router/dev/vite";
import { writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import { type Plugin, defineConfig } from "vite";

/**
 * Hanya saat development: POST /__capture/<nama>.webp menyimpan gambar ke public/media.
 * Dipakai untuk membuat gambar statis meja (fallback tanpa WebGL) dari scene asli.
 */
function captureEndpoint(): Plugin {
  return {
    name: "dev-capture",
    apply: "serve",
    configureServer(server) {
      server.middlewares.use("/__capture", (req, res) => {
        const name = basename(req.url ?? "");
        if (req.method !== "POST" || !/^[a-z0-9-]+\.(webp|png|jpg)$/.test(name)) {
          res.statusCode = 400;
          res.end("bad request");
          return;
        }
        const chunks: Buffer[] = [];
        req.on("data", (c: Buffer) => chunks.push(c));
        req.on("end", () => {
          writeFileSync(join("public/media", name), Buffer.concat(chunks));
          res.end(`saved ${name}`);
        });
      });
    },
  };
}

export default defineConfig({
  plugins: [reactRouter(), captureEndpoint()],
  resolve: { tsconfigPaths: true },
  build: { target: "es2022" },
});
