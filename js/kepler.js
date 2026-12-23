import * as THREE from 'three';
import { DEG, TAU, AU, SIDEREAL_YEAR } from './util.js';

/* ============================================================
   KEPLERIAN ORBITAL MECHANICS
   Positions from classical elements (approx. J2000):
     M  = M0 + n·t            mean anomaly,  n = 2π / T,  T = a^1.5 sidereal years
     E  from  M = E − e·sinE  (Newton–Raphson)
     ν  = 2·atan2( √(1+e)·sin(E/2), √(1−e)·cos(E/2) )
     r  = a·(1 − e·cos E)
   then rotated by ω (argument of perihelion), i (inclination), Ω (node).
   ============================================================ */
export function prepElements(el) {
  el.wRad = (el.peri - el.node) * DEG;
  el.M0 = (el.L0 - el.peri) * DEG;
  el.iRad = el.i * DEG;
  el.ORad = el.node * DEG;
  el.n = TAU / (SIDEREAL_YEAR * Math.pow(el.a, 1.5)); // rad/day
  return el;
}

/* state from eccentric anomaly E (heliocentric ecliptic, AU) */
function stateFromE(el, E) {
  const e = el.e;
  const r = el.a * (1 - e * Math.cos(E));
  const nu = Math.atan2(Math.sqrt(1 - e * e) * Math.sin(E), Math.cos(E) - e);
  const u = el.wRad + nu;
  const cu = Math.cos(u), su = Math.sin(u);
  const co = Math.cos(el.ORad), so = Math.sin(el.ORad);
  const ci = Math.cos(el.iRad), si = Math.sin(el.iRad);
  return {
    x: r * (co * cu - so * su * ci),
    y: r * (so * cu + co * su * ci),
    z: r * (su * si),
    r
  };
}

export function keplerState(el, days) {
  let M = el.M0 + el.n * days;
  M = M % TAU;
  let E = M + el.e * Math.sin(M);
  for (let k = 0; k < 12; k++) {
    const dE = (E - el.e * Math.sin(E) - M) / (1 - el.e * Math.cos(E));
    E -= dE;
    if (Math.abs(dE) < 1e-10) break;
  }
  return stateFromE(el, E);
}

/* ecliptic (x,y,z) AU -> three.js scene (Y up) */
export function toScene(p, out) {
  out.set(p.x * AU, p.z * AU, -p.y * AU);
  return out;
}

export function makeOrbitLine(el, color, opacity) {
  const N = 512;
  const pts = [];
  const v = new THREE.Vector3();
  for (let k = 0; k < N; k++) {
    const p = stateFromE(el, (k / N) * TAU);
    pts.push(toScene(p, v).clone());
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color, transparent: true, opacity, depthWrite: false });
  return new THREE.LineLoop(geo, mat);
}

export function makeMoonOrbitLine(dist) {
  const pts = [];
  for (let k = 0; k < 96; k++) {
    const th = (k / 96) * TAU;
    pts.push(new THREE.Vector3(dist * Math.cos(th), 0, -dist * Math.sin(th)));
  }
  const geo = new THREE.BufferGeometry().setFromPoints(pts);
  const mat = new THREE.LineBasicMaterial({ color: 0x8fa8c8, transparent: true, opacity: 0.3, depthWrite: false });
  const line = new THREE.LineLoop(geo, mat);
  line.visible = false;
  return line;
}
