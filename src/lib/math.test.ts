import { describe, expect, it } from "vitest";
import { clamp, damp, easeInOutCubic } from "./math";

describe("math", () => {
  it("clamp membatasi nilai", () => {
    expect(clamp(5, 0, 1)).toBe(1);
    expect(clamp(-5, 0, 1)).toBe(0);
    expect(clamp(0.3, 0, 1)).toBe(0.3);
  });

  it("damp konsisten di frame rate berbeda", () => {
    // dua langkah 1/120 s harus sama dengan satu langkah 1/60 s
    const oneStep = damp(6, 1 / 60);
    const half = damp(6, 1 / 120);
    const twoSteps = 1 - (1 - half) * (1 - half);
    expect(twoSteps).toBeCloseTo(oneStep, 10);
  });

  it("easeInOutCubic berujung 0 dan 1, simetris di tengah", () => {
    expect(easeInOutCubic(0)).toBe(0);
    expect(easeInOutCubic(1)).toBe(1);
    expect(easeInOutCubic(0.5)).toBeCloseTo(0.5);
  });
});
