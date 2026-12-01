import { useThree } from "@react-three/fiber";
import { useEffect } from "react";

/**
 * Kompilasi shader secara asinkron sebelum frame pertama.
 *
 * Tanpa ini, three.js mengompilasi semua shader secara sinkron di render pertama;
 * di Windows (ANGLE/D3D) itu bisa membekukan halaman beberapa detik. compileAsync
 * memakai KHR_parallel_shader_compile sehingga thread utama tetap bebas. Selama
 * kompilasi, loop render ditahan dan canvas belum ditampilkan.
 */
export default function Precompile({ onReady }: { onReady: () => void }) {
  const gl = useThree((s) => s.gl);
  const scene = useThree((s) => s.scene);
  const camera = useThree((s) => s.camera);
  const setFrameloop = useThree((s) => s.setFrameloop);

  useEffect(() => {
    let alive = true;
    setFrameloop("never");
    // tunggu satu frame agar semua komponen scene (lampu, environment) sudah terpasang
    const id = requestAnimationFrame(() => {
      gl.compileAsync(scene, camera)
        .catch(() => {})
        .finally(() => {
          if (!alive) return;
          setFrameloop("always");
          onReady();
        });
    });
    return () => {
      alive = false;
      cancelAnimationFrame(id);
    };
    // hanya sekali saat canvas dibuat
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return null;
}
