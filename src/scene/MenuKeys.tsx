import { RoundedBox } from "@react-three/drei";
import { type ThreeEvent, useFrame, useThree } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SECTIONS, type SectionId } from "~/content/site";
import { useWorld } from "~/store/useWorld";
import { KEY_TOP } from "./arm/behaviors";
import { MAT } from "./materials";
import { runtime } from "./runtime";
import { drawKeyLabel } from "./textures";

const KEY_Y = 0.31;
const KEY_Z = 1.25;

/** Posisi tombol di meja: dipakai juga oleh lengan untuk menekan. */
export const KEYS = SECTIONS.map((s, i) => ({
  id: s.id,
  label: s.label,
  x: -2.4 + i * 1.6,
  z: KEY_Z,
}));

const CAP = new THREE.MeshPhysicalMaterial({
  color: "#d6d8db",
  roughness: 0.45,
  clearcoat: 0.4,
  clearcoatRoughness: 0.35,
});

function Key({ id, label, x }: { id: SectionId; label: string; x: number }) {
  const group = useRef<THREE.Group>(null!);
  const gl = useThree((s) => s.gl);
  const { canvas, tex, top } = useMemo(() => {
    const c = document.createElement("canvas");
    c.width = 512;
    c.height = 360;
    drawKeyLabel(c.getContext("2d")!, 512, 360, label);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    t.anisotropy = 8;
    const m = new THREE.MeshPhysicalMaterial({
      map: t,
      roughness: 0.42,
      clearcoat: 0.5,
      clearcoatRoughness: 0.3,
      emissive: new THREE.Color("#000"),
    });
    return { canvas: c, tex: t, top: m };
  }, [label]);
  const anim = useRef({ down: 0, glow: 0 });

  // gambar ulang label setelah font serif selesai dimuat
  useEffect(() => {
    let alive = true;
    document.fonts?.load('500 112px "Crimson Pro Variable"').then(() => {
      if (!alive) return;
      drawKeyLabel(canvas.getContext("2d")!, 512, 360, label);
      tex.needsUpdate = true;
    });
    return () => {
      alive = false;
    };
  }, [canvas, tex, label]);

  useFrame((_, delta) => {
    const a = anim.current;
    const p = runtime.pressing;
    const isDown = p.id === id && p.down;
    a.down += ((isDown ? 1 : 0) - a.down) * Math.min(1, (isDown ? 30 : 9) * delta);
    group.current.position.y = KEY_Y - a.down * 0.12;
    const active = useWorld.getState().active === id;
    const g = (runtime.hoverKey === id ? 0.22 : 0) + a.down * 0.4 + (active ? 0.08 : 0);
    a.glow += (g - a.glow) * Math.min(1, 12 * delta);
    top.emissive.setRGB(a.glow, a.glow * 0.55, a.glow * 0.3);
  });

  const over = (e: ThreeEvent<PointerEvent>) => {
    e.stopPropagation();
    if (useWorld.getState().pageOpen) return;
    runtime.hoverKey = id;
    runtime.aim = { x, y: KEY_TOP + 0.55, z: KEY_Z };
    runtime.hit = { x, y: KEY_TOP + 0.01, z: KEY_Z };
    runtime.moves++;
    gl.domElement.style.cursor = "pointer";
  };
  const out = () => {
    if (runtime.hoverKey === id) runtime.hoverKey = null;
    gl.domElement.style.cursor = "";
  };

  return (
    <group
      ref={group}
      position={[x, KEY_Y, KEY_Z]}
      onPointerOver={over}
      onPointerMove={over}
      onPointerOut={out}
      // pointerdown, bukan click: lengan bereaksi saat tombol mouse ditekan, bukan dilepas
      onPointerDown={(e) => {
        e.stopPropagation();
        if (!useWorld.getState().pageOpen) useWorld.getState().pressKey(id);
      }}
    >
      <RoundedBox
        args={[1.4, 0.32, 0.98]}
        radius={0.06}
        smoothness={4}
        material={CAP}
        castShadow
        receiveShadow
      />
      {/* permukaan atas berlabel */}
      <mesh rotation-x={-Math.PI / 2} position-y={0.1605} material={top} receiveShadow>
        <planeGeometry args={[1.28, 0.86]} />
      </mesh>
    </group>
  );
}

export default function MenuKeys() {
  return (
    <group>
      {/* baki grafit */}
      <RoundedBox
        args={[6.6, 0.15, 1.45]}
        radius={0.05}
        smoothness={3}
        position={[0, 0.075, KEY_Z]}
        material={MAT.graphite}
        castShadow
        receiveShadow
      />
      {KEYS.map((k) => (
        <Key key={k.id} {...k} />
      ))}
    </group>
  );
}
