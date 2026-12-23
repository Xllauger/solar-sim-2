/* ============================================================
   CONSTANTS & SMALL HELPERS
   Shared by every module; no Three.js dependency.
   ============================================================ */

export const DEG = Math.PI / 180;
export const TAU = Math.PI * 2;
export const AU = 160;                    // scene units per astronomical unit
export const AU_KM = 149.6e6;
export const SIDEREAL_YEAR = 365.256;     // days
export const J2000_MS = Date.UTC(2000, 0, 1, 12, 0, 0);
export const EARTH_R = 6371;             // km

export const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => { const t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); };

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0; a = (a + 0x6D2B79F5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/* Tileable-in-x value noise + fBm (x wraps every `period` lattice units,
   so equirectangular textures have no seam). */
export function makeNoise(seed, period = 16) {
  const rand = mulberry32(seed);
  const SIZE = 256;
  const g = new Float32Array(SIZE * SIZE);
  for (let i = 0; i < g.length; i++) g[i] = rand();
  const gx = (x) => ((x % period) + period) % period;
  const gy = (y) => ((y % SIZE) + SIZE) % SIZE;
  function noise(x, y) {
    const xi = Math.floor(x), yi = Math.floor(y);
    const xf = x - xi, yf = y - yi;
    const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
    const a = g[gy(yi) * SIZE + gx(xi)];
    const b = g[gy(yi) * SIZE + gx(xi + 1)];
    const c = g[gy(yi + 1) * SIZE + gx(xi)];
    const d = g[gy(yi + 1) * SIZE + gx(xi + 1)];
    return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
  }
  function fbm(x, y, oct = 5, lac = 2, gain = 0.5) {
    let amp = 0.5, f = 1, sum = 0, tot = 0;
    for (let i = 0; i < oct; i++) { sum += amp * noise(x * f, y * f); tot += amp; amp *= gain; f *= lac; }
    return sum / tot;
  }
  return { noise, fbm };
}

export function hexToInt(hex) {
  const n = parseInt(hex.slice(1), 16);
  return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
}
export function mixRGB(a, b, t) {
  return [lerp(a[0], b[0], t), lerp(a[1], b[1], t), lerp(a[2], b[2], t)];
}
export function paletteFn(stops) {
  const cols = stops.map(([lat, hex]) => [lat, hexToInt(hex)]);
  return (lat) => {
    if (lat <= cols[0][0]) return cols[0][1];
    for (let k = 1; k < cols.length; k++) {
      if (lat <= cols[k][0]) {
        const [l0, c0] = cols[k - 1], [l1, c1] = cols[k];
        return mixRGB(c0, c1, (lat - l0) / (l1 - l0));
      }
    }
    return cols[cols.length - 1][1];
  };
}

export function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  return c;
}
