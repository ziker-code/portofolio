import type { RefObject } from "react";
import type * as THREE from "three";

/** Node sendi lengan yang digerakkan IK; diisi oleh PrimitiveArm atau ModelArm. */
export type Rig = {
  turret: RefObject<THREE.Group | null>;
  shoulder: RefObject<THREE.Group | null>;
  elbow: RefObject<THREE.Group | null>;
  wrist: RefObject<THREE.Group | null>;
  hand: RefObject<THREE.Group | null>;
  fingerL: RefObject<THREE.Group | null>;
  fingerR: RefObject<THREE.Group | null>;
};

export const JOINTS = [
  "turret",
  "shoulder",
  "elbow",
  "wrist",
  "hand",
  "fingerL",
  "fingerR",
] as const;
