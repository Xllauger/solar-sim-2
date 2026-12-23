/* ============================================================
   BODY CATALOG BUILDERS
   Atmospheres, rings, labels, the body factory, the Sun record
   and the asteroid belt. Runs at import time (after scene.js).
   ============================================================ */
import * as THREE from 'three';
import { DEG, TAU, AU, SIDEREAL_YEAR, clamp, mulberry32, makeNoise, makeCanvas } from './util.js';
import { earthTexture, gasTexture, rockyTexture, cloudTexture, ringTexture, makeLabelSprite } from './textures.js';
import { prepElements, makeOrbitLine, makeMoonOrbitLine } from './kepler.js';
import { PLANETS, DWARFS } from './data.js';
import { bodies, pickables, spinners, moonAnims, labelSprites, moonOrbitLines, displayRadius } from './state.js';
import { scene, sunGroup, sunMesh, SUN_R, orbitLinesGroup, labelGroup } from './scene.js';

function makeAtmosphere(radius, color, intensity) {
  const mat = new THREE.ShaderMaterial({
    uniforms: {
      glowColor: { value: new THREE.Color(color) },
      intensity: { value: intensity }
    },
    vertexShader: `
      varying vec3 vN; varying vec3 vP;
      void main() {
        vN = normalize(normalMatrix * normal);
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vP = mv.xyz;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 glowColor; uniform float intensity;
      varying vec3 vN; varying vec3 vP;
      void main() {
        float f = pow(1.0 - abs(dot(normalize(vN), normalize(-vP))), 3.2);
        gl_FragColor = vec4(glowColor, f * intensity);
      }`,
    transparent: true, blending: THREE.AdditiveBlending,
    depthWrite: false, side: THREE.FrontSide
  });
  return new THREE.Mesh(new THREE.SphereGeometry(radius, 48, 32), mat);
}

function makeRingMesh(inner, outer, kind) {
  const geo = new THREE.RingGeometry(inner, outer, 256, 1);
  const pos = geo.attributes.position;
  const uv = geo.attributes.uv;
  const v = new THREE.Vector3();
  for (let i = 0; i < pos.count; i++) {
    v.fromBufferAttribute(pos, i);
    uv.setXY(i, (v.length() - inner) / (outer - inner), 0.5);
  }
  uv.needsUpdate = true;
  const mat = new THREE.MeshBasicMaterial({
    map: ringTexture(kind), transparent: true,
    side: THREE.DoubleSide, depthWrite: false
  });
  const mesh = new THREE.Mesh(geo, mat);
  mesh.rotation.x = -Math.PI / 2; // lie in the equatorial (XZ) plane
  return mesh;
}

function addLabel(body, rOffset) {
  const sprite = makeLabelSprite(body.name);
  labelGroup.add(sprite);
  labelSprites.push({ sprite, body, rOffset });
}

function registerBody(rec) {
  bodies.push(rec);
  if (rec.mesh) {
    rec.mesh.userData.body = rec;
    pickables.push(rec.mesh);
  }
}

function periodText(a) {
  const T = SIDEREAL_YEAR * Math.pow(a, 1.5);
  return T < 400 ? T.toFixed(1) + ' days' : (T / SIDEREAL_YEAR).toFixed(2) + ' years';
}
function dayText(dayHours) {
  if (dayHours === undefined || dayHours === null) return '—';
  const h = Math.abs(dayHours);
  const s = h < 100 ? h.toFixed(1) + ' h' : (h / 24).toFixed(1) + ' days';
  return dayHours < 0 ? s + ' (retrograde)' : s;
}

/* --- build one planet or dwarf planet --- */
function buildBody(data, type) {
  prepElements(data);
  const R = displayRadius(data.radiusKm);

  const system = new THREE.Group();          // positioned on the orbit
  scene.add(system);
  const tiltGroup = new THREE.Group();       // axial tilt
  tiltGroup.rotation.z = data.tilt * DEG;
  system.add(tiltGroup);
  const surface = new THREE.Group();         // scaled by the size slider
  tiltGroup.add(surface);

  // texture
  let tex;
  if (data.earth) tex = earthTexture();
  else if (data.gas) tex = gasTexture(data.gas);
  else tex = rockyTexture(data.tex);

  const mat = new THREE.MeshPhongMaterial({ map: tex, shininess: data.gas || data.earth ? 12 : 4, specular: 0x1c1c1c });
  if (!data.gas && !data.earth && data.tex) { mat.bumpMap = tex; mat.bumpScale = 0.02 * R; }
  const mesh = new THREE.Mesh(new THREE.SphereGeometry(R, 48, 32), mat);
  if (data.elong) mesh.scale.set(...data.elong);
  surface.add(mesh);
  spinners.push({ mesh, dayHours: data.dayHours });

  // clouds
  if (data.earth) {
    const clouds = new THREE.Mesh(
      new THREE.SphereGeometry(R * 1.012, 48, 32),
      new THREE.MeshLambertMaterial({ map: cloudTexture(), transparent: true, depthWrite: false })
    );
    surface.add(clouds);
    spinners.push({ mesh: clouds, dayHours: data.dayHours * 0.92 });
  }

  // atmosphere glow
  if (data.atmo) {
    surface.add(makeAtmosphere(R * data.atmo.scale, data.atmo.color, data.atmo.intensity));
  }

  // rings
  if (data.rings) {
    surface.add(makeRingMesh(R * data.rings.inner, R * data.rings.outer, data.rings.kind));
  }

  // orbit line
  const line = makeOrbitLine(data, data.color, type === 'Dwarf planet' ? 0.16 : 0.32);
  orbitLinesGroup.add(line);

  // moons
  const moonRecs = [];
  let outerMoonDist = 0;
  for (const m of data.moons || []) {
    const mR = clamp(displayRadius(m.r), 0.3, 2.2) * (m.rScale || 1);
    const factor = Math.max(2.6, 2.4 + 3.2 * Math.log10(m.a / data.radiusKm));
    const dist = R * factor;
    outerMoonDist = Math.max(outerMoonDist, dist);

    const plane = new THREE.Group();          // orbital inclination
    plane.rotation.x = (m.inc || 0) * DEG;
    tiltGroup.add(plane);
    const pivot = new THREE.Group();
    plane.add(pivot);

    const mtex = rockyTexture(Object.assign({ w: 512, h: 256 }, m.topts));
    const mmesh = new THREE.Mesh(
      new THREE.SphereGeometry(mR, 24, 16),
      new THREE.MeshPhongMaterial({ map: mtex, shininess: 3, bumpMap: mtex, bumpScale: 0.015 * mR })
    );
    if (m.scale) mmesh.scale.set(...m.scale);
    mmesh.position.x = dist;
    pivot.add(mmesh);
    // pivot rotation makes the same face point at the planet => tidal locking, free of charge

    const mrec = {
      name: m.name, type: 'Moon', obj: mmesh, mesh: mmesh, system,
      parentName: data.name, rAU: null,
      info: { type: 'Moon of ' + data.name, periodText: Math.abs(m.T).toFixed(2) + ' days',
              radiusText: m.r.toFixed(0) + ' km', dayText: 'tidally locked', note: '' }
    };
    const mline = makeMoonOrbitLine(dist);
    plane.add(mline);
    moonOrbitLines.push(mline);

    mrec.displayR = mR;
    mrec.zoomDist = Math.max(mR * 8, 8);
    mrec.orbitKmText = m.a.toLocaleString('en-US') + ' km from ' + data.name;
    registerBody(mrec);
    moonRecs.push(mrec);
    moonAnims.push({ pivot, M0: (m.name.length * 47) % 360, T: m.T });
    addLabel(mrec, mR * 1.8);
  }

  const moonsText = data.moonsKnownText || ((data.moons && data.moons.length)
    ? data.moons.length + ': ' + data.moons.map((m) => m.name).join(', ')
    : 'None');
  const rec = {
    name: data.name, type, obj: system, mesh, system, rAU: null, data,
    displayR: R,
    zoomDist: Math.max(R * 7, 10) + outerMoonDist + (data.rings ? R * data.rings.outer : 0),
    moonsText,
    info: {
      type, periodText: periodText(data.a), radiusText: data.radiusKm.toFixed(0) + ' km',
      dayText: dayText(data.dayHours), note: data.note || ''
    },
    surface
  };
  registerBody(rec);
  addLabel(rec, R * 1.9 + (data.rings ? R * data.rings.outer : 0));
  return rec;
}

const planetRecs = PLANETS.map((p) => buildBody(p, 'Planet'));
const dwarfRecs = DWARFS.map((d) => buildBody(d, 'Dwarf planet'));

/* Sun record */
const sunRec = {
  name: 'Sun', type: 'Star', obj: sunGroup, mesh: sunMesh, rAU: 0,
  displayR: SUN_R, zoomDist: SUN_R * 7, moonsText: '—',
  info: { type: 'G2V star', periodText: '—', radiusText: '696,340 km',
          dayText: '~25.4 days (equator)', note: 'Contains 99.86% of the total mass of the Solar System.' }
};
registerBody(sunRec);
addLabel(sunRec, SUN_R * 1.6);

/* ============================================================
   ASTEROID BELT (instanced shells, Keplerian shear)
   ============================================================ */
export const beltGroup = new THREE.Group();
scene.add(beltGroup);
export const beltShells = [];
{
  const rockGeo = new THREE.DodecahedronGeometry(1, 0);
  const rockMat = new THREE.MeshStandardMaterial({
    color: 0xc0b29c, roughness: 0.9, metalness: 0.05, flatShading: true,
    emissive: 0x3a3025, emissiveIntensity: 0.5
  });
  const rand = mulberry32(20240);
  const SHELLS = 12, PER = 450;
  const gaps = [[2.50, 0.035], [2.82, 0.03], [2.95, 0.02], [3.27, 0.03]]; // Kirkwood gaps
  for (let s = 0; s < SHELLS; s++) {
    const a = 2.06 + (3.34 - 2.06) * ((s + 0.5) / SHELLS) + (rand() - 0.5) * 0.06;
    const grp = new THREE.Group();
    grp.rotation.x = (rand() - 0.5) * 0.12;
    grp.rotation.z = (rand() - 0.5) * 0.12;
    beltGroup.add(grp);
    const im = new THREE.InstancedMesh(rockGeo, rockMat, PER);
    const M = new THREE.Matrix4(), Q = new THREE.Quaternion(), E = new THREE.Euler();
    const P = new THREE.Vector3(), S = new THREE.Vector3();
    let placed = 0;
    for (let k = 0; k < PER; k++) {
      // carve out the Kirkwood gaps probabilistically
      if (gaps.some(([gc, gw]) => Math.abs(a - gc) < gw) && rand() < 0.82) continue;
      const th = rand() * TAU;
      const rr = (a + (rand() - 0.5) * 0.1) * AU;
      P.set(rr * Math.cos(th), (rand() - 0.5) * 8, rr * Math.sin(th));
      E.set(rand() * TAU, rand() * TAU, rand() * TAU);
      Q.setFromEuler(E);
      const sc = 0.45 + rand() * rand() * 1.15;
      S.set(sc, sc * (0.7 + rand() * 0.6), sc);
      M.compose(P, Q, S);
      im.setMatrixAt(placed++, M);
    }
    im.count = placed;
    im.instanceMatrix.needsUpdate = true;
    grp.add(im);
    beltShells.push({ grp, n: TAU / (SIDEREAL_YEAR * Math.pow(a, 1.5)), phase: rand() * TAU });
  }

  // faint dust disk so the belt reads clearly at solar-system distance
  {
    const W = 256;
    const c = makeCanvas(W, 2);
    const cx = c.getContext('2d');
    const img = cx.createImageData(W, 2);
    const d = img.data;
    const { noise } = makeNoise(31337, 64);
    for (let x = 0; x < W; x++) {
      const u = x / W;
      const env = Math.sin(Math.PI * u);
      const a = clamp(0.16 * env * (0.6 + 0.4 * noise(u * 64, 1.7)), 0, 1);
      for (let y = 0; y < 2; y++) {
        const i = (y * W + x) * 4;
        d[i] = 176; d[i + 1] = 158; d[i + 2] = 132; d[i + 3] = a * 255;
      }
    }
    cx.putImageData(img, 0, 0);
    const t = new THREE.CanvasTexture(c);
    t.colorSpace = THREE.SRGBColorSpace;
    const rIn = 2.06 * AU, rOut = 3.34 * AU;
    const g = new THREE.RingGeometry(rIn, rOut, 160, 1);
    const pos = g.attributes.position, uv = g.attributes.uv, v = new THREE.Vector3();
    for (let i = 0; i < pos.count; i++) {
      v.fromBufferAttribute(pos, i);
      uv.setXY(i, (v.length() - rIn) / (rOut - rIn), 0.5);
    }
    uv.needsUpdate = true;
    const disk = new THREE.Mesh(g, new THREE.MeshBasicMaterial({
      map: t, transparent: true, side: THREE.DoubleSide, depthWrite: false, opacity: 0.85
    }));
    disk.rotation.x = -Math.PI / 2;
    beltGroup.add(disk);
  }
}
