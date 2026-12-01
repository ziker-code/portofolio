import { RoundedBox } from "@react-three/drei";
import type * as React from "react";
import * as THREE from "three";
import { MAT } from "../materials";
import { ARM } from "./ik";
import { band, jointHousing, pill, rib, sideRing } from "./parts";
import type { Rig } from "./rig";

/*
 * Lengan dari geometri prosedural. Dipakai selama model .glb dimuat dan sebagai
 * cadangan bila model gagal dimuat.
 */

const { l1: L1, l2: L2 } = ARM;
/** tinggi pangkal turret (sendi yaw) di atas meja */
const TURRET_Y = 0.38;
const SHOULDER_LOCAL = ARM.shoulderY - TURRET_Y;
/** offset samping segmen: lengan atas digeser ke samping seperti cobot; lengan bawah kembali di tengah */
const UPPER_X = 0.3;

const GEO = {
  // base
  flange: new THREE.CylinderGeometry(0.5, 0.53, 0.1, 64),
  collar: new THREE.CylinderGeometry(0.44, 0.46, 0.22, 64),
  collarRib: rib(0.452, 0.012),
  ledRing: rib(0.445, 0.014),
  hole: new THREE.CylinderGeometry(0.045, 0.045, 0.012, 20),
  screw: new THREE.CylinderGeometry(0.03, 0.03, 0.02, 6),
  // turret
  turret: pill(0.42, 0.4, 0.22, 0.02, 0.06),
  turretBand: band(0.425, 0.035),
  // bahu
  shoulderHousing: jointHousing(0.34, 0.46, 0.14),
  shoulderRing: sideRing(0.346, 0.04),
  upper: pill(0.25, 0.21, L1, 0.18, 0.16),
  upperBand: band(0.255, 0.04),
  // siku
  elbowHousing: jointHousing(0.28, 0.48, 0.12),
  elbowRing: sideRing(0.286, 0.035),
  fore: pill(0.2, 0.165, L2, 0.14, 0.12),
  foreBand: band(0.205, 0.035),
  // pergelangan
  wristHousing: jointHousing(0.19, 0.24, 0.08),
  wristRing: sideRing(0.195, 0.03),
  // tangan & gripper
  wristFlange: new THREE.CylinderGeometry(0.17, 0.18, 0.07, 48),
  wristUnit: new THREE.CylinderGeometry(0.16, 0.17, 0.1, 48),
  tooth: new THREE.BoxGeometry(0.022, 0.018, 0.13),
};

const HOLES: [number, number][] = [
  [-0.6, -0.6],
  [0, -0.6],
  [0.6, -0.6],
  [-0.6, 0],
  [0.6, 0],
  [-0.6, 0.6],
  [0, 0.6],
  [0.6, 0.6],
];

/** Satu jari gripper: blok hitam dengan gerigi di sisi dalam. `side` = -1 kiri, 1 kanan. */
function Finger({ side, fRef }: { side: -1 | 1; fRef: React.RefObject<THREE.Group | null> }) {
  return (
    <group ref={fRef} position-y={0.47}>
      <RoundedBox args={[0.07, 0.25, 0.15]} radius={0.015} smoothness={3} material={MAT.armJoint} />
      {/* ujung meruncing */}
      <RoundedBox
        args={[0.05, 0.06, 0.13]}
        radius={0.012}
        smoothness={2}
        position={[side * -0.01, 0.135, 0]}
        material={MAT.armJoint}
      />
      {[-0.08, -0.04, 0, 0.04, 0.08].map((y) => (
        <mesh
          key={y}
          geometry={GEO.tooth}
          material={MAT.armRubber}
          position={[side * -0.04, y, 0]}
        />
      ))}
    </group>
  );
}

export default function PrimitiveArm({ rig, ledMat }: { rig: Rig; ledMat: THREE.Material }) {
  const { turret, shoulder, elbow, wrist, hand, fingerL, fingerR } = rig;
  return (
    <group position={[ARM.baseX, 0, ARM.baseZ]}>
      {/* pelat dasar aluminium dengan lubang baut */}
      <RoundedBox
        args={[1.5, 0.07, 1.5]}
        radius={0.025}
        smoothness={3}
        position-y={0.035}
        material={MAT.armPlate}
        castShadow
        receiveShadow
      />
      {HOLES.map(([x, z]) => (
        <mesh key={`${x}${z}`} geometry={GEO.hole} material={MAT.hole} position={[x, 0.066, z]} />
      ))}
      {/* flens & leher hitam berusuk */}
      <mesh
        geometry={GEO.flange}
        material={MAT.armJoint}
        position-y={0.12}
        castShadow
        receiveShadow
      />
      {[0, 1, 2, 3, 4, 5].map((i) => {
        const a = (i / 6) * Math.PI * 2 + 0.3;
        return (
          <mesh
            key={i}
            geometry={GEO.screw}
            material={MAT.metal}
            position={[Math.cos(a) * 0.47, 0.175, Math.sin(a) * 0.47]}
          />
        );
      })}
      <mesh
        geometry={GEO.collar}
        material={MAT.armJoint}
        position-y={0.27}
        castShadow
        receiveShadow
      />
      {[0.2, 0.25, 0.3].map((y) => (
        <mesh key={y} geometry={GEO.collarRib} material={MAT.armJoint} position-y={y} />
      ))}
      <mesh geometry={GEO.ledRing} material={ledMat} position-y={0.36} />

      {/* turret (yaw) */}
      <group ref={turret} position-y={TURRET_Y}>
        <mesh geometry={GEO.turret} material={MAT.armShell} castShadow receiveShadow />
        <mesh geometry={GEO.turretBand} material={MAT.armJoint} position-y={0.02} />

        {/* bahu */}
        <group ref={shoulder} position-y={SHOULDER_LOCAL}>
          <mesh
            geometry={GEO.shoulderHousing}
            material={MAT.armShell}
            position-x={0.12}
            castShadow
            receiveShadow
          />
          <mesh geometry={GEO.shoulderRing} material={MAT.armJoint} position-x={0.12 - 0.23} />
          <mesh geometry={GEO.shoulderRing} material={MAT.armJoint} position-x={0.12 + 0.23} />
          <mesh
            geometry={GEO.upper}
            material={MAT.armShell}
            position-x={UPPER_X}
            castShadow
            receiveShadow
          />
          <mesh geometry={GEO.upperBand} material={MAT.armJoint} position={[UPPER_X, 0.5, 0]} />
          <mesh
            geometry={GEO.upperBand}
            material={MAT.armJoint}
            position={[UPPER_X, L1 - 0.45, 0]}
          />

          {/* siku */}
          <group ref={elbow} position-y={L1}>
            <mesh
              geometry={GEO.elbowHousing}
              material={MAT.armShell}
              position-x={0.15}
              castShadow
              receiveShadow
            />
            <mesh geometry={GEO.elbowRing} material={MAT.armJoint} position-x={0.15 - 0.24} />
            <mesh geometry={GEO.elbowRing} material={MAT.armJoint} position-x={0.15 + 0.24} />
            <mesh geometry={GEO.fore} material={MAT.armShell} castShadow receiveShadow />
            <mesh geometry={GEO.foreBand} material={MAT.armJoint} position-y={0.42} />
            <mesh geometry={GEO.foreBand} material={MAT.armJoint} position-y={L2 - 0.34} />

            {/* pergelangan */}
            <group ref={wrist} position-y={L2}>
              <mesh geometry={GEO.wristHousing} material={MAT.armShell} castShadow receiveShadow />
              <mesh geometry={GEO.wristRing} material={MAT.armJoint} position-x={-0.12} />
              <mesh geometry={GEO.wristRing} material={MAT.armJoint} position-x={0.12} />

              {/* tangan: twist + gripper hitam */}
              <group ref={hand}>
                <mesh
                  geometry={GEO.wristUnit}
                  material={MAT.armShell}
                  position-y={0.2}
                  castShadow
                />
                <mesh
                  geometry={GEO.wristFlange}
                  material={MAT.armJoint}
                  position-y={0.28}
                  castShadow
                />
                <RoundedBox
                  args={[0.46, 0.11, 0.22]}
                  radius={0.03}
                  smoothness={3}
                  position-y={0.36}
                  material={MAT.armJoint}
                  castShadow
                />
                <Finger side={-1} fRef={fingerL} />
                <Finger side={1} fRef={fingerR} />
              </group>
            </group>
          </group>
        </group>
      </group>
    </group>
  );
}
