export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(min, v));

/** Faktor lerp eksponensial yang tidak bergantung frame rate: 1 - e^(-k·dt). */
export const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt);

/** Cubic in-out (dipakai transisi kamera). */
export const easeInOutCubic = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
