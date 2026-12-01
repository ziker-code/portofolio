import { useGLTF } from "@react-three/drei";
import { useLayoutEffect, useMemo } from "react";
import type * as THREE from "three";
import { MODEL_URL, prepare } from "../models";
import { ARM } from "./ik";
import { JOINTS, type Rig } from "./rig";

/** Lengan dari model Blender (public/models/arm.glb). */
export default function ModelArm({ rig, ledMat }: { rig: Rig; ledMat: THREE.Material }) {
  const { scene } = useGLTF(MODEL_URL.arm, false, true);
  const arm = useMemo(() => prepare(scene, { led: ledMat }), [scene, ledMat]);

  useLayoutEffect(() => {
    for (const j of JOINTS) {
      const node = arm.getObjectByName(j) as THREE.Group | undefined;
      if (!node) throw new Error(`arm.glb tidak punya node "${j}"`);
      rig[j].current = node;
    }
    return () => {
      for (const j of JOINTS) rig[j].current = null;
    };
  }, [arm, rig]);

  return <primitive object={arm} position={[ARM.baseX, 0, ARM.baseZ]} />;
}
