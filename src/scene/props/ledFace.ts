/**
 * Gambar isi layar LED meja (canvas 2D). Fungsi murni terhadap waktu, tanpa three.js,
 * agar mudah diubah: jam seven-segment, teks, dan mata robot.
 */

export const LED = {
  on: "#38a6ff",
  /** segmen padam: biru sangat gelap, seperti LED asli yang samar terlihat */
  off: "rgba(40,110,200,0.07)",
  glow: "rgba(56,166,255,0.85)",
} as const;

export type LedMode = "clock" | "text" | "eyes";

/** Urutan dan lama tiap mode (detik). */
export const LED_PROGRAM: readonly { mode: LedMode; dur: number }[] = [
  { mode: "clock", dur: 7 },
  { mode: "text", dur: 4 },
  { mode: "eyes", dur: 8 },
];
const CYCLE = LED_PROGRAM.reduce((a, p) => a + p.dur, 0);

/** Mode aktif dan waktu di dalam mode itu untuk detik ke-`t`. */
export function ledModeAt(t: number): { mode: LedMode; local: number; dur: number } {
  let x = ((t % CYCLE) + CYCLE) % CYCLE;
  for (const p of LED_PROGRAM) {
    if (x < p.dur) return { mode: p.mode, local: x, dur: p.dur };
    x -= p.dur;
  }
  return { mode: "clock", local: 0, dur: LED_PROGRAM[0]!.dur };
}

/* ---------------- seven-segment ---------------- */

// segmen a..g untuk tiap digit
const DIGITS = [
  "abcdef",
  "bc",
  "abdeg",
  "abcdg",
  "bcfg",
  "acdfg",
  "acdefg",
  "abc",
  "abcdefg",
  "abcdfg",
];

/** Satu segmen berbentuk heksagon memanjang. */
function segment(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  len: number,
  t: number,
  vertical: boolean,
) {
  const h = t / 2;
  g.beginPath();
  if (vertical) {
    g.moveTo(x, y);
    g.lineTo(x + h, y + h);
    g.lineTo(x + h, y + len - h);
    g.lineTo(x, y + len);
    g.lineTo(x - h, y + len - h);
    g.lineTo(x - h, y + h);
  } else {
    g.moveTo(x, y);
    g.lineTo(x + h, y - h);
    g.lineTo(x + len - h, y - h);
    g.lineTo(x + len, y);
    g.lineTo(x + len - h, y + h);
    g.lineTo(x + h, y + h);
  }
  g.closePath();
  g.fill();
}

function digit(g: CanvasRenderingContext2D, d: number, x: number, y: number, w: number, h: number) {
  const t = w * 0.2;
  const gap = t * 0.18;
  const half = h / 2;
  const lit = DIGITS[d] ?? "";
  const segs: [string, number, number, number, boolean][] = [
    ["a", x + gap, y, w - gap * 2, false],
    ["b", x + w, y + gap, half - gap * 2, true],
    ["c", x + w, y + half + gap, half - gap * 2, true],
    ["d", x + gap, y + h, w - gap * 2, false],
    ["e", x, y + half + gap, half - gap * 2, true],
    ["f", x, y + gap, half - gap * 2, true],
    ["g", x + gap, y + half, w - gap * 2, false],
  ];
  // kemiringan khas jam digital
  g.save();
  g.translate(x + w / 2, y + half);
  g.transform(1, 0, -0.08, 1, 0, 0);
  g.translate(-(x + w / 2), -(y + half));
  for (const [s, sx, sy, len, v] of segs) {
    g.fillStyle = lit.includes(s) ? LED.on : LED.off;
    g.shadowBlur = lit.includes(s) ? 14 : 0;
    segment(g, sx, sy, len, t, v);
  }
  g.restore();
}

const DAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"];

function drawClock(g: CanvasRenderingContext2D, W: number, H: number, now: Date) {
  const hh = now.getHours();
  const mm = now.getMinutes();
  const dw = W * 0.112;
  const dh = H * 0.64;
  const top = (H - dh) / 2;
  let x = W * 0.05;
  const step = dw * 1.42;
  digit(g, Math.floor(hh / 10), x, top, dw, dh);
  digit(g, hh % 10, (x += step), top, dw, dh);
  // titik dua berkedip tiap detik
  const colonOn = now.getMilliseconds() < 500;
  g.fillStyle = colonOn ? LED.on : LED.off;
  g.shadowBlur = colonOn ? 14 : 0;
  const cx = x + step * 0.93;
  const r = dw * 0.11;
  for (const cy of [top + dh * 0.32, top + dh * 0.7]) {
    g.beginPath();
    g.arc(cx, cy, r, 0, Math.PI * 2);
    g.fill();
  }
  x += step * 0.5;
  digit(g, Math.floor(mm / 10), (x += step), top, dw, dh);
  digit(g, mm % 10, x + step, top, dw, dh);

  // kolom hari di kanan, hari ini menyala
  const today = now.getDay();
  const order = [1, 2, 3, 4, 5, 6, 0];
  g.font = `700 ${Math.round(H * 0.085)}px "JetBrains Mono Variable", monospace`;
  g.textAlign = "left";
  g.textBaseline = "middle";
  const colX = W * 0.845;
  order.forEach((d, i) => {
    const on = d === today;
    g.fillStyle = on ? LED.on : "rgba(56,166,255,0.16)";
    g.shadowBlur = on ? 12 : 0;
    g.fillText(DAYS[d]!, colX, H * 0.17 + i * H * 0.112);
  });
}

function drawText(g: CanvasRenderingContext2D, W: number, H: number, local: number) {
  const text = "ziker-code";
  // diketik satu per satu, lalu kursor berkedip
  const shown = Math.min(text.length, Math.floor(local * 9));
  g.font = `700 ${Math.round(H * 0.38)}px "JetBrains Mono Variable", monospace`;
  g.textAlign = "left";
  g.textBaseline = "middle";
  const full = g.measureText(text).width;
  const x0 = (W - full) / 2;
  g.fillStyle = LED.on;
  g.shadowBlur = 16;
  g.fillText(text.slice(0, shown), x0, H / 2);
  const caretX = x0 + g.measureText(text.slice(0, shown)).width + 6;
  if (shown < text.length || Math.floor(local * 2.5) % 2 === 0) {
    g.fillRect(caretX, H / 2 + H * 0.11, H * 0.15, H * 0.045);
  }
}

function roundRect(
  g: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  const rr = Math.min(r, w / 2, h / 2);
  g.beginPath();
  g.moveTo(x + rr, y);
  g.arcTo(x + w, y, x + w, y + h, rr);
  g.arcTo(x + w, y + h, x, y + h, rr);
  g.arcTo(x, y + h, x, y, rr);
  g.arcTo(x, y, x + w, y, rr);
  g.closePath();
}

export type EyeInput = {
  /** waktu di dalam mode mata (detik) */
  local: number;
  /** arah lirikan horizontal -1..1 (mis. posisi kursor) */
  look: number;
  /** lengan sedang tidur: mata terpejam */
  sleeping: boolean;
};

function drawEyes(g: CanvasRenderingContext2D, W: number, H: number, e: EyeInput) {
  const ew = W * 0.17;
  const eh = H * 0.56;
  const cy = H * 0.5;
  const gapX = W * 0.17;
  const shift = e.look * W * 0.07;
  g.fillStyle = LED.on;
  g.strokeStyle = LED.on;
  g.shadowBlur = 18;

  // urutan ekspresi: biasa → senang (^ ^) di tengah mode
  const happy = !e.sleeping && e.local > 3.6 && e.local < 5.2;
  // kedip singkat beberapa kali
  const blinkPhase = e.local % 2.7;
  const blink = blinkPhase < 0.14 ? Math.sin((blinkPhase / 0.14) * Math.PI) : 0;

  for (const side of [-1, 1]) {
    const cx = W / 2 + side * gapX + shift;
    if (e.sleeping) {
      g.lineWidth = H * 0.05;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(cx - ew / 2, cy + eh * 0.15);
      g.quadraticCurveTo(cx, cy + eh * 0.32, cx + ew / 2, cy + eh * 0.15);
      g.stroke();
    } else if (happy) {
      g.lineWidth = H * 0.075;
      g.lineCap = "round";
      g.beginPath();
      g.moveTo(cx - ew / 2, cy + eh * 0.12);
      g.quadraticCurveTo(cx, cy - eh * 0.45, cx + ew / 2, cy + eh * 0.12);
      g.stroke();
    } else {
      const h = Math.max(H * 0.04, eh * (1 - blink * 0.94));
      roundRect(g, cx - ew / 2, cy - h / 2, ew, h, ew * 0.32);
      g.fill();
    }
  }
}

/** Gambar satu frame layar. `fade` 0..1 untuk transisi antarmode. */
export function drawLed(
  g: CanvasRenderingContext2D,
  W: number,
  H: number,
  t: number,
  now: Date,
  eye: Omit<EyeInput, "local">,
) {
  g.save();
  g.fillStyle = "#000";
  g.shadowBlur = 0;
  g.fillRect(0, 0, W, H);
  g.shadowColor = LED.glow;
  const { mode, local, dur } = ledModeAt(t);
  // fade masuk/keluar 0,35 s di tiap pergantian mode
  g.globalAlpha = Math.min(1, local / 0.35, (dur - local) / 0.35);
  if (mode === "clock") drawClock(g, W, H, now);
  else if (mode === "text") drawText(g, W, H, local);
  else drawEyes(g, W, H, { ...eye, local });
  g.restore();
}
