import { describe, expect, it } from "vitest";
import {
  type Brain,
  type Input,
  IDLE_ANIMS,
  createBrain,
  notifyMove,
  requestPress,
  startle,
  step,
  wave,
} from "./behaviors";

const input = (over: Partial<Input> = {}): Input => ({
  aim: { x: 0, y: 0.75, z: 0.8 },
  hovering: false,
  pageOpen: false,
  amp: 1,
  time: 0,
  ...over,
});

/** jalankan `seconds` detik dengan langkah 1/60 s, kumpulkan event */
function run(b: Brain, seconds: number, inp = input()) {
  const events = [];
  for (let i = 0; i < Math.round(seconds * 60); i++) events.push(...step(b, inp, 1 / 60).events);
  return events;
}

const KEY = { id: "projects", label: "projects", x: -0.8, z: 1.25 };

describe("state machine lengan", () => {
  it("diam 3 detik → idle", () => {
    const b = createBrain(() => 0.5);
    run(b, 2.9);
    expect(b.state).toBe("follow");
    run(b, 0.2);
    expect(b.state).toBe("idle");
  });

  it("diam 20 detik → tidur, 40 detik saat halaman terbuka", () => {
    const b = createBrain(() => 0.3);
    run(b, 20.1);
    expect(b.state).toBe("sleep");

    const p = createBrain(() => 0.3);
    run(p, 25, input({ pageOpen: true }));
    expect(p.state).toBe("idle");
    run(p, 15.2, input({ pageOpen: true }));
    expect(p.state).toBe("sleep");
  });

  it("kursor bergerak saat tidur → kaget → kembali mengikuti kursor", () => {
    const b = createBrain();
    run(b, 21);
    notifyMove(b);
    expect(b.state).toBe("wake");
    run(b, 0.7);
    expect(b.state).toBe("follow");
  });

  it("animasi idle tidak sama dua kali berturut-turut", () => {
    let seed = 1;
    const rand = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
    const b = createBrain(rand);
    run(b, 3.1);
    let prev = b.idle;
    for (let i = 0; i < 30; i++) {
      b.state = "idle";
      b.t = 99;
      b.still = 5; // belum waktunya tidur
      step(b, input(), 1 / 60);
      expect(b.idle).not.toBe(prev);
      expect(b.idle).toBeGreaterThanOrEqual(0);
      expect(b.idle).toBeLessThan(IDLE_ANIMS.length);
      prev = b.idle;
    }
  });

  it("menekan tombol memicu event sekali, lalu kembali mengikuti kursor (±0,85 s)", () => {
    const b = createBrain();
    requestPress(b, KEY);
    const events = run(b, 0.9);
    expect(events.filter((e) => e.type === "pressed")).toEqual([
      { type: "pressed", id: "projects" },
    ]);
    expect(b.state).toBe("follow");
  });

  it("lengan yang sudah di atas tombol langsung menekan (< 0,2 s)", () => {
    const b = createBrain();
    requestPress(b, KEY, true, 0.05);
    const events = run(b, 0.2);
    expect(events.some((e) => e.type === "pressed")).toBe(true);
  });

  it("lengan yang jauh tetap sempat mendekat dulu", () => {
    const b = createBrain();
    requestPress(b, KEY, true, 4);
    expect(run(b, 0.3).some((e) => e.type === "pressed")).toBe(false);
    expect(run(b, 0.3).some((e) => e.type === "pressed")).toBe(true);
  });

  it("tekan saat sedang menekan diabaikan", () => {
    const b = createBrain();
    requestPress(b, KEY);
    run(b, 0.2);
    requestPress(b, { ...KEY, id: "contact" });
    expect(b.press?.id).toBe("projects");
  });

  it("melambai sekali setelah tombol pertama bila halaman terbuka", () => {
    const b = createBrain();
    const open = input({ pageOpen: true });
    requestPress(b, KEY);
    run(b, 0.9, open);
    expect(b.state).toBe("bye");
    run(b, 2.5, open);
    requestPress(b, KEY, false);
    const events = run(b, 0.9, open);
    expect(b.state).not.toBe("bye");
    expect(events.some((e) => e.type === "pressed")).toBe(false);
  });

  it("kembali ke meja membuat lengan kaget lalu mengikuti kursor, kecuali sedang menekan", () => {
    const b = createBrain();
    run(b, 25, input({ pageOpen: true })); // tidur di halaman
    startle(b);
    expect(b.state).toBe("wake");
    run(b, 0.7);
    expect(b.state).toBe("follow");

    const p = createBrain();
    requestPress(p, KEY);
    startle(p);
    expect(p.state).toBe("press");
  });

  it("lambaian konfirmasi lalu kembali mengikuti kursor", () => {
    const b = createBrain();
    wave(b);
    expect(b.state).toBe("bye");
    run(b, 2.5, input({ pageOpen: true }));
    expect(b.state).not.toBe("bye");
  });
});
