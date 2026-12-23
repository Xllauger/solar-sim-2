/* ============================================================
   SHARED REGISTRIES & SIMULATION STATE
   Populated by js/bodies.js as the world is built; read by
   js/ui.js and js/main.js.
   ============================================================ */
import { J2000_MS, EARTH_R } from './util.js';

export const bodies = [];         // selectable body records
export const pickables = [];      // meshes for raycasting
export const spinners = [];       // { mesh, dayHours }
export const moonAnims = [];      // { pivot, M0, T }
export const labelSprites = [];   // { sprite, body, rOffset }
export const moonOrbitLines = []; // circles around planets (toggleable)

export const displayRadius = (radiusKm) => 2.3 * Math.sqrt(radiusKm / EARTH_R);

/* Mutable simulation state, shared by the UI and the animation loop. */
export const sim = {
  days: (Date.now() - J2000_MS) / 86400000, // start at the current date
  running: true,
  speed: 1 / 24, // simulated days per second (synced from the slider by js/ui.js; default 1 hour/s)
  sizeMul: 1,
  focused: null,
  followBody: null,
  realRot: false
};