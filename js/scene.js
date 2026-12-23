/* ============================================================
   RENDERER / SCENE / CAMERA / LIGHTS
   ============================================================ */
import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { TAU, mulberry32 } from './util.js';
import { sunTexture, glowTexture, setMaxAnisotropy } from './textures.js';

/* Let the browser paint the loading overlay before the synchronous
   procedural-texture generation blocks the main thread. */
await new Promise((resolve) => setTimeout(resolve, 60));

export let renderer;
try {
  renderer = new THREE.WebGLRenderer({ antialias: true, logarithmicDepthBuffer: true });
} catch (e) {
  const el = document.getElementById('err');
  el.style.display = 'grid';
  el.textContent = 'WebGL is not available: ' + e.message;
  throw e;
}
renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
renderer.setSize(window.innerWidth, window.innerHeight);
renderer.setClearColor(0x02040a);
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.1;
document.body.appendChild(renderer.domElement);
setMaxAnisotropy(renderer.capabilities.getMaxAnisotropy());

export const scene = new THREE.Scene();
export const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 2, 400000);
camera.position.set(0, 620, 1450);

export const controls = new OrbitControls(camera, renderer.domElement);
controls.enableDamping = true;
controls.dampingFactor = 0.08;
controls.minDistance = 4;
controls.maxDistance = 250000;

/* Sun light: decay 0 so outer planets stay lit; cool faint ambient for night sides */
const sunLight = new THREE.PointLight(0xfff2dd, 2.6, 0, 0);
scene.add(sunLight);
scene.add(new THREE.AmbientLight(0x2a3550, 0.55));

function makeStars(count, radius, size, bright) {
  const pos = new Float32Array(count * 3);
  const col = new Float32Array(count * 3);
  const rand = mulberry32(bright ? 4242 : 99);
  for (let i = 0; i < count; i++) {
    const th = rand() * TAU;
    const ph = Math.acos(2 * rand() - 1);
    const r = radius * (0.9 + 0.1 * rand());
    pos[i * 3] = r * Math.sin(ph) * Math.cos(th);
    pos[i * 3 + 1] = r * Math.cos(ph);
    pos[i * 3 + 2] = r * Math.sin(ph) * Math.sin(th);
    const t = rand();
    let c = [1, 1, 1];
    if (t < 0.12) c = [0.72, 0.8, 1];        // blue
    else if (t < 0.22) c = [1, 0.88, 0.7];   // warm
    const m = bright ? 0.75 + 0.25 * rand() : 0.35 + 0.65 * rand() * rand();
    col[i * 3] = c[0] * m; col[i * 3 + 1] = c[1] * m; col[i * 3 + 2] = c[2] * m;
  }
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
  const mat = new THREE.PointsMaterial({
    size, sizeAttenuation: false, vertexColors: true,
    transparent: true, opacity: bright ? 0.95 : 0.8, depthWrite: false
  });
  return new THREE.Points(geo, mat);
}
scene.add(makeStars(9000, 150000, 1.7, false));
scene.add(makeStars(350, 149000, 3.4, true));

export const SUN_R = 16; // display radius (real: 0.00465 AU ≈ 0.74 units — exaggerated)
export const sunGroup = new THREE.Group();
export const sunMesh = new THREE.Mesh(
  new THREE.SphereGeometry(SUN_R, 48, 32),
  new THREE.MeshBasicMaterial({ map: sunTexture() })
);
sunGroup.add(sunMesh);
const glow = new THREE.Sprite(new THREE.SpriteMaterial({
  map: glowTexture('rgba(255,235,180,1)', 'rgba(255,140,40,0.28)'),
  blending: THREE.AdditiveBlending, depthWrite: false, transparent: true
}));
glow.scale.setScalar(SUN_R * 7);
sunGroup.add(glow);
scene.add(sunGroup);

export const orbitLinesGroup = new THREE.Group();
export const labelGroup = new THREE.Group();
scene.add(orbitLinesGroup, labelGroup);

/* Shared scratch vectors (camera follow + label layout). */
export const prevFollowPos = new THREE.Vector3();
export const tmpA = new THREE.Vector3();
export const tmpB = new THREE.Vector3();
