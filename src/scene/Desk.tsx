import { RoundedBox } from "@react-three/drei";
import { Suspense, useMemo } from "react";
import * as THREE from "three";
import { MAT } from "./materials";
import { LedDisplay } from "./props/LedDisplay";
import { SolderStation } from "./props/SolderStation";
import { LooseScrewdrivers, Organizer, Pcb, ScatteredHardware } from "./props/Tools";
import { cuttingPadTexture } from "./textures";
import { ModelBoundary } from "./ModelBoundary";
import { PropsModelProvider, usePropsModel } from "./props/propsModel";
import { Shadowed } from "./util";

function CuttingPad() {
  const top = useMemo(() => {
    const t = cuttingPadTexture();
    return new THREE.MeshStandardMaterial({ map: t, roughness: 0.82 });
  }, []);
  // BoxGeometry: urutan material +x, -x, +y (atas), -y, +z, -z
  const mats = useMemo(
    () => [MAT.padEdge, MAT.padEdge, top, MAT.padEdge, MAT.padEdge, MAT.padEdge],
    [top],
  );
  return (
    <mesh position={[-0.1, 0.015, 0.55]} rotation-y={-0.02} material={mats}>
      <boxGeometry args={[7.4, 0.03, 3.4]} />
    </mesh>
  );
}

/** Meja putih beserta semua benda di atasnya (kecuali lengan dan tombol). */
export default function Desk() {
  const contents = <DeskContents />;
  return (
    <ModelBoundary name="desk-props.glb" fallback={contents}>
      {/* selama model dimuat, tampilkan versi primitif */}
      <Suspense fallback={contents}>
        <PropsModelProvider>
          <DeskContents />
        </PropsModelProvider>
      </Suspense>
    </ModelBoundary>
  );
}

function DeskTable() {
  const model = usePropsModel();
  const desk = useMemo(() => model?.get("desk"), [model]);
  if (desk) return <primitive object={desk} />;
  const legs: [number, number][] = [
    [-4.45, -2.2],
    [4.45, -2.2],
    [-4.45, 2.8],
    [4.45, 2.8],
  ];
  return (
    <>
      <RoundedBox
        args={[9.4, 0.2, 5.6]}
        radius={0.04}
        smoothness={4}
        position={[0, -0.1, 0.3]}
        material={MAT.desk}
      />
      {legs.map(([x, z]) => (
        <RoundedBox
          key={`${x}${z}`}
          args={[0.16, 3.8, 0.16]}
          radius={0.03}
          smoothness={3}
          position={[x, -2.1, z]}
          material={MAT.deskLeg}
        />
      ))}
      <mesh material={MAT.deskLeg} position={[0, -0.32, -2.2]}>
        <boxGeometry args={[8.9, 0.12, 0.1]} />
      </mesh>
    </>
  );
}

function DeskContents() {
  return (
    <>
      {/* di luar Shadowed: genangan cahaya di meja tidak boleh membuat bayangan */}
      <LedDisplay />
      <Shadowed>
        <DeskTable />
        <CuttingPad />
        <SolderStation />
        <Pcb />
        <Organizer />
        <LooseScrewdrivers />
        <ScatteredHardware />
      </Shadowed>
    </>
  );
}
