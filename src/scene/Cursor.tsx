import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useMemo, useRef } from "react";
import * as THREE from "three";
import { clamp } from "~/lib/math";
import { useWorld } from "~/store/useWorld";
import { glowMat } from "./materials";
import { REACH, runtime } from "./runtime";

/**
 * Bidang sasaran kursor di permukaan meja + cincin penanda.
 * Bidangnya tak terlihat tetapi tetap ditembus raycast.
 */
export default function Cursor() {
  const ring = useRef<THREE.Mesh>(null!);
  const gl = useThree((s) => s.gl);
  const ringMat = useMemo(() => {
    const m = glowMat("#4ea4ff", 2.2);
    m.transparent = true;
    m.depthWrite = false;
    return m;
  }, []);

  const aimAt = (e: ThreeEvent<PointerEvent>) => {
    if (useWorld.getState().pageOpen) return;
    const x = clamp(e.point.x, REACH.xMin, REACH.xMax);
    const z = clamp(e.point.z, REACH.zMin, REACH.zMax);
    runtime.hoverKey = null;
    runtime.aim = { x, y: REACH.hover, z };
    runtime.hit = { x, y: 0, z };
    runtime.moves++;
    gl.domElement.style.cursor = "none";
  };

  useFrame(({ clock }) => {
    const r = ring.current;
    r.visible = !useWorld.getState().pageOpen;
    r.position.set(runtime.hit.x, runtime.hit.y + 0.035, runtime.hit.z);
    r.scale.setScalar(1 + Math.sin(clock.elapsedTime * 4) * 0.08);
    ringMat.opacity = runtime.sleeping ? 0.25 : runtime.still > 3 ? 0.4 : 0.9;
  });

  return (
    <>
      <mesh rotation-x={-Math.PI / 2} position-y={0.01} onPointerMove={aimAt} onPointerDown={aimAt}>
        <planeGeometry args={[60, 60]} />
        <meshBasicMaterial visible={false} />
      </mesh>
      <mesh ref={ring} rotation-x={-Math.PI / 2} material={ringMat} renderOrder={2}>
        <ringGeometry args={[0.15, 0.21, 48]} />
      </mesh>
    </>
  );
}
