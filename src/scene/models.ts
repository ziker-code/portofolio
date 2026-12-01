import { useGLTF } from "@react-three/drei";
import * as THREE from "three";
import { MAT, glowMat, handleMat } from "./materials";

/** Model hasil tools/blender/build_assets.py + tools/compress-models.mjs. */
export const MODEL_URL = {
  arm: "/models/arm.glb",
  props: "/models/desk-props.glb",
} as const;

/** Unduh model lebih awal, bersamaan dengan kode scene. */
export function preloadModels() {
  useGLTF.preload(MODEL_URL.arm, false, true);
  useGLTF.preload(MODEL_URL.props, false, true);
}

const EXTRA: Record<string, THREE.Material> = {};
function extra(name: string): THREE.Material | undefined {
  if (!EXTRA[name]) {
    if (name === "ledGreen") EXTRA[name] = glowMat("#5cff8a", 4);
    else if (name === "ironCollar")
      EXTRA[name] = new THREE.MeshStandardMaterial({ color: "#f08a4b", roughness: 0.5 });
    else if (name === "resistor")
      EXTRA[name] = new THREE.MeshStandardMaterial({ color: "#c9b48a", roughness: 0.55 });
    else if (name === "handle") EXTRA[name] = handleMat("#d94f2b");
    else return undefined;
  }
  return EXTRA[name];
}

/**
 * Klon node model dan ganti material pratinjau Blender dengan material scene
 * (dicocokkan lewat nama). `overrides` untuk material khusus per pemakaian.
 */
export function prepare(
  source: THREE.Object3D,
  overrides: Record<string, THREE.Material> = {},
  shadows = true,
) {
  const obj = source.clone(true);
  obj.traverse((o) => {
    const mesh = o as THREE.Mesh;
    if (!mesh.isMesh) return;
    const name = (mesh.material as THREE.Material).name;
    mesh.material =
      overrides[name] ??
      (MAT as Record<string, THREE.Material>)[name] ??
      extra(name) ??
      mesh.material;
    mesh.castShadow = shadows;
    mesh.receiveShadow = true;
  });
  return obj;
}

/** Salin atribut terkuantisasi (int ternormalisasi) menjadi float. */
function toFloat(attr: THREE.BufferAttribute | THREE.InterleavedBufferAttribute) {
  const out = new Float32Array(attr.count * attr.itemSize);
  for (let i = 0; i < attr.count; i++)
    for (let k = 0; k < attr.itemSize; k++) out[i * attr.itemSize + k] = attr.getComponent(i, k);
  return new THREE.BufferAttribute(out, attr.itemSize);
}

/**
 * Geometri mesh pertama di bawah sebuah node (untuk InstancedMesh), dalam koordinat
 * node itu. Kompresi (quantize) menaruh skala vertex di transform node mesh, jadi
 * transform itu harus diterapkan ke geometrinya.
 */
export function firstGeometry(node: THREE.Object3D | undefined) {
  let mesh: THREE.Mesh | undefined;
  node?.traverse((o) => {
    if (!mesh && (o as THREE.Mesh).isMesh) mesh = o as THREE.Mesh;
  });
  if (!node || !mesh) return undefined;
  const src = mesh.geometry;
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", toFloat(src.getAttribute("position")));
  if (src.getAttribute("normal")) g.setAttribute("normal", toFloat(src.getAttribute("normal")));
  if (src.index) g.setIndex(src.index.clone());
  // matriks mesh relatif terhadap node akar
  node.updateWorldMatrix(true, true);
  const rel = new THREE.Matrix4().copy(node.matrixWorld).invert().multiply(mesh.matrixWorld);
  g.applyMatrix4(rel);
  return g;
}
