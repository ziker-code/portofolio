import { useFrame, useThree } from "@react-three/fiber";
import { useRef } from "react";
import type * as THREE from "three";
import { damp } from "~/lib/math";
import { useWorld } from "~/store/useWorld";
import { TRANSITION, TRANSITION_REDUCED, advance, cameraAt } from "./cameraPath";
import { runtime } from "./runtime";

/**
 * Kamera mengikuti route: dekat meja di "/", menjauh (1,5 s, melengkung naik) saat
 * halaman konten terbuka, mendekat lagi saat kembali. Masuk langsung ke URL halaman
 * berarti kamera mulai dari posisi jauh tanpa animasi.
 */
export default function CameraRig({ reducedMotion }: { reducedMotion: boolean }) {
  const size = useThree((s) => s.size);
  // posisi awal: langsung jauh bila scene dimuat di URL halaman
  const t = useRef(useWorld.getState().pageOpen ? 1 : 0);
  // scroll dihaluskan agar reset ke 0 (pindah/tutup halaman) tidak membuat kamera melompat
  const scroll = useRef(0);

  useFrame(({ camera, clock }, delta) => {
    runtime.frames++;
    const target = useWorld.getState().pageOpen ? 1 : 0;
    // delta dibatasi agar tab yang baru aktif lagi tidak melompat
    t.current = advance(
      t.current,
      target,
      Math.min(delta, 0.1),
      reducedMotion ? TRANSITION_REDUCED : TRANSITION,
    );
    runtime.camT = t.current;
    scroll.current += (runtime.pageScroll - scroll.current) * damp(6, Math.min(delta, 0.1));

    const { pos, look } = cameraAt({
      t: t.current,
      aspect: size.width / size.height,
      widthPx: size.width,
      scroll: scroll.current,
      time: clock.elapsedTime,
    });
    camera.position.set(pos.x, pos.y, pos.z);
    (camera as THREE.PerspectiveCamera).lookAt(look.x, look.y, look.z);
  });
  return null;
}
