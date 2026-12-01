import { useGLTF } from "@react-three/drei";
import { type ReactNode, createContext, useContext, useMemo } from "react";
import type * as THREE from "three";
import { MODEL_URL, firstGeometry, prepare } from "../models";

/**
 * Akses ke model meja & alat (public/models/desk-props.glb). Bila null, setiap
 * komponen memakai geometri primitifnya sendiri (selama model dimuat / bila gagal).
 */
export type PropsModel = {
  /** klon node akar (desk, station, holder, spool, pcb, organizer, screwdriver) */
  get: (name: string, overrides?: Record<string, THREE.Material>) => THREE.Object3D;
  boltGeo: THREE.BufferGeometry;
  nutGeo: THREE.BufferGeometry;
};

const Ctx = createContext<PropsModel | null>(null);
export const usePropsModel = () => useContext(Ctx);

export function PropsModelProvider({ children }: { children: ReactNode }) {
  const { scene } = useGLTF(MODEL_URL.props, false, true);
  const value = useMemo<PropsModel>(() => {
    const node = (name: string) => {
      const n = scene.getObjectByName(name);
      if (!n) throw new Error(`desk-props.glb tidak punya node "${name}"`);
      return n;
    };
    return {
      get: (name, overrides) => prepare(node(name), overrides),
      boltGeo: firstGeometry(node("bolt"))!,
      nutGeo: firstGeometry(node("nut"))!,
    };
  }, [scene]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}
