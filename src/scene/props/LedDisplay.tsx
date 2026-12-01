import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { glowMat } from "../materials";
import { runtime } from "../runtime";
import { canvasTexture } from "../textures";
import { LED, drawLed } from "./ledFace";

const W = 640;
const H = 224;
/** layar digambar ulang ±15 kali per detik; cukup untuk kedip dan transisi */
const REDRAW = 1 / 15;

const BODY = new THREE.MeshPhysicalMaterial({
  color: "#060607",
  roughness: 0.12,
  metalness: 0.1,
  clearcoat: 1,
  clearcoatRoughness: 0.05,
});

/**
 * Jam/layar LED biru di meja, di antara lengan dan organizer.
 * Bergantian: jam realtime → "ziker-code" → mata robot.
 */
export function LedDisplay() {
  const { tex, ctx } = useMemo(() => {
    const t = canvasTexture(W, H, (g) => {
      g.fillStyle = "#000";
      g.fillRect(0, 0, W, H);
    });
    return { tex: t, ctx: (t.image as HTMLCanvasElement).getContext("2d")! };
  }, []);
  // layar: hitam tetap hitam, piksel menyala melewati ambang bloom
  const screen = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false });
    m.color.setScalar(2.2);
    return m;
  }, [tex]);
  const bar = useMemo(() => glowMat(LED.on, 3), []);
  const pool = useMemo(
    () =>
      new THREE.MeshBasicMaterial({
        map: canvasTexture(256, 128, (g) => {
          const gr = g.createRadialGradient(128, 64, 0, 128, 64, 128);
          gr.addColorStop(0, "rgba(56,150,255,0.9)");
          gr.addColorStop(0.45, "rgba(56,150,255,0.3)");
          gr.addColorStop(1, "rgba(56,150,255,0)");
          g.fillStyle = gr;
          g.fillRect(0, 0, 256, 128);
        }),
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        toneMapped: false,
      }),
    [],
  );
  const acc = useRef(REDRAW);
  const look = useRef(0);

  useFrame(({ clock }, delta) => {
    // mata melirik ke arah kursor (x di meja: -3,3..3,3)
    look.current +=
      (Math.max(-1, Math.min(1, (runtime.hit.x - 1.45) / 2.2)) - look.current) *
      Math.min(1, delta * 4);
    acc.current += delta;
    if (acc.current < REDRAW) return;
    acc.current = 0;
    drawLed(ctx, W, H, clock.elapsedTime, new Date(), {
      look: look.current,
      sleeping: runtime.sleeping,
    });
    tex.needsUpdate = true;
  });

  return (
    <group position={[1.45, 0, -1.45]} rotation-y={-0.15}>
      {/* lampu bawah dan pantulannya di meja */}
      <mesh material={bar} position={[0, 0.02, 0.02]}>
        <boxGeometry args={[1.22, 0.04, 0.13]} />
      </mesh>
      <mesh material={pool} rotation-x={-Math.PI / 2} position={[0, 0.004, 0.25]}>
        <planeGeometry args={[2.2, 1.1]} />
      </mesh>
      {/* badan akrilik hitam, sedikit condong ke belakang */}
      <group position-y={0.3} rotation-x={-0.1}>
        <RoundedBox
          args={[1.28, 0.52, 0.14]}
          radius={0.04}
          smoothness={4}
          material={BODY}
          castShadow
          receiveShadow
        />
        <mesh material={screen} position-z={0.0705}>
          <planeGeometry args={[1.2, 0.42]} />
        </mesh>
      </group>
    </group>
  );
}
