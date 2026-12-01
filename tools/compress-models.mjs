// Kompres model mentah dari Blender menjadi public/models/*.glb.
//   node tools/compress-models.mjs <folder-mentah>
// Nama node sengaja tidak diubah (tanpa flatten/join): kode membaca node sendi lengan.
import { NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { dedup, meshopt, prune, quantize, weld } from "@gltf-transform/functions";
import { MeshoptEncoder } from "meshoptimizer";
import { mkdirSync, statSync } from "node:fs";
import { join } from "node:path";

const raw = process.argv[2] ?? "tools/blender/out";
const outDir = "public/models";
mkdirSync(outDir, { recursive: true });

await MeshoptEncoder.ready;
const io = new NodeIO()
  .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
  .registerDependencies({ "meshopt.encoder": MeshoptEncoder });

let total = 0;
for (const name of ["arm", "desk-props"]) {
  const doc = await io.read(join(raw, `${name}.raw.glb`));
  await doc.transform(
    dedup(),
    weld(),
    prune({ keepLeaves: true }),
    quantize(),
    meshopt({ encoder: MeshoptEncoder, level: "medium" }),
  );
  const out = join(outDir, `${name}.glb`);
  await io.write(out, doc);
  const kb = statSync(out).size / 1024;
  total += kb;
  console.log(
    `${out}: ${kb.toFixed(1)} KB (mentah ${(statSync(join(raw, `${name}.raw.glb`)).size / 1024).toFixed(1)} KB)`,
  );
}
console.log(`total: ${total.toFixed(1)} KB`);
