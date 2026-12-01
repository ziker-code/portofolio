import * as THREE from "three";

/**
 * Bentuk "pil" hasil putaran (lathe): badan meruncing dari rBottom ke rTop sepanjang
 * `len`, dengan tutup elips di kedua ujung. Dipakai untuk segmen lengan dan rumah sendi
 * bergaya cobot (cangkang membulat, bukan tabung lurus).
 */
export function pill(
  rBottom: number,
  rTop: number,
  len: number,
  capBottom: number,
  capTop: number,
  seg = 48,
) {
  const pts: THREE.Vector2[] = [];
  const N = 12;
  for (let i = 0; i <= N; i++) {
    const th = (i / N) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(1e-4, rBottom * Math.sin(th)), -capBottom * Math.cos(th)));
  }
  for (let i = 0; i <= N; i++) {
    const th = (1 - i / N) * (Math.PI / 2);
    pts.push(new THREE.Vector2(Math.max(1e-4, rTop * Math.sin(th)), len + capTop * Math.cos(th)));
  }
  const g = new THREE.LatheGeometry(pts, seg);
  g.computeVertexNormals();
  return g;
}

/** Rumah sendi melintang (sumbu x), berpusat di origin. */
export function jointHousing(r: number, width: number, cap: number) {
  return pill(r, r, width, cap, cap)
    .translate(0, -width / 2, 0)
    .rotateZ(Math.PI / 2);
}

/** Cincin tipis melintang (sumbu x) untuk sambungan hitam di sisi rumah sendi. */
export function sideRing(r: number, thickness: number) {
  return new THREE.CylinderGeometry(r, r, thickness, 48).rotateZ(Math.PI / 2);
}

/** Cincin tegak (sumbu y). */
export function band(r: number, h: number) {
  return new THREE.CylinderGeometry(r, r, h, 48);
}

/** Alur/rusuk melingkar pada leher base (torus rebah). */
export function rib(r: number, tube: number) {
  return new THREE.TorusGeometry(r, tube, 8, 64).rotateX(Math.PI / 2);
}
