import { useFrame } from "@react-three/fiber";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { SECTIONS } from "~/content/site";
import { damp } from "~/lib/math";
import { useWorld } from "~/store/useWorld";
import { COLORS } from "../materials";
import { KEYS } from "../MenuKeys";
import { ModelBoundary } from "../ModelBoundary";
import { runtime } from "../runtime";
import { zTexture } from "../textures";
import {
  createBrain,
  notifyMove,
  isKeyDown,
  KEY_TOP,
  requestPress,
  startle,
  statusText,
  wave,
  step,
  type ArmEvent,
} from "./behaviors";
import { solveIK } from "./ik";
import ModelArm from "./ModelArm";
import PrimitiveArm from "./PrimitiveArm";
import type { Rig } from "./rig";

export default function RobotArm({ reducedMotion }: { reducedMotion: boolean }) {
  // node sendi; diisi oleh model Blender, atau geometri primitif selama/bila gagal dimuat
  const rig: Rig = {
    turret: useRef<THREE.Group>(null),
    shoulder: useRef<THREE.Group>(null),
    elbow: useRef<THREE.Group>(null),
    wrist: useRef<THREE.Group>(null),
    hand: useRef<THREE.Group>(null),
    fingerL: useRef<THREE.Group>(null),
    fingerR: useRef<THREE.Group>(null),
  };
  const zs = useRef<THREE.Sprite[]>([]);

  const brain = useMemo(() => createBrain(), []);
  const smooth = useMemo(
    () => ({
      tip: new THREE.Vector3(1.6, 0.75, 0.5),
      pitch: 0,
      twist: 0,
      grip: 0.4,
      led: 1,
      moves: 0,
    }),
    [],
  );
  const ledMat = useMemo(() => new THREE.MeshBasicMaterial({ toneMapped: false }), []);
  const ledColor = useMemo(() => new THREE.Color(), []);
  const zTex = useMemo(() => zTexture(), []);
  const tmp = useMemo(() => new THREE.Vector3(), []);

  const handle = (events: ArmEvent[]) => {
    const s = useWorld.getState();
    for (const e of events) {
      if (e.type === "state") s.setStatus(statusText(brain));
      if (e.type === "pressed") {
        const sec = SECTIONS.find((x) => x.id === e.id);
        if (sec) {
          s.setActive(sec.id);
          s.onPressed?.(sec.id);
        }
      }
    }
  };

  // lengan siap menerima permintaan tekan (sebelum ini, tombol HTML membuka halaman langsung)
  useEffect(() => {
    useWorld.getState().setSceneReady(true);
    return () => useWorld.getState().setSceneReady(false);
  }, []);

  // pegangan debug saat development (dipakai untuk uji siklus di browser)
  useEffect(() => {
    if (import.meta.env.DEV) Object.assign(window, { __ziker: { brain, runtime } });
  }, [brain]);

  // halaman dibuka → lupakan hover; kembali ke meja → lengan kaget sebentar
  useEffect(
    () =>
      useWorld.subscribe((s, prev) => {
        if (s.waveRequest !== prev.waveRequest) handle(wave(brain));
        if (s.pageOpen === prev.pageOpen) return;
        runtime.hoverKey = null;
        if (!s.pageOpen) handle(startle(brain));
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [brain],
  );

  // permintaan tekan dari tombol 3D, tombol HTML, atau keyboard
  useEffect(
    () =>
      useWorld.subscribe((s, prev) => {
        const req = s.pressRequest;
        if (!req || req === prev.pressRequest) return;
        const key = KEYS.find((k) => k.id === req.id);
        if (!key) return;
        // jarak ujung lengan ke titik di atas tombol: dekat = langsung tekan
        const d = Math.hypot(
          smooth.tip.x - key.x,
          smooth.tip.y - KEY_TOP - 0.35,
          smooth.tip.z - key.z,
        );
        handle(requestPress(brain, key, req.fire, d));
      }),
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [brain],
  );

  useFrame(({ clock }, delta) => {
    // pewaktu state machine memakai waktu nyata (agar 3 s/20 s tetap tepat walau fps
    // turun); penghalusan gerak memakai delta terbatas agar tidak meloncat
    const realDt = Math.min(delta, 0.25);
    const dt = Math.min(delta, 0.05);
    if (runtime.moves !== smooth.moves) {
      smooth.moves = runtime.moves;
      handle(notifyMove(brain));
    }
    const world = useWorld.getState();
    const { pose, events } = step(
      brain,
      {
        aim: runtime.aim,
        hovering: runtime.hoverKey !== null,
        pageOpen: world.pageOpen,
        amp: reducedMotion ? 0.4 : 1,
        time: clock.elapsedTime,
      },
      realDt,
    );
    if (events.length) handle(events);

    const f = damp(pose.k, dt);
    smooth.tip.lerp(tmp.set(pose.goal.x, pose.goal.y, pose.goal.z), f);
    smooth.pitch += (pose.pitch - smooth.pitch) * f;
    smooth.twist += (pose.twist - smooth.twist) * f;
    smooth.grip += (pose.grip - smooth.grip) * Math.min(1, f * 2);
    smooth.led += (pose.led - smooth.led) * damp(5, dt);

    const q = solveIK(smooth.tip, smooth.pitch);
    const { turret, shoulder, elbow, wrist, hand, fingerL, fingerR } = rig;
    if (turret.current) turret.current.rotation.y = q.yaw;
    if (shoulder.current) shoulder.current.rotation.x = q.shoulder;
    if (elbow.current) elbow.current.rotation.x = q.elbow;
    if (wrist.current) wrist.current.rotation.x = q.wrist;
    if (hand.current) hand.current.rotation.y = smooth.twist;
    const o = 0.075 + smooth.grip * 0.12;
    if (fingerL.current) fingerL.current.position.x = -o;
    if (fingerR.current) fingerR.current.position.x = o;

    // berbagi info ke tombol & kursor
    runtime.pressing.id = brain.state === "press" ? (brain.press?.id ?? null) : null;
    runtime.pressing.t = brain.t;
    runtime.pressing.down = brain.state === "press" && isKeyDown(brain.t, brain.pressTiming);
    runtime.sleeping = brain.state === "sleep";
    runtime.still = brain.still;

    // LED base: warna halaman aktif, meredup bernapas saat tidur; >1 agar kena bloom
    const sec = SECTIONS.find((x) => x.id === world.active);
    ledColor.set(sec?.led ?? COLORS.accent);
    ledMat.color.copy(ledColor).multiplyScalar((0.3 + 0.9 * smooth.led) * 4);

    // "z" melayang dari tangan saat tidur
    hand.current?.getWorldPosition(tmp);
    const sec2 = clock.elapsedTime;
    zs.current.forEach((s, i) => {
      const ph = (sec2 * 0.45 + i / 3) % 1;
      s.position.set(tmp.x + 0.3 + ph * 0.5, tmp.y + 0.4 + ph * 1.3, tmp.z);
      s.scale.setScalar(0.25 + ph * 0.35);
      const m = s.material as THREE.SpriteMaterial;
      m.opacity += ((brain.state === "sleep" ? Math.sin(ph * Math.PI) : 0) - m.opacity) * 0.1;
    });
  });

  const primitive = <PrimitiveArm rig={rig} ledMat={ledMat} />;
  return (
    <>
      {/* bentuk primitif hanya bila model gagal dimuat; selama dimuat, World menunggu */}
      <ModelBoundary name="arm.glb" fallback={primitive}>
        <ModelArm rig={rig} ledMat={ledMat} />
      </ModelBoundary>

      {[0, 1, 2].map((i) => (
        <sprite
          key={i}
          ref={(s) => {
            if (s) zs.current[i] = s;
          }}
        >
          <spriteMaterial
            map={zTex}
            color="#cfd8ff"
            transparent
            opacity={0}
            fog={false}
            depthWrite={false}
          />
        </sprite>
      ))}
    </>
  );
}
