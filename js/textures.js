/* ============================================================
   PROCEDURAL TEXTURE GENERATORS
   All surfaces are generated on canvas — no image downloads.
   ============================================================ */
import * as THREE from 'three';
import { DEG, TAU, lerp, clamp, smoothstep, mulberry32, makeNoise, mixRGB, paletteFn, makeCanvas } from './util.js';

let maxAniso = 4;
export function setMaxAnisotropy(v) { maxAniso = v; }
export function texFromCanvas(c) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = maxAniso;
  t.wrapS = THREE.RepeatWrapping;
  return t;
}

/* --- storms / spots on gas giants --- */
function drawSpot(ctx, s) {
  const W = ctx.canvas.width, H = ctx.canvas.height;
  const x = (((s.lon / 360) % 1) + 1) % 1 * W;
  const y = (0.5 - s.lat / 180) * H;
  for (const dx of [-W, 0, W]) {
    ctx.save();
    ctx.translate(x + dx, y);
    ctx.rotate((s.rot || 0) * DEG);
    if (s.rim) { // pale collar
      ctx.fillStyle = s.rim;
      ctx.beginPath(); ctx.ellipse(0, 0, s.w * 1.3, s.h * 1.4, 0, 0, TAU); ctx.fill();
    }
    ctx.save();
    ctx.scale(1, s.h / s.w);
    const g = ctx.createRadialGradient(0, 0, s.w * 0.1, 0, 0, s.w);
    g.addColorStop(0, s.core);
    g.addColorStop(0.65, s.mid || s.core);
    g.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = g;
    ctx.beginPath(); ctx.arc(0, 0, s.w, 0, TAU); ctx.fill();
    ctx.restore();
    if (s.swirl) { // spiral hint
      ctx.strokeStyle = s.swirl;
      ctx.lineWidth = Math.max(1.5, s.h * 0.09);
      for (let k = 0; k < 3; k++) {
        ctx.beginPath();
        ctx.ellipse(0, 0, s.w * (0.3 + 0.22 * k), s.h * (0.3 + 0.22 * k), 0.6 * k, 0.4, 4.6);
        ctx.stroke();
      }
    }
    ctx.restore();
  }
}

function drawStreaks(ctx, count, seed, color, latMin, latMax) {
  const rand = mulberry32(seed);
  const W = ctx.canvas.width, H = ctx.canvas.height;
  ctx.strokeStyle = color; ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const y = (0.5 - lerp(latMin, latMax, rand()) / 180) * H;
    const x = rand() * W;
    const len = W * (0.03 + rand() * 0.06);
    ctx.lineWidth = 2 + rand() * 3;
    for (const dx of [-W, 0, W]) {
      ctx.beginPath();
      ctx.moveTo(x + dx - len / 2, y);
      ctx.quadraticCurveTo(x + dx, y - 3 - rand() * 4, x + dx + len / 2, y);
      ctx.stroke();
    }
  }
}

/* --- banded gas/ice giant texture --- */
export function gasTexture(o) {
  const W = o.w || 1024, H = o.h || 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const { fbm } = makeNoise(o.seed, 16);
  const pal = paletteFn(o.palette);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const lat = (0.5 - v) * 180;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const wx = fbm(u * 16 + o.seed * 0.13, v * 8, 4) - 0.5;
      const wy = fbm(u * 16 + 31.7, v * 8 + 9.2, 4) - 0.5;
      const latW = clamp(lat + (wx + 0.5 * wy) * o.turb, -90, 90);
      let [r, g, b] = pal(latW);
      const sh = 0.93 + 0.14 * fbm(u * 32 + 5.1, v * 16 + 2.3, 3);
      const i = (y * W + x) * 4;
      d[i] = clamp(r * sh, 0, 255); d[i + 1] = clamp(g * sh, 0, 255);
      d[i + 2] = clamp(b * sh, 0, 255); d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  if (o.spot) drawSpot(ctx, o.spot);
  if (o.streaks) drawStreaks(ctx, o.streaks.count, o.seed + 7, o.streaks.color, o.streaks.latMin ?? -60, o.streaks.latMax ?? 60);
  return texFromCanvas(c);
}

/* --- generic crater stamp --- */
function craterDraw(ctx, x, y, r, dark, rim) {
  const g = ctx.createRadialGradient(x, y, r * 0.1, x, y, r);
  g.addColorStop(0, dark);
  g.addColorStop(0.72, dark);
  g.addColorStop(0.85, rim);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
}

/* --- rocky / icy body texture --- */
export function rockyTexture(o) {
  const W = o.w || 1024, H = o.h || 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const { fbm } = makeNoise(o.seed, 16);
  const base = o.base;
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const lat = (0.5 - v) * 180;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u * 16, v * 8, o.oct || 5);
      let sh = (0.72 + (o.variation ?? 0.5) * n) * (0.85 + 0.3 * fbm(u * 40 + 17, v * 20 + 3, 3));
      let r = base[0] * sh, g = base[1] * sh, b = base[2] * sh;
      if (o.tint) {
        const m = fbm(u * 22 + 41, v * 11 + 7, 4);
        const t = clamp((m - 0.35) * 2.2, 0, 1) * (o.tintAmt ?? 0.5);
        [r, g, b] = mixRGB([r, g, b], o.tint, t);
      }
      if (o.twoTone) {
        const edge = 0.5 + (fbm(u * 10 + 3, v * 5, 3) - 0.5) * 0.12;
        const t = smoothstep(edge - 0.03, edge + 0.03, u);
        [r, g, b] = mixRGB(o.twoTone.a, o.twoTone.b, t);
        const sh2 = 0.8 + 0.4 * n;
        r *= sh2; g *= sh2; b *= sh2;
      }
      if (o.cap) {
        const cp = o.cap;
        const thr = cp.lat + (fbm(u * 20 + 3, v * 10 + 8, 3) - 0.5) * (cp.soft ?? 8);
        const inN = cp.hemi !== 'S' && lat > thr;
        const inS = cp.hemi !== 'N' && lat < -thr;
        if (inN || inS) {
          const edgeDist = cp.hemi === 'N' ? lat - thr : -lat - thr;
          const t = smoothstep(0, 4, edgeDist);
          [r, g, b] = mixRGB([r, g, b], cp.color, t);
        }
      }
      const i = (y * W + x) * 4;
      d[i] = clamp(r, 0, 255); d[i + 1] = clamp(g, 0, 255); d[i + 2] = clamp(b, 0, 255); d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);

  const rand = mulberry32(o.seed + 999);
  if (o.craters) {
    const cr = o.craters;
    for (let i = 0; i < cr.count; i++) {
      const x = rand() * W;
      const y = H * (0.06 + 0.88 * rand());
      const r = (1.5 + rand() * rand() * (cr.maxR || 14)) * (H / 512);
      const dark = cr.dark || 'rgba(0,0,0,0.35)';
      const rim = cr.rim || 'rgba(255,255,255,0.22)';
      for (const dx of [-W, 0, W]) {
        if (x + dx > -r * 2 && x + dx < W + r * 2) craterDraw(ctx, x + dx, y, r, dark, rim);
      }
    }
  }
  if (o.brightSpots) {
    const bs = o.brightSpots;
    for (let i = 0; i < bs.count; i++) {
      const x = rand() * W;
      const y = H * (0.1 + 0.8 * rand());
      const r = 1 + rand() * (bs.maxR || 4);
      ctx.fillStyle = bs.color || 'rgba(235,235,225,0.55)';
      for (const dx of [-W, 0, W]) {
        ctx.beginPath(); ctx.arc(x + dx, y, r, 0, TAU); ctx.fill();
      }
    }
  }
  if (o.linea) {
    const ln = o.linea;
    ctx.lineCap = 'round';
    for (let i = 0; i < ln.count; i++) {
      const x0 = rand() * W, y0 = H * (0.12 + 0.76 * rand());
      const ang = (rand() - 0.5) * 1.2 + (rand() < 0.5 ? 0 : Math.PI / 2);
      const len = W * (0.25 + rand() * 0.5);
      const cx = x0 + Math.cos(ang) * len / 2 + (rand() - 0.5) * 40;
      const cy = y0 + Math.sin(ang) * len / 2 + (rand() - 0.5) * 40;
      ctx.strokeStyle = ln.color;
      ctx.lineWidth = (ln.width || 2) * (0.6 + rand() * 0.8);
      for (const dx of [-W, 0, W]) {
        ctx.beginPath();
        ctx.moveTo(x0 + dx, y0);
        ctx.quadraticCurveTo(cx + dx, cy, x0 + dx + Math.cos(ang) * len, y0 + Math.sin(ang) * len);
        ctx.stroke();
      }
    }
  }
  if (o.stripes) { // Enceladus-style tiger stripes
    const st = o.stripes;
    ctx.lineCap = 'round';
    for (let i = 0; i < st.count; i++) {
      const y = H * lerp(st.region[0], st.region[1], (i + 0.5) / st.count);
      ctx.strokeStyle = st.color;
      ctx.lineWidth = H * 0.012;
      ctx.beginPath();
      ctx.moveTo(W * 0.15, y);
      ctx.quadraticCurveTo(W * 0.5, y - H * 0.02, W * 0.85, y);
      ctx.stroke();
    }
  }
  if (o.heart) { // Pluto — Tombaugh Regio
    const s = H * 0.17, cx = W * 0.56, cy = H * 0.54;
    ctx.save();
    ctx.filter = 'blur(' + (H * 0.012) + 'px)';
    ctx.fillStyle = o.heart;
    ctx.beginPath();
    ctx.moveTo(cx, cy + s * 0.95);
    ctx.bezierCurveTo(cx - s * 1.5, cy - s * 0.15, cx - s * 0.75, cy - s * 1.15, cx, cy - s * 0.35);
    ctx.bezierCurveTo(cx + s * 0.75, cy - s * 1.15, cx + s * 1.5, cy - s * 0.15, cx, cy + s * 0.95);
    ctx.fill();
    ctx.restore();
  }
  return texFromCanvas(c);
}

/* --- Earth: oceans, continents, ice caps --- */
export function earthTexture() {
  const W = 1024, H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const { fbm } = makeNoise(1337, 16);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const lat = (0.5 - v) * 180;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const cont = fbm(u * 16, v * 8, 6);
      const detail = fbm(u * 48 + 9, v * 24 + 3, 4);
      const h = cont + (detail - 0.5) * 0.13;
      let r, g, b;
      if (h > 0.555) { // land
        const moist = fbm(u * 20 + 77, v * 10 + 5, 3);
        const alt = smoothstep(0.555, 0.75, h);
        let land = mixRGB([64, 118, 54], [178, 152, 104], clamp(moist * 1.4 - 0.2, 0, 1));
        land = mixRGB(land, [128, 118, 108], alt * 0.7);
        const cold = smoothstep(52, 68, Math.abs(lat));
        land = mixRGB(land, [235, 240, 244], cold * 0.8);
        [r, g, b] = land;
        const sh = 0.9 + 0.2 * detail;
        r *= sh; g *= sh; b *= sh;
      } else { // ocean
        const depth = smoothstep(0.35, 0.555, h);
        [r, g, b] = mixRGB([10, 38, 82], [42, 104, 158], depth);
        if (h > 0.53) [r, g, b] = mixRGB([r, g, b], [70, 140, 180], smoothstep(0.53, 0.555, h));
      }
      // ice caps
      const capThr = 71 + (fbm(u * 18 + 2, v * 9, 3) - 0.5) * 9;
      if (Math.abs(lat) > capThr) {
        const t = smoothstep(capThr, capThr + 4, Math.abs(lat));
        [r, g, b] = mixRGB([r, g, b], [240, 246, 250], t);
      }
      const i = (y * W + x) * 4;
      d[i] = clamp(r, 0, 255); d[i + 1] = clamp(g, 0, 255); d[i + 2] = clamp(b, 0, 255); d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return texFromCanvas(c);
}

export function cloudTexture() {
  const W = 1024, H = 512;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const { fbm } = makeNoise(777, 16);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    const lat = Math.abs((0.5 - v) * 180);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      let a = fbm(u * 16 + 5, v * 8 + 11, 5);
      a = smoothstep(0.52, 0.74, a);
      a *= 0.72 + 0.28 * fbm(u * 32 + 21, v * 16, 3);
      a *= 1 - 0.3 * Math.pow(lat / 90, 1.6); // fewer clouds at poles
      const i = (y * W + x) * 4;
      d[i] = 255; d[i + 1] = 255; d[i + 2] = 255;
      d[i + 3] = clamp(a * 235, 0, 255);
    }
  }
  ctx.putImageData(img, 0, 0);
  return texFromCanvas(c);
}

/* --- Sun surface granulation --- */
export function sunTexture() {
  const W = 512, H = 256;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const { fbm } = makeNoise(2024, 16);
  for (let y = 0; y < H; y++) {
    const v = y / H;
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const n = fbm(u * 24, v * 12, 5);
      const cell = smoothstep(0.58, 0.9, fbm(u * 48 + 11, v * 24 + 5, 4));
      let [r, g, b] = mixRGB([255, 148, 40], [255, 200, 96], n);
      r += cell * 40; g += cell * 55; b += cell * 40;
      const i = (y * W + x) * 4;
      d[i] = clamp(r, 0, 255); d[i + 1] = clamp(g, 0, 255); d[i + 2] = clamp(b, 0, 255); d[i + 3] = 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  // sunspots: dark umbra with a softer penumbra around it
  const srand = mulberry32(808);
  const spotCount = 6 + Math.floor(srand() * 4);
  for (let i = 0; i < spotCount; i++) {
    const x = srand() * W;
    const y = H * (0.22 + 0.56 * srand());
    const r = (2.5 + srand() * 5) * (W / 512);
    for (const dx of [-W, 0, W]) {
      let g = ctx.createRadialGradient(x + dx, y, r * 0.2, x + dx, y, r * 2.3);
      g.addColorStop(0, 'rgba(150,75,15,0.5)');
      g.addColorStop(1, 'rgba(150,75,15,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x + dx, y, r * 2.3, 0, TAU); ctx.fill();
      g = ctx.createRadialGradient(x + dx, y, 0, x + dx, y, r);
      g.addColorStop(0, 'rgba(35,14,4,0.95)');
      g.addColorStop(0.65, 'rgba(75,32,8,0.75)');
      g.addColorStop(1, 'rgba(75,32,8,0)');
      ctx.fillStyle = g;
      ctx.beginPath(); ctx.arc(x + dx, y, r, 0, TAU); ctx.fill();
    }
  }
  return texFromCanvas(c);
}

/* --- ring textures (u = radial distance) --- */
export function ringTexture(kind) {
  const W = 1024, H = 8;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  const img = ctx.createImageData(W, H);
  const d = img.data;
  const { noise } = makeNoise(kind.length * 31 + 7, 512);
  const ripple = (u, f) => 0.82 + 0.18 * noise(u * f, 3.3);
  for (let x = 0; x < W; x++) {
    const u = x / W;
    let r = 200, g = 185, b = 160, a = 0;
    if (kind === 'saturn') {
      if (u < 0.13) { a = 0.20; r = 168; g = 152; b = 132; }
      else if (u < 0.50) { a = 0.92; r = 224; g = 205; b = 172; }
      else if (u < 0.585) { a = 0.06; }
      else if (u < 0.88) { a = 0.62; r = 206; g = 189; b = 158; }
      if (Math.abs(u - 0.845) < 0.007) a *= 0.12;   // Encke gap
      if (Math.abs(u - 0.72) < 0.004) a *= 0.35;    // minor gap
      a *= ripple(u, 260);
    } else if (kind === 'uranus') {
      r = 150; g = 172; b = 192; a = 0.03;
      const rings = [[0.12, 0.022, 0.30], [0.30, 0.016, 0.34], [0.50, 0.020, 0.38], [0.68, 0.015, 0.30], [0.90, 0.030, 0.42]];
      for (const [ctr, wid, al] of rings) a += al * Math.exp(-(((u - ctr) / wid) ** 2));
    } else if (kind === 'neptune') {
      r = 140; g = 160; b = 205; a = 0.02;
      const rings = [[0.18, 0.10, 0.10], [0.50, 0.018, 0.24], [0.78, 0.014, 0.32], [0.93, 0.02, 0.26]];
      for (const [ctr, wid, al] of rings) a += al * Math.exp(-(((u - ctr) / wid) ** 2));
    } else if (kind === 'jupiter') {
      r = 178; g = 150; b = 122;
      if (u < 0.45) a = 0.05;                                  // main halo
      a += 0.13 * Math.exp(-(((u - 0.52) / 0.03) ** 2));      // ring gossamer
    }
    a *= smoothstep(0, 0.015, u) * smoothstep(1, 0.985, u);
    a = clamp(a, 0, 1);
    for (let y = 0; y < H; y++) {
      const i = (y * W + x) * 4;
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = a * 255;
    }
  }
  ctx.putImageData(img, 0, 0);
  return texFromCanvas(c);
}

/* --- radial glow sprite (sun halo) --- */
export function glowTexture(inner, outer) {
  const S = 256;
  const c = makeCanvas(S, S);
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(S / 2, S / 2, 0, S / 2, S / 2, S / 2);
  g.addColorStop(0, inner);
  g.addColorStop(0.25, 'rgba(255,190,90,0.55)');
  g.addColorStop(0.55, outer);
  g.addColorStop(1, 'rgba(255,120,20,0)');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, S, S);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  return t;
}

/* --- text label sprite --- */
export function makeLabelSprite(text) {
  const W = 320, H = 84;
  const c = makeCanvas(W, H);
  const ctx = c.getContext('2d');
  let font = 46;
  ctx.font = `600 ${font}px "Segoe UI", system-ui, sans-serif`;
  const w = ctx.measureText(text).width;
  if (w > W - 24) {
    font = Math.floor(font * (W - 24) / w);
    ctx.font = `600 ${font}px "Segoe UI", system-ui, sans-serif`;
  }
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.shadowColor = 'rgba(0,0,0,0.9)';
  ctx.shadowBlur = 8;
  ctx.fillStyle = '#e3edff';
  ctx.fillText(text, W / 2, H / 2 + 2);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  const mat = new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false });
  const s = new THREE.Sprite(mat);
  s.renderOrder = 999;
  return s;
}
