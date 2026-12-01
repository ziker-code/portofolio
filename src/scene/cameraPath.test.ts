import { describe, expect, it } from "vitest";
import { ARC, advance, cameraAt, nearFit, poses } from "./cameraPath";

const base = { aspect: 16 / 9, widthPx: 1440, scroll: 0, time: 0 };

describe("lintasan kamera", () => {
  it("t=0 tepat di pose dekat, t=1 tepat di pose jauh", () => {
    const p = poses(base.aspect, base.widthPx);
    const near = cameraAt({ ...base, t: 0 });
    const far = cameraAt({ ...base, t: 1 });
    expect(near.pos.z).toBeCloseTo(p.nearPos.z);
    expect(near.look).toEqual(p.nearLook);
    expect(far.pos.z).toBeCloseTo(p.farPos.z);
    expect(far.look).toEqual(p.farLook);
  });

  it("melengkung naik ±2,2 di tengah perjalanan", () => {
    const p = poses(base.aspect, base.widthPx);
    const mid = cameraAt({ ...base, t: 0.5 });
    const straight = (p.nearPos.y + p.farPos.y) / 2;
    expect(mid.pos.y - straight).toBeCloseTo(ARC, 1);
  });

  it("scroll hanya memundurkan kamera saat jauh", () => {
    const nearA = cameraAt({ ...base, t: 0, scroll: 0 });
    const nearB = cameraAt({ ...base, t: 0, scroll: 800 });
    expect(nearB.pos.z).toBeCloseTo(nearA.pos.z);
    const farA = cameraAt({ ...base, t: 1, scroll: 0 });
    const farB = cameraAt({ ...base, t: 1, scroll: 800 });
    expect(farB.pos.z).toBeGreaterThan(farA.pos.z + 2);
  });

  it("layar sempit memakai pose jauh di tengah dan kamera dekat mundur", () => {
    expect(poses(0.46, 375).farPos.x).toBe(0);
    expect(poses(1.6, 1280).farPos.x).toBeLessThan(0);
    expect(nearFit(0.46)).toBeGreaterThan(2);
    expect(nearFit(1.6)).toBe(1);
  });

  it("advance mencapai target dalam durasi lalu berhenti, dan bisa berbalik di tengah", () => {
    let t = 0;
    for (let i = 0; i < 92; i++) t = advance(t, 1, 1 / 60, 1.5);
    expect(t).toBe(1);
    expect(advance(1, 1, 1 / 60, 1.5)).toBe(1);
    t = 0.4;
    t = advance(t, 0, 0.1, 1.5);
    expect(t).toBeLessThan(0.4);
    for (let i = 0; i < 200; i++) t = advance(t, 0, 1 / 60, 1.5);
    expect(t).toBe(0);
  });
});
