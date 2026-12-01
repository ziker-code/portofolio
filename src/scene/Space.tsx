import { Environment, Lightformer } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef, useState } from "react";
import * as THREE from "three";
import { dotTexture, floorTexture } from "./textures";

export const FLOOR_Y = -4;

function makeStars(n: number, rMin: number, rMax: number, rand: () => number) {
  const p = new Float32Array(n * 3);
  for (let i = 0; i < n; i++) {
    const u = rand() * 2 - 1;
    const a = rand() * Math.PI * 2;
    const r = rMin + rand() * (rMax - rMin);
    const s = Math.sqrt(1 - u * u);
    p[i * 3] = r * s * Math.cos(a);
    p[i * 3 + 1] = Math.abs(r * u) * 0.9 + 2; // hanya belahan atas, di atas lantai
    p[i * 3 + 2] = r * s * Math.sin(a);
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.BufferAttribute(p, 3));
  return g;
}

/** Tiga lapis bintang yang berputar sangat pelan; lapis besar berkelip. */
function Stars({ density }: { density: number }) {
  const group = useRef<THREE.Group>(null!);
  const { layers, dot } = useMemo(() => {
    let seed = 7;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    return {
      dot: dotTexture(),
      layers: [
        {
          geo: makeStars(Math.round(2600 * density), 90, 160, rand),
          size: 0.55,
          op: 0.75,
          color: "#ffffff",
        },
        {
          geo: makeStars(Math.round(260 * density), 80, 140, rand),
          size: 1.3,
          op: 0.9,
          color: "#ffffff",
        },
        { geo: makeStars(60, 70, 120, rand), size: 2.2, op: 0.8, color: "#cfd8ff" },
      ],
    };
  }, [density]);
  const mats = useRef<THREE.PointsMaterial[]>([]);

  useFrame(({ clock }) => {
    const t = clock.elapsedTime;
    group.current.rotation.y = t * 0.004;
    if (mats.current[1]) mats.current[1].opacity = 0.75 + Math.sin(t * 1.7) * 0.15;
    if (mats.current[2]) mats.current[2].opacity = 0.65 + Math.sin(t * 1.1 + 1) * 0.25;
  });

  return (
    <group ref={group}>
      {layers.map((l, i) => (
        <points key={i} geometry={l.geo} frustumCulled={false}>
          <pointsMaterial
            ref={(m) => {
              if (m) mats.current[i] = m;
            }}
            size={l.size}
            map={dot}
            color={l.color}
            transparent
            opacity={l.op}
            depthWrite={false}
            fog={false}
            toneMapped={false}
          />
        </points>
      ))}
    </group>
  );
}

function Floor() {
  const tex = useMemo(() => floorTexture(), []);
  return (
    <mesh rotation-x={-Math.PI / 2} position-y={FLOOR_Y} receiveShadow>
      <planeGeometry args={[80, 80]} />
      <meshStandardMaterial
        map={tex}
        color="#9a9a9a"
        transparent
        roughness={0.92}
        depthWrite={false}
      />
    </mesh>
  );
}

/**
 * Pencahayaan. Sejak three r155 lampu memakai satuan fisik, jadi intensitas di sini
 * disetel ulang (bukan disalin dari prototipe r128). `decay={0}` membuat spot tidak
 * melemah oleh jarak, seperti lampu studio yang jauh.
 */
function Lights({ shadowSize }: { shadowSize: number }) {
  const [target] = useState(() => new THREE.Object3D());
  const spot = useRef<THREE.SpotLight>(null!);
  useLayoutEffect(() => {
    target.position.set(0, 0, 0.3);
    target.updateMatrixWorld();
    spot.current.shadow.needsUpdate = true;
  }, [target]);

  return (
    <>
      <hemisphereLight args={["#c6ccd6", "#111113", 0.55]} />
      <primitive object={target} />
      <spotLight
        ref={spot}
        position={[2.5, 14, 6]}
        target={target}
        intensity={4.2}
        angle={0.6}
        penumbra={0.8}
        decay={0}
        distance={45}
        castShadow
        shadow-mapSize={[shadowSize, shadowSize]}
        shadow-camera-near={4}
        shadow-camera-far={32}
        shadow-bias={-0.0002}
        shadow-normalBias={0.02}
      />
      {/* rim kebiruan dari belakang-kiri: memisahkan siluet lengan dari langit */}
      <directionalLight position={[-8, 6, -10]} intensity={1.6} color="#8fa3ff" />
      {/* fill lemah dari depan */}
      <directionalLight position={[6, 4, 10]} intensity={0.45} />
    </>
  );
}

/**
 * Studio buatan untuk pantulan: panel-panel cahaya (tanpa file HDR) agar logam dan
 * cat lengan memantulkan bentuk lampu, bukan warna rata.
 */
function Studio() {
  return (
    <Environment resolution={256} frames={1} environmentIntensity={0.55}>
      <color attach="background" args={["#121316"]} />
      <Lightformer
        form="rect"
        intensity={3}
        position={[0, 12, 1]}
        rotation-x={Math.PI / 2}
        scale={[12, 6, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.4}
        color="#a8b4cc"
        position={[-12, 4, 2]}
        rotation-y={Math.PI / 2}
        scale={[8, 4, 1]}
      />
      <Lightformer
        form="rect"
        intensity={1.8}
        position={[12, 5, -3]}
        rotation-y={-Math.PI / 2}
        scale={[4, 8, 1]}
      />
      <Lightformer form="ring" intensity={1.2} position={[2, 3, 12]} scale={4} />
      <Lightformer
        form="rect"
        intensity={0.6}
        color="#555860"
        position={[0, 2, -12]}
        scale={[14, 3, 1]}
      />
    </Environment>
  );
}

export default function Space({ quality }: { quality: "high" | "low" }) {
  return (
    <>
      <color attach="background" args={["#08080a"]} />
      <fogExp2 attach="fog" args={["#08080a", 0.012]} />
      <Studio />
      <Lights shadowSize={quality === "high" ? 2048 : 1024} />
      <Stars density={quality === "high" ? 1 : 0.5} />
      <Floor />
    </>
  );
}
