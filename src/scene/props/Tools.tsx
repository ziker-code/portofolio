import { Instance, Instances } from "@react-three/drei";
import { useMemo } from "react";
import * as THREE from "three";
import { useFrame } from "@react-three/fiber";
import { PCB_SPOT } from "../arm/behaviors";
import { MAT, glowMat, handleMat } from "../materials";
import { seeded } from "../util";
import { usePropsModel } from "./propsModel";

/* ---------- obeng ---------- */

const SD = {
  handle: new THREE.CylinderGeometry(0.085, 0.1, 0.42, 20),
  grip: new THREE.CylinderGeometry(0.1, 0.1, 0.05, 20),
  neck: new THREE.CylinderGeometry(0.06, 0.085, 0.08, 20),
  shaft: new THREE.CylinderGeometry(0.022, 0.022, 1, 12),
  tip: new THREE.BoxGeometry(0.05, 0.07, 0.012),
};
// alur pegangan pada gagang
const GROOVE = new THREE.CylinderGeometry(0.092, 0.092, 0.3, 8, 1, true);

export function Screwdriver({ color, len = 1 }: { color: string; len?: number }) {
  const model = usePropsModel();
  const obj = useMemo(
    () => model?.get("screwdriver", { handle: handleMat(color) }),
    [model, color],
  );
  if (obj) return <primitive object={obj} />;
  return (
    <group>
      <mesh geometry={SD.handle} material={handleMat(color)} position-y={0.21} />
      <mesh geometry={GROOVE} material={MAT.rubber} position-y={0.22} scale={[0.98, 1, 0.98]} />
      <mesh geometry={SD.grip} material={MAT.rubber} position-y={0.02} />
      <mesh geometry={SD.neck} material={MAT.rubber} position-y={0.45} />
      <mesh
        geometry={SD.shaft}
        material={MAT.chrome}
        position-y={0.49 + len * 0.3}
        scale-y={len * 0.6}
      />
      <mesh geometry={SD.tip} material={MAT.chrome} position-y={0.5 + len * 0.6} />
    </group>
  );
}

const LYING: [string, number, number, number, number][] = [
  ["#d94f2b", -3.5, 0.5, 0.6, 1.0],
  ["#2b2e33", -2.9, 0.15, 2.2, 0.8],
  ["#e6e6e3", 2.4, 0.2, -0.9, 1.1],
  ["#3f6fd9", 3.7, 2.3, 2.9, 0.7],
];

/** Empat obeng tergeletak di meja. */
export function LooseScrewdrivers() {
  return (
    <>
      {LYING.map(([c, x, z, ry, len], i) => (
        <group key={i} position={[x, 0.1, z]} rotation-y={ry}>
          <group rotation={[i * 1.3, 0, Math.PI / 2]}>
            <Screwdriver color={c} len={len} />
          </group>
        </group>
      ))}
    </>
  );
}

/* ---------- baut & mur (InstancedMesh) ---------- */

const BOLT_HEAD = new THREE.CylinderGeometry(0.07, 0.07, 0.05, 6);
const BOLT_SHAFT = new THREE.CylinderGeometry(0.028, 0.028, 0.28, 10).translate(0, 0.165, 0);
const NUT = new THREE.TorusGeometry(0.05, 0.022, 6, 6);

type Placement = { p: [number, number, number]; r: [number, number, number] };

export function Hardware({ bolts, nuts }: { bolts: Placement[]; nuts: Placement[] }) {
  const model = usePropsModel();
  if (model) {
    return (
      <>
        <Instances
          geometry={model.boltGeo}
          material={MAT.chrome}
          limit={bolts.length}
          castShadow
          receiveShadow
        >
          {bolts.map((b, i) => (
            <Instance key={i} position={b.p} rotation={b.r} />
          ))}
        </Instances>
        {/* mur model berdiri di sumbu y (rebah di meja tanpa rotasi x) */}
        <Instances
          geometry={model.nutGeo}
          material={MAT.chrome}
          limit={nuts.length}
          castShadow
          receiveShadow
        >
          {nuts.map((n, i) => (
            <Instance key={i} position={n.p} rotation={[n.r[0] - Math.PI / 2, n.r[2], 0]} />
          ))}
        </Instances>
      </>
    );
  }
  return (
    <>
      <Instances
        geometry={BOLT_HEAD}
        material={MAT.chrome}
        limit={bolts.length}
        castShadow
        receiveShadow
      >
        {bolts.map((b, i) => (
          <Instance key={i} position={b.p} rotation={b.r} />
        ))}
      </Instances>
      <Instances
        geometry={BOLT_SHAFT}
        material={MAT.metal}
        limit={bolts.length}
        castShadow
        receiveShadow
      >
        {bolts.map((b, i) => (
          <Instance key={i} position={b.p} rotation={b.r} />
        ))}
      </Instances>
      <Instances geometry={NUT} material={MAT.chrome} limit={nuts.length} castShadow receiveShadow>
        {nuts.map((n, i) => (
          <Instance key={i} position={n.p} rotation={n.r} />
        ))}
      </Instances>
    </>
  );
}

/** Baut dan mur yang berserakan di meja. */
export function ScatteredHardware() {
  const { bolts, nuts } = useMemo(() => {
    const r = seeded(42);
    const rnd = (a: number, b: number) => a + r() * (b - a);
    return {
      bolts: Array.from({ length: 6 }, (): Placement => ({
        p: [rnd(1.6, 3.3), 0.07, rnd(-0.1, 0.9)],
        r: [Math.PI / 2, 0, rnd(0, 6)],
      })),
      nuts: Array.from({ length: 5 }, (): Placement => ({
        p: [rnd(-3.8, -2.6), 0.022, rnd(1.0, 2.2)],
        r: [Math.PI / 2, 0, rnd(0, 6)],
      })),
    };
  }, []);
  return <Hardware bolts={bolts} nuts={nuts} />;
}

/* ---------- wadah organizer ---------- */

export function Organizer() {
  const model = usePropsModel();
  const box = useMemo(() => model?.get("organizer"), [model]);
  const W = 1.9;
  const D = 1.25;
  const H = 0.42;
  const T = 0.045;
  const inside = useMemo(() => {
    const r = seeded(9);
    const rnd = (a: number, b: number) => a + r() * (b - a);
    return {
      bolts: Array.from({ length: 9 }, (): Placement => ({
        p: [rnd(0.05, 0.85), 0.06 + rnd(0, 0.08), rnd(-0.5, -0.1)],
        r: [Math.PI / 2 + rnd(-0.3, 0.3), 0, rnd(0, 6)],
      })),
      nuts: Array.from({ length: 8 }, (): Placement => ({
        p: [rnd(0.05, 0.85), 0.07 + rnd(0, 0.05), rnd(0.12, 0.5)],
        r: [Math.PI / 2, 0, rnd(0, 6)],
      })),
    };
  }, []);

  const wall = (args: [number, number, number], pos: [number, number, number], key: string) => (
    <mesh key={key} material={MAT.plastic} position={pos}>
      <boxGeometry args={args} />
    </mesh>
  );

  return (
    <group position={[3.15, 0, -1.15]} rotation-y={-0.12}>
      {box ? (
        <primitive object={box} />
      ) : (
        <>
          {wall([W, T, D], [0, T / 2, 0], "floor")}
          {wall([W, H, T], [0, H / 2, D / 2], "front")}
          {wall([W, H, T], [0, H / 2, -D / 2], "back")}
          {wall([T, H, D], [-W / 2, H / 2, 0], "left")}
          {wall([T, H, D], [W / 2, H / 2, 0], "right")}
          {wall([T, H * 0.85, D], [-0.15, H * 0.42, 0], "div1")}
          {wall([W / 2 + 0.15, H * 0.85, T], [0.45, H * 0.42, 0], "div2")}
        </>
      )}
      {(
        [
          ["#d94f2b", -0.75, -0.3, 0.12],
          ["#2b2e33", -0.5, -0.1, -0.08],
          ["#e6e6e3", -0.65, 0.25, 0.15],
          ["#3f6fd9", -0.4, 0.35, -0.12],
        ] as const
      ).map(([c, x, z, t], i) => (
        <group key={i} position={[x, 0.05, z]} rotation={[t * 0.7, 0, t]}>
          <group rotation-x={Math.PI} position-y={1.12}>
            <Screwdriver color={c} len={0.9} />
          </group>
        </group>
      ))}
      <Hardware bolts={inside.bolts} nuts={inside.nuts} />
    </group>
  );
}

/* ---------- PCB kecil ---------- */

// di area terbuka depan dudukan solder, tidak tertutup baris keycap dari sudut kamera
const PCB_POS = PCB_SPOT;
const PCB_SCALE = 1.3;
const PCB_ROT = 0.25;

/** LED kecil di PCB yang berkedip seperti papan yang sedang menyala. */
function PcbLed() {
  const mat = useMemo(() => glowMat("#4dff7a", 4), []);
  useFrame(({ clock }) => {
    const on = Math.sin(clock.elapsedTime * 4.2) > 0;
    mat.color.set("#4dff7a").multiplyScalar(on ? 4 : 0.2);
  });
  return (
    <mesh material={mat} position={[0.38, 0.03, -0.2]}>
      <boxGeometry args={[0.04, 0.02, 0.03]} />
    </mesh>
  );
}

export function Pcb() {
  const model = usePropsModel();
  const pcb = useMemo(() => model?.get("pcb"), [model]);
  if (pcb)
    return (
      <group position={[PCB_POS.x, 0.035, PCB_POS.z]} rotation-y={PCB_ROT} scale={PCB_SCALE}>
        <primitive object={pcb} />
        <PcbLed />
      </group>
    );
  return (
    <group position={[PCB_POS.x, 0.035, PCB_POS.z]} rotation-y={PCB_ROT} scale={PCB_SCALE}>
      <PcbLed />
      <mesh material={MAT.pcb}>
        <boxGeometry args={[1.05, 0.035, 0.7]} />
      </mesh>
      <mesh material={MAT.chip} position={[-0.2, 0.04, 0]}>
        <boxGeometry args={[0.34, 0.06, 0.34]} />
      </mesh>
      <mesh material={MAT.chip} position={[0.25, 0.035, -0.18]}>
        <boxGeometry args={[0.16, 0.05, 0.1]} />
      </mesh>
      {Array.from({ length: 8 }, (_, i) => (
        <mesh key={i} material={MAT.brass} position={[-0.4 + i * 0.07, 0.07, 0.29]}>
          <boxGeometry args={[0.025, 0.12, 0.025]} />
        </mesh>
      ))}
      <mesh material={MAT.capacitor} position={[0.3, 0.08, 0.12]}>
        <cylinderGeometry args={[0.06, 0.06, 0.14, 20]} />
      </mesh>
      <mesh material={MAT.chrome} position={[0.3, 0.152, 0.12]}>
        <cylinderGeometry args={[0.058, 0.058, 0.005, 20]} />
      </mesh>
    </group>
  );
}
