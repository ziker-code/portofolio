import { PerformanceMonitor, SoftShadows } from "@react-three/drei";
import { Canvas } from "@react-three/fiber";
import {
  Bloom,
  EffectComposer,
  SMAA,
  SSAO,
  ToneMapping,
  Vignette,
} from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import { useEffect, useRef, useState } from "react";
import { useWorld } from "~/store/useWorld";
import RobotArm from "./arm/RobotArm";
import CameraRig from "./CameraRig";
import Cursor from "./Cursor";
import Desk from "./Desk";
import MenuKeys from "./MenuKeys";
import Space from "./Space";
import { preloadModels } from "./models";

// unduh model bersamaan dengan kode scene, tidak menunggu komponen pertama dirender
preloadModels();

type Quality = "high" | "low";

// Prop Canvas dibuat sekali di luar komponen. Array/objek baru di setiap render membuat
// R3F mengatur ulang ukuran canvas, dan itu menghapus buffer gambar (kedip hitam).
const DPR = { high: [1, 2], low: [1, 1.5] } as const satisfies Record<string, [number, number]>;
const GL = { antialias: false, powerPreference: "high-performance", stencil: false } as const;
const CAMERA = { fov: 38, near: 0.1, far: 400, position: [0, 6, 8.2] as [number, number, number] };

const prefersLow = () =>
  matchMedia("(pointer: coarse)").matches || (navigator.hardwareConcurrency ?? 8) <= 4;

/** Efek pascaproses: AO untuk kedalaman, bloom untuk LED, tone mapping filmik. */
function Effects({ quality }: { quality: Quality }) {
  const common = [
    <Bloom
      key="bloom"
      mipmapBlur
      luminanceThreshold={1.6}
      luminanceSmoothing={0.1}
      intensity={0.7}
    />,
    <ToneMapping key="tone" mode={ToneMappingMode.ACES_FILMIC} />,
    <Vignette key="vig" offset={0.25} darkness={0.55} />,
    <SMAA key="smaa" />,
  ];
  if (quality === "low") return <EffectComposer multisampling={0}>{common}</EffectComposer>;
  return (
    <EffectComposer multisampling={0} enableNormalPass>
      <SSAO
        resolutionScale={0.5}
        samples={12}
        rings={4}
        radius={0.08}
        intensity={18}
        luminanceInfluence={0.6}
        worldDistanceThreshold={6}
        worldDistanceFalloff={1}
        worldProximityThreshold={0.6}
        worldProximityFalloff={0.3}
        color="#000000"
      />
      {common}
    </EffectComposer>
  );
}

export default function World() {
  // keputusan awal dibuat sekali; PerformanceMonitor bisa menurunkannya
  const [initial] = useState<Quality>(() => (prefersLow() ? "low" : "high"));
  const [quality, setQuality] = useState<Quality>(initial);
  // turunkan kualitas paling banyak sekali; PerformanceMonitor memanggil onDecline
  // berulang kali (tiap ±2,5 s) selama fps rendah, dan tiap render ulang tidak boleh
  // menyentuh canvas lagi
  const degraded = useRef(initial === "low");
  const degrade = () => {
    if (degraded.current) return;
    degraded.current = true;
    setQuality("low");
  };
  const [reducedMotion] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const setSceneReady = useWorld((s) => s.setSceneReady);
  useEffect(() => () => setSceneReady(false), [setSceneReady]);

  return (
    <Canvas className="stage" aria-hidden shadows flat dpr={DPR[quality]} gl={GL} camera={CAMERA}>
      <PerformanceMonitor onDecline={degrade} flipflops={3} onFallback={degrade} />
      {/* PCSS mengganti shader bayangan global, jadi hanya diputuskan sekali di awal */}
      {initial === "high" && <SoftShadows size={16} samples={10} focus={0.6} />}
      <CameraRig reducedMotion={reducedMotion} />
      <Space quality={quality} />
      <Desk />
      <MenuKeys />
      <RobotArm reducedMotion={reducedMotion} />
      <Cursor />
      <Effects quality={quality} />
    </Canvas>
  );
}
