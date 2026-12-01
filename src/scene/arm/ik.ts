/**
 * IK analitik lengan robot. Fungsi murni, tanpa three.js atau React.
 *
 * Rantai: base yaw → bahu (pitch) → siku (pitch) → pergelangan (pitch) → twist → jari.
 * Semua pitch berputar di bidang vertikal yang menghadap target. Sudut diukur dari
 * sumbu vertikal (+y) ke arah horizontal menuju target, sama seperti `rotation.x`
 * pada grup three.js yang sumbu lokal +z-nya menghadap target.
 */

export type Vec3 = { x: number; y: number; z: number };

export type ArmDims = {
  /** posisi base di bidang meja */
  baseX: number;
  baseZ: number;
  /** tinggi sumbu bahu di atas meja */
  shoulderY: number;
  /** lengan atas */
  l1: number;
  /** lengan bawah */
  l2: number;
  /** pergelangan sampai ujung jari */
  l3: number;
  /** jarak horizontal minimum dari base agar yaw tidak meloncat */
  minRadius: number;
};

export const ARM: ArmDims = {
  baseX: 0,
  baseZ: -1.2,
  shoulderY: 0.75,
  l1: 2.4,
  l2: 2.3,
  l3: 0.62,
  minRadius: 0.75,
};

export type ArmAngles = {
  yaw: number;
  shoulder: number;
  elbow: number;
  /** sudut pergelangan relatif terhadap lengan bawah, sudah termasuk offset pitch */
  wrist: number;
};

const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));

/**
 * Menghitung sudut sendi agar ujung jari berada di `tip` dengan gripper menghadap
 * bawah (ditambah `pitch`). Target di luar jangkauan dijepit ke jangkauan terdekat.
 */
export function solveIK(tip: Vec3, pitch = 0, d: ArmDims = ARM): ArmAngles {
  let dx = tip.x - d.baseX;
  let dz = tip.z - d.baseZ;
  let r = Math.hypot(dx, dz);
  if (r < d.minRadius) {
    const s = d.minRadius / (r || 1);
    dx = r === 0 ? 0 : dx * s;
    dz = r === 0 ? d.minRadius : dz * s;
    r = d.minRadius;
  }
  const yaw = Math.atan2(dx, dz);

  // posisi pergelangan: L3 di atas ujung karena gripper menghadap bawah
  const v = tip.y + d.l3 - d.shoulderY;
  const dist = clamp(Math.hypot(r, v), Math.abs(d.l1 - d.l2) + 0.05, d.l1 + d.l2 - 0.02);
  const toWrist = Math.atan2(r, v);
  const a = Math.acos(clamp((d.l1 ** 2 + dist ** 2 - d.l2 ** 2) / (2 * d.l1 * dist), -1, 1));
  const b = Math.acos(clamp((d.l1 ** 2 + d.l2 ** 2 - dist ** 2) / (2 * d.l1 * d.l2), -1, 1));

  // siku di atas: bahu condong lebih ke belakang dari garis bahu→pergelangan
  const shoulder = toWrist - a;
  const elbow = Math.PI - b;
  const wrist = Math.PI - shoulder - elbow + pitch;
  return { yaw, shoulder, elbow, wrist };
}

/** Kinematika maju: posisi ujung jari dari sudut sendi. Dipakai untuk tes. */
export function forwardKinematics(q: ArmAngles, d: ArmDims = ARM): Vec3 {
  const hx = Math.sin(q.yaw);
  const hz = Math.cos(q.yaw);
  const a1 = q.shoulder;
  const a2 = a1 + q.elbow;
  const a3 = a2 + q.wrist;
  const horiz = d.l1 * Math.sin(a1) + d.l2 * Math.sin(a2) + d.l3 * Math.sin(a3);
  const vert = d.l1 * Math.cos(a1) + d.l2 * Math.cos(a2) + d.l3 * Math.cos(a3);
  return {
    x: d.baseX + hx * horiz,
    y: d.shoulderY + vert,
    z: d.baseZ + hz * horiz,
  };
}
