import { RoundedBox } from "@react-three/drei";
import { useFrame } from "@react-three/fiber";
import { useLayoutEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { MAT } from "../materials";
import { canvasTexture } from "../textures";

/** Posisi multimeter di meja: sisi kanan, di antara organizer dan obeng biru. */
const POS: [number, number, number] = [3.9, 0, 0.75];
const ROT_Y = -0.3;

const MAT_MM = {
  holster: new THREE.MeshPhysicalMaterial({
    color: "#e8b417",
    roughness: 0.62,
    clearcoat: 0.15,
  }),
  face: new THREE.MeshStandardMaterial({ color: "#26282c", roughness: 0.5 }),
  bezel: new THREE.MeshStandardMaterial({ color: "#111214", roughness: 0.4 }),
  dial: new THREE.MeshPhysicalMaterial({ color: "#1a1b1e", roughness: 0.35, clearcoat: 0.5 }),
  marker: new THREE.MeshStandardMaterial({ color: "#f2f2ee", roughness: 0.4 }),
  red: new THREE.MeshPhysicalMaterial({ color: "#c8231e", roughness: 0.4, clearcoat: 0.4 }),
  black: new THREE.MeshPhysicalMaterial({ color: "#151618", roughness: 0.4, clearcoat: 0.4 }),
  button: new THREE.MeshStandardMaterial({ color: "#3a3d42", roughness: 0.5 }),
  buttonBlue: new THREE.MeshStandardMaterial({ color: "#2d5fa8", roughness: 0.5 }),
};

/** LCD multimeter: latar abu-kehijauan, angka segmen gelap. */
function drawLcd(g: CanvasRenderingContext2D, value: number) {
  const W = 256;
  const H = 128;
  g.fillStyle = "#9fb09a";
  g.fillRect(0, 0, W, H);
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, "rgba(255,255,255,0.18)");
  grad.addColorStop(1, "rgba(0,0,0,0.12)");
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  g.fillStyle = "#1d241c";
  g.font = '700 66px "JetBrains Mono Variable", monospace';
  g.textBaseline = "middle";
  g.textAlign = "right";
  g.fillText(value.toFixed(2), 200, 70);
  g.font = '700 26px "JetBrains Mono Variable", monospace';
  g.textAlign = "left";
  g.fillText("v", 208, 84);
  g.font = '600 15px "JetBrains Mono Variable", monospace';
  g.fillText("dc", 14, 22);
  g.fillText("auto", 54, 22);
}

/** Satu probe: gagang berwarna, pelindung jari, ujung logam. Arah sumbu +y. */
function Probe({ mat }: { mat: THREE.Material }) {
  return (
    <group>
      <mesh material={mat} position-y={0.18}>
        <cylinderGeometry args={[0.032, 0.036, 0.36, 18]} />
      </mesh>
      <mesh material={mat} position-y={0.38}>
        <cylinderGeometry args={[0.055, 0.055, 0.025, 20]} />
      </mesh>
      <mesh material={mat} position-y={0.43}>
        <cylinderGeometry args={[0.018, 0.03, 0.08, 16]} />
      </mesh>
      <mesh material={MAT.chrome} position-y={0.52}>
        <cylinderGeometry args={[0.004, 0.009, 0.12, 10]} />
      </mesh>
    </group>
  );
}

/** Kabel probe dari colokan ke ekor probe, sedikit melengkung di atas meja. */
function Lead({ from, to, mat }: { from: THREE.Vector3; to: THREE.Vector3; mat: THREE.Material }) {
  const ref = useRef<THREE.Mesh>(null!);
  useLayoutEffect(() => {
    const mid1 = new THREE.Vector3().lerpVectors(from, to, 0.33).setY(0.03);
    const mid2 = new THREE.Vector3().lerpVectors(from, to, 0.7).setY(0.02);
    mid1.x += 0.25;
    mid2.x -= 0.15;
    const curve = new THREE.CatmullRomCurve3([from, mid1, mid2, to]);
    ref.current.geometry.dispose();
    ref.current.geometry = new THREE.TubeGeometry(curve, 60, 0.018, 8, false);
  }, [from, to]);
  return (
    <mesh ref={ref} material={mat}>
      <bufferGeometry />
    </mesh>
  );
}

export function Multimeter() {
  const { tex, lcd } = useMemo(() => {
    const t = canvasTexture(256, 128, (g) => drawLcd(g, 4.98));
    return {
      tex: t,
      lcd: new THREE.MeshStandardMaterial({ map: t, roughness: 0.25, metalness: 0 }),
    };
  }, []);
  const state = useRef({ acc: 0 });

  // angka berubah pelan seperti sedang mengukur tegangan baterai 5 V
  useFrame(({ clock }, delta) => {
    const s = state.current;
    s.acc += delta;
    if (s.acc < 0.7) return;
    s.acc = 0;
    const t = clock.elapsedTime;
    const v = 4.98 + Math.sin(t * 0.7) * 0.02 + Math.sin(t * 2.9) * 0.01;
    drawLcd(tex.image.getContext("2d")!, v);
    tex.needsUpdate = true;
  });

  // ujung kabel dalam koordinat lokal multimeter
  const jacks = useMemo(
    () => ({
      com: new THREE.Vector3(-0.12, 0.17, 0.5),
      v: new THREE.Vector3(0.12, 0.17, 0.5),
      blackTail: new THREE.Vector3(0.75, 0.035, 0.95),
      redTail: new THREE.Vector3(0.45, 0.035, 1.15),
    }),
    [],
  );

  return (
    <group position={POS} rotation-y={ROT_Y}>
      {/* bodi dengan holster karet kuning, sedikit miring di atas penyangga */}
      <group rotation-x={-0.08} position-y={0.02}>
        <RoundedBox
          args={[0.72, 0.16, 1.3]}
          radius={0.06}
          smoothness={4}
          position-y={0.08}
          material={MAT_MM.holster}
        />
        <RoundedBox
          args={[0.6, 0.03, 1.16]}
          radius={0.02}
          smoothness={3}
          position-y={0.16}
          material={MAT_MM.face}
        />
        {/* LCD dengan bingkai */}
        <RoundedBox
          args={[0.5, 0.012, 0.3]}
          radius={0.01}
          smoothness={2}
          position={[0, 0.178, -0.33]}
          material={MAT_MM.bezel}
        />
        <mesh material={lcd} rotation-x={-Math.PI / 2} position={[0, 0.186, -0.33]}>
          <planeGeometry args={[0.44, 0.22]} />
        </mesh>
        {/* tombol fungsi */}
        {[-0.18, -0.06, 0.06, 0.18].map((x, i) => (
          <RoundedBox
            key={x}
            args={[0.09, 0.02, 0.05]}
            radius={0.008}
            smoothness={2}
            position={[x, 0.182, -0.12]}
            material={i === 0 ? MAT_MM.buttonBlue : MAT_MM.button}
          />
        ))}
        {/* selector putar */}
        <mesh material={MAT_MM.bezel} position={[0, 0.18, 0.15]}>
          <cylinderGeometry args={[0.17, 0.17, 0.01, 40]} />
        </mesh>
        <mesh material={MAT_MM.dial} position={[0, 0.2, 0.15]}>
          <cylinderGeometry args={[0.13, 0.14, 0.05, 40]} />
        </mesh>
        <group position={[0, 0.226, 0.15]} rotation-y={0.6}>
          <RoundedBox
            args={[0.05, 0.03, 0.24]}
            radius={0.012}
            smoothness={2}
            material={MAT_MM.dial}
          />
          <mesh material={MAT_MM.marker} position={[0, 0.016, -0.09]}>
            <boxGeometry args={[0.012, 0.004, 0.05]} />
          </mesh>
        </group>
        {/* colokan probe: COM hitam, V merah */}
        {(
          [
            [-0.12, MAT_MM.black],
            [0.12, MAT_MM.red],
          ] as const
        ).map(([x, mat]) => (
          <group key={x} position={[x, 0.17, 0.46]}>
            <mesh material={mat}>
              <cylinderGeometry args={[0.04, 0.04, 0.03, 20]} />
            </mesh>
            <mesh material={MAT.hole} position-y={0.012}>
              <cylinderGeometry args={[0.018, 0.018, 0.012, 14]} />
            </mesh>
            {/* steker kabel tertancap */}
            <mesh material={mat} position={[0, 0.05, 0.02]} rotation-x={0.5}>
              <cylinderGeometry args={[0.022, 0.026, 0.09, 14]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* probe tergeletak di meja */}
      <group position={[0.75, 0.035, 0.95]} rotation={[0, -0.6, Math.PI / 2]}>
        <Probe mat={MAT_MM.black} />
      </group>
      <group position={[0.45, 0.035, 1.15]} rotation={[0, -0.2, Math.PI / 2]}>
        <Probe mat={MAT_MM.red} />
      </group>
      <Lead from={jacks.com} to={jacks.blackTail} mat={MAT_MM.black} />
      <Lead from={jacks.v} to={jacks.redTail} mat={MAT_MM.red} />
    </group>
  );
}
