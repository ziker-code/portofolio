let cached: boolean | undefined;

/** true bila browser bisa membuat context WebGL (WebGL2 atau WebGL1). Hasil di-cache. */
export function hasWebGL(): boolean {
  if (cached === undefined) cached = detect();
  return cached;
}

function detect(): boolean {
  // uji fallback saat development: tambahkan ?nowebgl di URL
  if (import.meta.env.DEV && location.search.includes("nowebgl")) return false;
  try {
    const c = document.createElement("canvas");
    const gl = c.getContext("webgl2") ?? c.getContext("webgl");
    const ok = !!gl;
    // lepaskan context percobaan agar tidak memakan slot context browser
    (gl as WebGLRenderingContext | null)?.getExtension("WEBGL_lose_context")?.loseContext();
    return ok;
  } catch {
    return false;
  }
}
