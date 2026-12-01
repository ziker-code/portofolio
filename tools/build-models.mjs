// npm run models: bangun ulang model dengan Blender lalu kompres ke public/models.
// Lokasi Blender bisa diatur lewat variabel lingkungan BLENDER.
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readdirSync } from "node:fs";
import { join } from "node:path";

function findBlender() {
  if (process.env.BLENDER) return process.env.BLENDER;
  const base = "C:/Program Files/Blender Foundation";
  if (existsSync(base)) {
    const dirs = readdirSync(base)
      .filter((d) => d.startsWith("Blender"))
      .sort()
      .reverse();
    for (const d of dirs) {
      const exe = join(base, d, "blender.exe");
      if (existsSync(exe)) return exe;
    }
  }
  return "blender";
}

const out = "tools/blender/out";
mkdirSync(out, { recursive: true });
const blender = findBlender();
console.log(`memakai ${blender}`);
execFileSync(
  blender,
  ["--background", "--factory-startup", "--python", "tools/blender/build_assets.py", "--", out],
  { stdio: ["ignore", "ignore", "inherit"] },
);
execFileSync(process.execPath, ["tools/compress-models.mjs", out], { stdio: "inherit" });
