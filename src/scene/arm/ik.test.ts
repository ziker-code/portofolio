import { describe, expect, it } from "vitest";
import { ARM, forwardKinematics, solveIK, type Vec3 } from "./ik";

const dist = (a: Vec3, b: Vec3) => Math.hypot(a.x - b.x, a.y - b.y, a.z - b.z);

describe("solveIK", () => {
  // area kursor di meja (PRD), plus posisi tombol, idle, dan tidur
  const targets: Vec3[] = [];
  for (let x = -3.3; x <= 3.3; x += 0.55)
    for (let z = -0.5; z <= 2.0; z += 0.5) targets.push({ x, y: 0.75, z });
  targets.push(
    { x: -2.4, y: 1.02, z: 1.25 }, // di atas tombol home
    { x: 2.4, y: 0.41, z: 1.25 }, // menekan tombol kontak
    { x: 1.6, y: 2.5, z: 0.5 }, // melambai
    { x: 0, y: 2.9, z: 0.4 }, // ngulet
    { x: -1.75, y: 0.55, z: 0.35 }, // ngecek solderan
    { x: 0.9, y: 0.25, z: -0.2 }, // tidur
  );

  // titik yang lebih dekat dari minRadius sengaja dijepit (dites terpisah di bawah)
  const reachable = targets.filter(
    (t) => Math.hypot(t.x - ARM.baseX, t.z - ARM.baseZ) >= ARM.minRadius,
  );

  it.each(reachable.map((t) => [t]))("mencapai target %o dengan error < 0,01", (t) => {
    const tip = forwardKinematics(solveIK(t));
    expect(dist(tip, t)).toBeLessThan(0.01);
  });

  it("gripper menghadap tegak ke bawah saat pitch 0", () => {
    const q = solveIK({ x: 1, y: 0.75, z: 1 });
    expect(q.shoulder + q.elbow + q.wrist).toBeCloseTo(Math.PI, 10);
  });

  it("siku selalu di atas (sudut siku positif)", () => {
    for (const t of targets) expect(solveIK(t).elbow).toBeGreaterThan(0);
  });

  it("menjaga jarak minimum dari base", () => {
    const q = solveIK({ x: ARM.baseX, y: 0.75, z: ARM.baseZ });
    const tip = forwardKinematics(q);
    const r = Math.hypot(tip.x - ARM.baseX, tip.z - ARM.baseZ);
    expect(r).toBeCloseTo(ARM.minRadius, 6);
    expect(Number.isFinite(q.yaw)).toBe(true);
  });

  it("target di luar jangkauan menghasilkan sudut valid, ujung di arah target", () => {
    const far = { x: 0, y: 0.75, z: 20 };
    const q = solveIK(far);
    for (const v of Object.values(q)) expect(Number.isFinite(v)).toBe(true);
    const tip = forwardKinematics(q);
    expect(tip.z).toBeGreaterThan(ARM.baseZ + 3);
    expect(Math.abs(tip.x)).toBeLessThan(1e-9);
  });
});
