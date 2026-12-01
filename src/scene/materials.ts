import * as THREE from "three";

/**
 * Material bersama. Dibuat sekali (modul ini hanya dimuat di browser, lewat
 * import dinamis scene) dan dipakai ulang agar jumlah shader tetap sedikit.
 */
const std = (p: THREE.MeshStandardMaterialParameters) => new THREE.MeshStandardMaterial(p);
const phys = (p: THREE.MeshPhysicalMaterialParameters) => new THREE.MeshPhysicalMaterial(p);

export const COLORS = {
  void: "#08080a",
  desk: "#efefec",
  armShell: "#e4e6e8",
  armJoint: "#1b1c1f",
  accent: "#4ea4ff",
} as const;

export const MAT = {
  // meja: laminasi putih semi-doff
  desk: phys({ color: COLORS.desk, roughness: 0.42, clearcoat: 0.25, clearcoatRoughness: 0.5 }),
  deskLeg: std({ color: "#e4e4e1", roughness: 0.35, metalness: 0.25 }),

  // lengan robot: aluminium putih satin dengan lapisan bening, sendi hitam
  armShell: phys({
    color: COLORS.armShell,
    metalness: 0.45,
    roughness: 0.3,
    clearcoat: 0.8,
    clearcoatRoughness: 0.18,
  }),
  armJoint: phys({ color: COLORS.armJoint, roughness: 0.48, metalness: 0.25, clearcoat: 0.3 }),
  armRubber: std({ color: "#121316", roughness: 0.72 }),
  armPlate: std({ color: "#cdd0d4", metalness: 1, roughness: 0.34 }),
  hole: std({ color: "#0c0d0f", roughness: 0.9 }),

  // logam & plastik umum
  metal: std({ color: "#a7adb4", metalness: 1, roughness: 0.32 }),
  chrome: std({ color: "#e2e5e9", metalness: 1, roughness: 0.14 }),
  graphite: std({ color: "#2e3136", metalness: 0.6, roughness: 0.42 }),
  rubber: std({ color: "#1b1c1f", roughness: 0.85 }),
  plastic: std({ color: "#8e9298", roughness: 0.55, metalness: 0.05 }),
  brass: std({ color: "#d8b24a", metalness: 1, roughness: 0.3 }),
  pcb: phys({ color: "#1f6b45", roughness: 0.45, clearcoat: 0.6, clearcoatRoughness: 0.3 }),
  chip: std({ color: "#18191b", roughness: 0.6 }),
  capacitor: std({ color: "#2c4fa0", roughness: 0.4 }),
  resistor: std({ color: "#c9b48a", roughness: 0.55 }),
  sponge: std({ color: "#e0b23a", roughness: 0.95 }),
  solderWire: std({ color: "#c8ccd1", metalness: 0.9, roughness: 0.25 }),
  padEdge: std({ color: "#2a4b3e", roughness: 0.9 }),
} as const;

/** Material warna untuk gagang obeng. */
const handleCache = new Map<string, THREE.MeshPhysicalMaterial>();
export function handleMat(color: string) {
  let m = handleCache.get(color);
  if (!m) {
    m = phys({ color, roughness: 0.35, clearcoat: 0.7, clearcoatRoughness: 0.15, transmission: 0 });
    handleCache.set(color, m);
  }
  return m;
}

/** Material bercahaya untuk LED/layar: tidak terkena tone mapping agar ikut di-bloom. */
export function glowMat(color: string, strength = 1) {
  const m = new THREE.MeshBasicMaterial({ color, toneMapped: false });
  m.color.multiplyScalar(strength);
  return m;
}
