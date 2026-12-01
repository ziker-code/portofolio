import type * as React from "react";
import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MAT, glowMat } from "../materials";
import { dotTexture, drawStationDisplay, stationDisplayTexture } from "../textures";
import { usePropsModel } from "./propsModel";

class Helix extends THREE.Curve<THREE.Vector3> {
  constructor() {
    super();
  }
  getPoint(t: number, o = new THREE.Vector3()) {
    const a = t * Math.PI * 2 * 7;
    const r = 0.09 + t * 0.06;
    return o.set(Math.cos(a) * r, t * 0.75, Math.sin(a) * r);
  }
}

const GEO = {
  coil: new THREE.TubeGeometry(new Helix(), 300, 0.011, 6, false),
  ironTip: new THREE.ConeGeometry(0.018, 0.14, 12),
  ironShaft: new THREE.CylinderGeometry(0.03, 0.03, 0.5, 16),
  ironCollar: new THREE.CylinderGeometry(0.055, 0.045, 0.1, 20),
  ironGrip: new THREE.CylinderGeometry(0.07, 0.06, 0.55, 24),
  ironTail: new THREE.CylinderGeometry(0.03, 0.05, 0.14, 16),
};
const IRON_COLLAR = new THREE.MeshStandardMaterial({ color: "#f08a4b", roughness: 0.5 });

/** Asap tipis dari ujung solder. */
function Smoke({ origin }: { origin: THREE.Vector3 }) {
  const dot = useMemo(() => dotTexture(), []);
  const sprites = useRef<THREE.Sprite[]>([]);
  useFrame(({ clock }) => {
    const sec = clock.elapsedTime;
    sprites.current.forEach((s, i) => {
      const ph = (sec * 0.22 + i / sprites.current.length) % 1;
      s.position.set(
        origin.x + Math.sin(ph * 6 + i) * 0.08,
        origin.y + 0.1 + ph * 1.1,
        origin.z + Math.cos(ph * 5 + i) * 0.05,
      );
      s.scale.setScalar(0.12 + ph * 0.45);
      (s.material as THREE.SpriteMaterial).opacity = Math.sin(ph * Math.PI) * 0.14;
    });
  });
  return (
    <>
      {Array.from({ length: 6 }, (_, i) => (
        <sprite
          key={i}
          ref={(s) => {
            if (s) sprites.current[i] = s;
          }}
        >
          <spriteMaterial map={dot} color="#d9dde2" transparent opacity={0} depthWrite={false} />
        </sprite>
      ))}
    </>
  );
}

export function SolderStation() {
  const display = useMemo(() => stationDisplayTexture(), []);
  const ledGreen = useMemo(() => glowMat("#5cff8a", 4), []);
  const live = useLive(display);
  const station = useRef<THREE.Group>(null!);
  const iron = useRef<THREE.Group>(null);
  const cable = useRef<THREE.Mesh>(null!);
  const tip = useMemo(() => new THREE.Vector3(), []);
  const model = usePropsModel();
  const m = useMemo(
    () =>
      model && {
        station: model.get("station"),
        holder: model.get("holder"),
        spool: model.get("spool"),
      },
    [model],
  );

  // kabel dari station ke ekor solder: dihitung setelah posisi dunia diketahui
  useLayoutEffect(() => {
    station.current.updateWorldMatrix(true, true);
    const ironNode = m ? m.holder.getObjectByName("iron") : iron.current;
    if (!ironNode) return;
    ironNode.updateWorldMatrix(true, false);
    const tail = ironNode.localToWorld(new THREE.Vector3(0, 1.38, 0));
    tip.copy(ironNode.localToWorld(new THREE.Vector3(0, 0.02, 0)));
    const start = station.current.localToWorld(new THREE.Vector3(0.45, 0.15, -0.42));
    const curve = new THREE.CatmullRomCurve3([
      start,
      new THREE.Vector3(start.x + 0.3, 0.04, start.z - 0.5),
      new THREE.Vector3(-2.6, 0.04, -1.9),
      new THREE.Vector3(tail.x - 0.1, 0.5, tail.z + 0.1),
      tail,
    ]);
    cable.current.geometry.dispose();
    cable.current.geometry = new THREE.TubeGeometry(curve, 96, 0.025, 10, false);
  }, [tip, m]);

  return (
    <>
      {/* station */}
      <group ref={station} position={[-3.25, 0, -1.1]} rotation-y={0.25}>
        {m && <primitive object={m.station} />}
        {/* layar & LED di depan panel model (panel berakhir di z 0,435) */}
        <mesh position={[-0.2, 0.3, 0.438]} material={live.screen}>
          <planeGeometry args={[0.5, 0.2]} />
        </mesh>
        <mesh material={ledGreen} position={[0.3, 0.12, 0.443]}>
          <sphereGeometry args={[0.026, 14, 10]} />
        </mesh>
        <mesh material={live.heater} position={[0.4, 0.12, 0.443]}>
          <sphereGeometry args={[0.026, 14, 10]} />
        </mesh>
        {!m && <StationPrimitive ledGreen={ledGreen} />}
      </group>

      {/* dudukan solder: alas, spons, pegas spiral, solder */}
      <group position={[-2.15, 0, -1.25]}>
        {m ? <primitive object={m.holder} /> : <HolderPrimitive ironRef={iron} />}
      </group>
      <mesh ref={cable} material={MAT.rubber}>
        <bufferGeometry />
      </mesh>

      {/* gulungan timah */}
      <group position={[-1.25, 0, -0.95]}>
        {m ? <primitive object={m.spool} /> : <SpoolPrimitive />}
      </group>

      <Smoke origin={tip} />
      {/* ujung solder panas berpendar */}
      <mesh material={live.tipGlow} position={tip}>
        <sphereGeometry args={[0.022, 12, 10]} />
      </mesh>
    </>
  );
}

/**
 * Membuat station terlihat hidup: suhu naik-turun di sekitar 350°, LED pemanas
 * berkedip saat elemen sedang memanaskan, ujung solder berpendar.
 */
function useLive(display: THREE.CanvasTexture) {
  const mats = useMemo(() => {
    const screen = new THREE.MeshBasicMaterial({ map: display, toneMapped: false });
    // piksel menyala melewati ambang bloom, latar hitam tetap hitam
    screen.color.setScalar(2.4);
    return {
      screen,
      heater: glowMat("#ff5a1f", 4),
      tipGlow: glowMat("#ff8a3a", 2.5),
    };
  }, [display]);
  const state = useRef({ acc: 0, shown: 350 });

  useFrame(({ clock }, delta) => {
    const t = clock.elapsedTime;
    // siklus pemanas ±6 detik: suhu turun pelan lalu dipanaskan kembali
    const phase = (t % 6) / 6;
    const heating = phase > 0.55;
    const temp = 350 + Math.sin(phase * Math.PI * 2) * 2.4;
    mats.heater.color.set("#ff5a1f").multiplyScalar(heating && Math.sin(t * 9) > -0.2 ? 4 : 0.15);
    mats.tipGlow.color.set("#ff8a3a").multiplyScalar(2 + Math.sin(t * 2.3) * 0.5);
    const s = state.current;
    s.acc += delta;
    if (s.acc > 0.6 && Math.round(temp) !== s.shown) {
      s.acc = 0;
      s.shown = Math.round(temp);
      drawStationDisplay(display.image.getContext("2d")!, temp);
      display.needsUpdate = true;
    }
  });
  return mats;
}

function StationPrimitive({ ledGreen }: { ledGreen: THREE.Material }) {
  return (
    <>
      <RoundedBox
        args={[1.15, 0.5, 0.85]}
        radius={0.04}
        smoothness={3}
        position-y={0.25}
        material={MAT.graphite}
      />
      <mesh material={MAT.chrome} position={[0.3, 0.27, 0.45]} rotation-x={Math.PI / 2}>
        <cylinderGeometry args={[0.1, 0.1, 0.08, 32]} />
      </mesh>
      <mesh material={ledGreen} position={[0.3, 0.12, 0.43]}>
        <sphereGeometry args={[0.03, 12, 10]} />
      </mesh>
    </>
  );
}

function HolderPrimitive({ ironRef }: { ironRef: React.RefObject<THREE.Group | null> }) {
  return (
    <>
      <mesh material={MAT.graphite} position-y={0.04}>
        <cylinderGeometry args={[0.42, 0.46, 0.08, 40]} />
      </mesh>
      <mesh material={MAT.sponge} position={[0.05, 0.11, 0.18]}>
        <boxGeometry args={[0.42, 0.06, 0.3]} />
      </mesh>
      <group position={[-0.08, 0.08, -0.1]} rotation-x={0.75}>
        <mesh geometry={GEO.coil} material={MAT.chrome} />
        <mesh material={MAT.chrome}>
          <cylinderGeometry args={[0.03, 0.04, 0.12, 12]} />
        </mesh>
        <group ref={ironRef} position-y={0.08}>
          <mesh
            geometry={GEO.ironTip}
            material={MAT.chrome}
            position-y={0.07}
            rotation-x={Math.PI}
          />
          <mesh geometry={GEO.ironShaft} material={MAT.chrome} position-y={0.39} />
          <mesh geometry={GEO.ironCollar} material={IRON_COLLAR} position-y={0.68} />
          <mesh geometry={GEO.ironGrip} material={MAT.rubber} position-y={0.98} />
          <mesh geometry={GEO.ironTail} material={MAT.rubber} position-y={1.31} />
        </group>
      </group>
    </>
  );
}

function SpoolPrimitive() {
  return (
    <>
      <mesh material={MAT.rubber} position-y={0.025}>
        <cylinderGeometry args={[0.22, 0.22, 0.05, 32]} />
      </mesh>
      <mesh material={MAT.solderWire} position-y={0.14}>
        <cylinderGeometry args={[0.17, 0.17, 0.18, 32]} />
      </mesh>
      <mesh material={MAT.rubber} position-y={0.255}>
        <cylinderGeometry args={[0.22, 0.22, 0.05, 32]} />
      </mesh>
    </>
  );
}
