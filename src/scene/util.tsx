import { type ReactNode, useLayoutEffect, useRef } from "react";
import type * as THREE from "three";

/** Pembangkit acak dengan seed: tata letak benda tetap sama di setiap kunjungan. */
export function seeded(seed: number) {
  let s = seed % 2147483647;
  if (s <= 0) s += 2147483646;
  return () => (s = (s * 16807) % 2147483647) / 2147483647;
}

/** Mengaktifkan cast/receive shadow untuk semua mesh di dalamnya. */
export function Shadowed({ children, cast = true }: { children: ReactNode; cast?: boolean }) {
  const ref = useRef<THREE.Group>(null!);
  useLayoutEffect(() => {
    ref.current.traverse((o) => {
      if ((o as THREE.Mesh).isMesh) {
        o.castShadow = cast;
        o.receiveShadow = true;
      }
    });
  });
  return <group ref={ref}>{children}</group>;
}
