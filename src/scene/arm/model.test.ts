/**
 * Memastikan model lengan dari Blender (public/models/arm.glb) cocok dengan IK:
 * setiap sendi adalah node terpisah dan jarak antarpivot sama dengan ARM di ik.ts.
 * Bila tes ini gagal setelah model dibuat ulang, IK akan meleset.
 */
import { type Node, NodeIO } from "@gltf-transform/core";
import { EXTMeshoptCompression, KHRMeshQuantization } from "@gltf-transform/extensions";
import { MeshoptDecoder } from "meshoptimizer";
import { beforeAll, describe, expect, it } from "vitest";
import { ARM } from "./ik";
import { JOINTS } from "./rig";

let nodes: Map<string, Node>;

beforeAll(async () => {
  await MeshoptDecoder.ready;
  const io = new NodeIO()
    .registerExtensions([EXTMeshoptCompression, KHRMeshQuantization])
    .registerDependencies({ "meshopt.decoder": MeshoptDecoder });
  const doc = await io.read("public/models/arm.glb");
  nodes = new Map(
    doc
      .getRoot()
      .listNodes()
      .map((n) => [n.getName(), n]),
  );
});

const t = (name: string) => nodes.get(name)!.getTranslation();
const close = (a: number, b: number) => expect(a).toBeCloseTo(b, 4);

describe("model lengan (arm.glb)", () => {
  it("punya semua node sendi", () => {
    for (const j of JOINTS) expect(nodes.has(j), j).toBe(true);
  });

  it("sendi tidak berotasi atau berskala bawaan (IK mengatur rotasinya)", () => {
    for (const j of JOINTS) {
      const r = nodes.get(j)!.getRotation();
      expect(r[3], `${j} rotasi`).toBeCloseTo(1, 6);
      expect(nodes.get(j)!.getScale(), `${j} skala`).toEqual([1, 1, 1]);
    }
  });

  it("tinggi sumbu bahu = ARM.shoulderY", () => {
    close(t("turret")[1] + t("shoulder")[1], ARM.shoulderY);
  });

  it("lengan atas = ARM.l1, lengan bawah = ARM.l2", () => {
    expect(t("elbow")).toEqual([0, ARM.l1, 0].map((v) => expect.closeTo(v, 4)));
    expect(t("wrist")).toEqual([0, ARM.l2, 0].map((v) => expect.closeTo(v, 4)));
  });

  it("ujung jari berada ±ARM.l3 dari pergelangan", () => {
    // jari di y=0,47 dengan setengah tinggi jari + ujung ±0,16 → ujung ≈ 0,63
    const fingerY = t("fingerL")[1];
    expect(fingerY + 0.165).toBeCloseTo(ARM.l3, 1);
  });
});
