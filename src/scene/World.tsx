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
import { useEffect, useState } from "react";
import { useWorld } from "~/store/useWorld";
import RobotArm from "./arm/RobotArm";
import CameraRig from "./CameraRig";
import Cursor from "./Cursor";
import Desk from "./Desk";
import MenuKeys from "./MenuKeys";
import Space from "./Space";

type Quality = "high" | "low";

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
        samples={16}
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
  const [reducedMotion] = useState(() => matchMedia("(prefers-reduced-motion: reduce)").matches);
  const setSceneReady = useWorld((s) => s.setSceneReady);
  useEffect(() => () => setSceneReady(false), [setSceneReady]);

  return (
    <Canvas
      className="stage"
      aria-hidden
      shadows
      flat
      dpr={quality === "high" ? [1, 2] : [1, 1.5]}
      gl={{ antialias: false, powerPreference: "high-performance", stencil: false }}
      camera={{ fov: 38, near: 0.1, far: 400, position: [0, 6, 8.2] }}
      onCreated={() => setSceneReady(true)}
    >
      <PerformanceMonitor
        onDecline={() => setQuality("low")}
        flipflops={3}
        onFallback={() => setQuality("low")}
      />
      {/* PCSS mengganti shader bayangan global, jadi hanya diputuskan sekali di awal */}
      {initial === "high" && <SoftShadows size={18} samples={12} focus={0.6} />}
      <CameraRig />
      <Space quality={quality} />
      <Desk />
      <MenuKeys />
      <RobotArm reducedMotion={reducedMotion} />
      <Cursor />
      <Effects quality={quality} />
    </Canvas>
  );
}
