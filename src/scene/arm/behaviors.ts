/**
 * Otak lengan robot: state machine + animasi idle. Fungsi murni tanpa React/three.js.
 * Dipanggil sekali per frame oleh scene; scene lalu menghaluskan pose dan menjalankan IK.
 */
import type { Vec3 } from "./ik";

export type ArmState = "follow" | "press" | "bye" | "idle" | "sleep" | "wake";

export type KeyTarget = { id: string; label: string; x: number; z: number };

/** posisi PCB di meja (sasaran animasi "checking the solder") */
export const PCB_SPOT = { x: -1.5, z: -0.2 } as const;

/** tinggi permukaan atas keycap */
export const KEY_TOP = 0.47;
/** batas waktu (detik) */
export const IDLE_AFTER = 3;
export const SLEEP_AFTER = 20;
export const SLEEP_AFTER_PAGE = 40;
/**
 * Fase tekan tombol (detik). Lama mendekat bergantung jarak ujung lengan ke tombol:
 * kalau lengan sudah melayang di atas tombol (hover), ia langsung menekan.
 */
export type PressTiming = { approach: number; down: number; fire: number; end: number };
export function pressTiming(distance: number): PressTiming {
  const approach = Math.min(0.4, Math.max(0.05, distance * 0.12));
  return { approach, down: approach + 0.16, fire: approach + 0.08, end: approach + 0.42 };
}
/** tombol dianggap amblas selama fase ini */
export function isKeyDown(t: number, p: PressTiming) {
  return t > p.approach * 0.8 && t < p.down + 0.08;
}

export type Pose = {
  goal: Vec3;
  pitch: number;
  twist: number;
  /** 0 = jari rapat, 1 = terbuka lebar */
  grip: number;
  /** kecepatan lerp eksponensial ke goal */
  k: number;
  /** kecerahan LED 0..1 */
  led: number;
};

export type Input = {
  /** titik bidik kursor (sudah di atas meja atau di atas tombol) */
  aim: Vec3;
  hovering: boolean;
  pageOpen: boolean;
  /** amplitudo animasi; 0,4 saat prefers-reduced-motion */
  amp: number;
  /** waktu absolut (detik) untuk gerak halus */
  time: number;
};

export type ArmEvent = { type: "pressed"; id: string } | { type: "state"; state: ArmState };

type IdleAnim = {
  name: string;
  dur: number;
  f: (t: number, amp: number) => Omit<Pose, "k" | "led">;
};

export const IDLE_ANIMS: readonly IdleAnim[] = [
  {
    name: "looking around",
    dur: 5,
    f: (t, A) => ({
      goal: { x: Math.sin(t * 0.9) * 2.0 * A, y: 1.7 + 0.2 * Math.sin(t * 2), z: 0.9 },
      pitch: Math.sin(t * 1.7) * 0.4 * A,
      twist: Math.sin(t * 3) * 0.9 * A,
      grip: 0.4,
    }),
  },
  {
    name: "tapping the desk",
    dur: 4,
    f: (t, A) => ({
      goal: { x: 1.0, y: 0.1 + 0.5 * Math.abs(Math.sin(t * 5)) * A, z: 0.5 },
      pitch: 0,
      twist: 0,
      grip: 0.1,
    }),
  },
  {
    name: "waving",
    dur: 4.5,
    f: (t, A) => ({
      goal: { x: 1.6, y: 2.5, z: 0.5 },
      pitch: Math.sin(t * 8) * 0.6 * A,
      twist: 0.3,
      grip: 0.5 + 0.5 * Math.sin(t * 8),
    }),
  },
  {
    name: "stretching",
    dur: 5,
    f: (t, A) => ({
      goal: { x: Math.sin(t * 0.6) * 0.6, y: 2.9 - Math.max(0, Math.sin(t * 1.2)) * 0.4, z: 0.4 },
      pitch: Math.sin(t * 1.2) * 0.5 * A,
      twist: t * 0.6 * A,
      grip: 1,
    }),
  },
  {
    name: "checking the solder",
    dur: 4.5,
    f: (t, A) => ({
      goal: {
        x: PCB_SPOT.x + Math.sin(t * 1.5) * 0.25 * A,
        y: 0.55 + Math.sin(t * 3) * 0.08,
        z: PCB_SPOT.z,
      },
      pitch: 0.25,
      twist: Math.sin(t * 2) * 0.5 * A,
      grip: 0.2,
    }),
  },
];
const WAVE = IDLE_ANIMS[2]!;

export type Brain = {
  state: ArmState;
  /** detik sejak masuk state ini */
  t: number;
  /** detik sejak kursor terakhir bergerak */
  still: number;
  idle: number;
  press: KeyTarget | null;
  pressTiming: PressTiming;
  pressFired: boolean;
  waved: boolean;
  rand: () => number;
};

export function createBrain(rand: () => number = Math.random): Brain {
  return {
    state: "follow",
    t: 0,
    still: 0,
    idle: -1,
    press: null,
    pressTiming: pressTiming(1),
    pressFired: false,
    waved: false,
    rand,
  };
}

function enter(b: Brain, s: ArmState, events: ArmEvent[]) {
  b.state = s;
  b.t = 0;
  if (s === "idle") {
    // pilih animasi acak yang tidak sama dengan sebelumnya
    const n = IDLE_ANIMS.length;
    const pick = Math.floor(b.rand() * (n - 1));
    b.idle = b.idle < 0 ? Math.floor(b.rand() * n) : (b.idle + 1 + pick) % n;
  }
  events.push({ type: "state", state: s });
}

/** Kursor bergerak: reset hitungan diam dan bangunkan lengan bila perlu. */
export function notifyMove(b: Brain): ArmEvent[] {
  const events: ArmEvent[] = [];
  b.still = 0;
  if (b.state === "idle" || b.state === "sleep") enter(b, "wake", events);
  return events;
}

/** Lambaian konfirmasi (mis. pesan terkirim). Diabaikan saat sedang menekan tombol. */
export function wave(b: Brain): ArmEvent[] {
  const events: ArmEvent[] = [];
  if (b.state !== "press") enter(b, "bye", events);
  return events;
}

/** Pengunjung kembali ke meja: lengan "kaget" sebentar lalu mengikuti kursor. */
export function startle(b: Brain): ArmEvent[] {
  const events: ArmEvent[] = [];
  b.still = 0;
  if (b.state !== "press") enter(b, "wake", events);
  return events;
}

/**
 * Minta lengan menekan tombol. `fire: false` berarti tombol hanya ditekan sebagai
 * animasi (mis. pindah tab saat halaman sudah terbuka). Diabaikan bila sedang menekan.
 */
export function requestPress(b: Brain, key: KeyTarget, fire = true, distance = 3): ArmEvent[] {
  const events: ArmEvent[] = [];
  if (b.state === "press") return events;
  b.press = key;
  b.pressTiming = pressTiming(distance);
  b.pressFired = !fire;
  b.still = 0;
  enter(b, "press", events);
  return events;
}

export function statusText(b: Brain): string {
  switch (b.state) {
    case "follow":
      return "following your cursor";
    case "press":
      return `pressing "${b.press?.label ?? ""}"`;
    case "bye":
      return "bye!";
    case "idle":
      return `idle: ${IDLE_ANIMS[b.idle]?.name ?? ""}`;
    case "sleep":
      return "sleeping… move your cursor";
    case "wake":
      return "startled!";
  }
}

export function step(b: Brain, inp: Input, dt: number): { pose: Pose; events: ArmEvent[] } {
  const events: ArmEvent[] = [];
  b.t += dt;
  b.still += dt;
  if (!inp.pageOpen) b.waved = false;

  const pose: Pose = {
    goal: { ...inp.aim },
    pitch: 0,
    twist: 0,
    grip: inp.hovering ? 0.1 : 0.45,
    k: 6,
    led: 1,
  };
  const A = inp.amp;

  switch (b.state) {
    case "follow": {
      pose.goal.y += Math.sin(inp.time / 0.6) * 0.03 * A;
      if (b.still > IDLE_AFTER) enter(b, "idle", events);
      break;
    }
    case "press": {
      const key = b.press!;
      const P = b.pressTiming;
      pose.k = 14;
      pose.grip = 0.05;
      if (b.t < P.approach) pose.goal = { x: key.x, y: KEY_TOP + 0.35, z: key.z };
      else if (b.t < P.down) {
        pose.goal = { x: key.x, y: KEY_TOP - 0.06, z: key.z };
        pose.k = 28;
      } else {
        pose.goal = { x: key.x, y: KEY_TOP + 0.7, z: key.z };
        pose.k = 12;
      }
      if (b.t > P.fire && !b.pressFired) {
        b.pressFired = true;
        events.push({ type: "pressed", id: key.id });
      }
      if (b.t > P.end) {
        if (inp.pageOpen && !b.waved) {
          b.waved = true;
          enter(b, "bye", events);
        } else {
          // halaman terbuka: langsung boleh idle; di meja: tunggu kursor diam lagi
          b.still = inp.pageOpen ? IDLE_AFTER : 0;
          enter(b, "follow", events);
        }
      }
      break;
    }
    case "bye": {
      Object.assign(pose, WAVE.f(b.t, A));
      pose.k = 5;
      if (b.t > 2.4) {
        b.still = IDLE_AFTER;
        enter(b, "follow", events);
      }
      break;
    }
    case "idle": {
      const anim = IDLE_ANIMS[b.idle]!;
      Object.assign(pose, anim.f(b.t, A));
      pose.k = 3;
      if (b.still > (inp.pageOpen ? SLEEP_AFTER_PAGE : SLEEP_AFTER)) enter(b, "sleep", events);
      else if (b.t > anim.dur) enter(b, "idle", events);
      break;
    }
    case "sleep": {
      pose.goal = { x: 0.9, y: 0.25, z: -0.2 };
      pose.k = 1.2;
      pose.pitch = 0.55;
      pose.twist = 0.2;
      pose.grip = 0;
      pose.led = 0.25 + 0.2 * Math.sin(inp.time / 0.9);
      break;
    }
    case "wake": {
      const s = Math.max(0, 1 - b.t / 0.6);
      pose.goal = { x: inp.aim.x * 0.5, y: 2.0, z: inp.aim.z * 0.5 };
      pose.k = 9;
      pose.twist = Math.sin(b.t * 40) * 0.35 * s * A;
      pose.grip = 1;
      if (b.t > 0.6) enter(b, "follow", events);
      break;
    }
  }
  return { pose, events };
}
