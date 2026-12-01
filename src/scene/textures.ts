import * as THREE from "three";

/** Membuat CanvasTexture dari fungsi gambar 2D. */
export function canvasTexture(
  w: number,
  h: number,
  draw: (g: CanvasRenderingContext2D, w: number, h: number) => void,
  srgb = true,
) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  draw(c.getContext("2d")!, w, h);
  const t = new THREE.CanvasTexture(c);
  if (srgb) t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

/** Titik bulat lembut untuk bintang, asap, dan bokeh. */
export const dotTexture = () =>
  canvasTexture(64, 64, (g) => {
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, "rgba(255,255,255,1)");
    gr.addColorStop(0.25, "rgba(255,255,255,.8)");
    gr.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, 64, 64);
  });

/** Lantai abu-abu dengan grid yang memudar radial ke transparan. */
export const floorTexture = (size = 2048) =>
  canvasTexture(size, size, (g, N) => {
    g.fillStyle = "#2c2d30";
    g.fillRect(0, 0, N, N);
    const cells = 40; // 80 unit / 40 = garis tiap 2 unit, tebal tiap 10 unit
    const cell = N / cells;
    for (let i = 0; i <= cells; i++) {
      const major = i % 5 === 0;
      g.strokeStyle = major ? "rgba(160,164,170,.38)" : "rgba(140,144,150,.2)";
      g.lineWidth = major ? 2.5 : 1.5;
      g.beginPath();
      g.moveTo(i * cell, 0);
      g.lineTo(i * cell, N);
      g.moveTo(0, i * cell);
      g.lineTo(N, i * cell);
      g.stroke();
    }
    g.globalCompositeOperation = "destination-in";
    const gr = g.createRadialGradient(N / 2, N / 2, 0, N / 2, N / 2, N / 2);
    gr.addColorStop(0, "rgba(0,0,0,1)");
    gr.addColorStop(0.35, "rgba(0,0,0,.9)");
    gr.addColorStop(0.75, "rgba(0,0,0,.25)");
    gr.addColorStop(1, "rgba(0,0,0,0)");
    g.fillStyle = gr;
    g.fillRect(0, 0, N, N);
  });

/** Cutting mat hijau: grid kecil/besar dan garis 45°. */
export const cuttingPadTexture = () =>
  canvasTexture(1480, 680, (g, w, h) => {
    g.fillStyle = "#2f5546";
    g.fillRect(0, 0, w, h);
    // serat halus agar tidak terlalu rata
    for (let i = 0; i < 9000; i++) {
      g.fillStyle = `rgba(255,255,255,${Math.random() * 0.025})`;
      g.fillRect(Math.random() * w, Math.random() * h, 2, 2);
    }
    const line = (x0: number, y0: number, x1: number, y1: number) => {
      g.beginPath();
      g.moveTo(x0, y0);
      g.lineTo(x1, y1);
      g.stroke();
    };
    for (let x = 0; x <= w; x += 20) {
      g.strokeStyle = x % 100 ? "rgba(220,240,230,.16)" : "rgba(230,245,235,.4)";
      g.lineWidth = x % 100 ? 1 : 2;
      line(x, 0, x, h);
    }
    for (let y = 0; y <= h; y += 20) {
      g.strokeStyle = y % 100 ? "rgba(220,240,230,.16)" : "rgba(230,245,235,.4)";
      g.lineWidth = y % 100 ? 1 : 2;
      line(0, y, w, y);
    }
    g.strokeStyle = "rgba(240,250,245,.5)";
    g.lineWidth = 2;
    line(0, h, h * 0.9, 0);
    g.font = '500 22px "JetBrains Mono Variable", monospace';
    g.fillStyle = "rgba(230,245,235,.45)";
    for (let x = 100; x < w; x += 100) g.fillText(String(x / 20), x + 4, 22);
  });

/** Label keycap: huruf serif gelap di atas putih. */
export function drawKeyLabel(g: CanvasRenderingContext2D, w: number, h: number, txt: string) {
  g.clearRect(0, 0, w, h);
  g.fillStyle = "#f3f3f0";
  g.fillRect(0, 0, w, h);
  g.fillStyle = "#2a2c30";
  g.font = '500 112px "Crimson Pro Variable", "Crimson Pro", Georgia, serif';
  g.textAlign = "center";
  g.textBaseline = "middle";
  g.fillText(txt, w / 2, h / 2 + 4);
}

/** Layar solder station "350°". */
/** Gambar layar suhu solder station: angka besar + label kecil SET. */
export function drawStationDisplay(g: CanvasRenderingContext2D, temp: number) {
  g.fillStyle = "#050605";
  g.fillRect(0, 0, 256, 110);
  g.fillStyle = "#ff7a2f";
  g.font = '700 64px "JetBrains Mono Variable", monospace';
  g.textBaseline = "middle";
  g.fillText(`${Math.round(temp)}°`, 14, 60);
  g.font = '600 18px "JetBrains Mono Variable", monospace';
  g.fillStyle = "rgba(255,122,47,0.65)";
  g.fillText("SET 350", 174, 30);
  g.fillText("°C", 210, 84);
}

export const stationDisplayTexture = () =>
  canvasTexture(256, 110, (g) => drawStationDisplay(g, 350));

/** Huruf "z" untuk lengan yang tidur. */
export const zTexture = () =>
  canvasTexture(128, 128, (g) => {
    g.fillStyle = "#fff";
    g.font = '600 96px "Crimson Pro Variable", serif';
    g.textAlign = "center";
    g.textBaseline = "middle";
    g.fillText("z", 64, 64);
  });
