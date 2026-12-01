import { useFrame, useThree } from "@react-three/fiber";
import { useMemo } from "react";
import * as THREE from "three";

/**
 * Kamera dekat meja. Pada layar sempit/portrait kamera mundur agar keempat tombol
 * tetap muat. Transisi jauh/dekat, drift, dan scroll ditambahkan di Tahap 3.
 */
/** jarak kamera dekat ke titik pandang pada layar lebar */
const NEAR_DIST = Math.hypot(6.0, 8.2 - 0.4);
/** setengah lebar yang harus terlihat: empat tombol (±3,1) + sedikit ruang */
const FIT_HALF_WIDTH = 3.5;

export default function CameraRig() {
  const size = useThree((s) => s.size);
  const look = useMemo(() => new THREE.Vector3(0, 0.9, 0.4), []);
  const pos = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ camera, clock }) => {
    const a = size.width / size.height;
    // mundurkan kamera sampai lebar baris tombol (±FIT_HALF_WIDTH) muat secara horizontal
    const fov = (camera as THREE.PerspectiveCamera).fov ?? 38;
    const halfW = Math.tan(THREE.MathUtils.degToRad(fov / 2)) * a * NEAR_DIST;
    const m = Math.max(1, FIT_HALF_WIDTH / halfW);
    pos.set(0, 6.0 * m, 8.2 * m);
    // napas kamera yang sangat halus agar scene terasa hidup
    pos.x += Math.sin(clock.elapsedTime * 0.12) * 0.12;
    pos.y += Math.sin(clock.elapsedTime * 0.17) * 0.05;
    camera.position.copy(pos);
    camera.lookAt(look);
  });
  return null;
}
