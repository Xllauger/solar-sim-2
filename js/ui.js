/* ============================================================
   UI / SELECTION / FOLLOW
   DOM wiring: focus dropdown, click-to-follow, sliders,
   checkboxes, keyboard shortcuts, resize, info panel.
   ============================================================ */
import * as THREE from 'three';
import { J2000_MS, AU_KM } from './util.js';
import { bodies, pickables, moonOrbitLines, sim } from './state.js';
import { renderer, camera, controls, orbitLinesGroup, labelGroup, prevFollowPos, tmpA, tmpB } from './scene.js';
import { beltGroup } from './bodies.js';

const byName = {};
for (const b of bodies) byName[b.name] = b;
for (const b of bodies) if (b.parentName) b.parentRec = byName[b.parentName];

const $ = (id) => document.getElementById(id);
const dateEl = $('date'), infoEl = $('info');
const speedEl = $('speed'), speedLabel = $('speedLabel');
const sizeEl = $('sizeMul'), sizeLabel = $('sizeLabel');
const focusSel = $('focusSel');

const SPEED_STOPS = [
  { dps: 1 / 24, label: '1 hour/s' },
  { dps: 1, label: '1 day/s' },
  { dps: 7, label: '7 days/s' },
  { dps: 30, label: '30 days/s' },
  { dps: 365.25, label: '1 year/s' }
];
sim.speed = SPEED_STOPS[+speedEl.value].dps; // sync with the slider; state lives in js/state.js

/* focus dropdown (grouped) */
{
  const groups = { 'Star': [], 'Planet': [], 'Dwarf planet': [], 'Moon': [] };
  for (const b of bodies) groups[b.type].push(b);
  for (const g of Object.keys(groups)) {
    if (!groups[g].length) continue;
    const og = document.createElement('optgroup');
    og.label = g + 's';
    for (const b of groups[g]) {
      const op = document.createElement('option');
      op.value = b.name;
      op.textContent = b.name;
      og.appendChild(op);
    }
    focusSel.appendChild(og);
  }
}
focusSel.addEventListener('change', () => {
  if (focusSel.value === 'free') {
    sim.followBody = null;
    sim.focused = null;
    infoEl.style.display = 'none';
  } else if (byName[focusSel.value]) {
    selectBody(byName[focusSel.value]);
  }
});

function selectBody(rec) {
  sim.focused = rec;
  sim.followBody = rec;
  rec.obj.getWorldPosition(prevFollowPos);
  // center on the body and zoom to a good viewing distance
  controls.target.copy(prevFollowPos);
  tmpA.copy(camera.position).sub(prevFollowPos);
  if (tmpA.lengthSq() < 1e-6) tmpA.set(0, 0.4, 1);
  tmpA.normalize();
  tmpA.y += 0.25;
  tmpA.normalize();
  camera.position.copy(prevFollowPos).addScaledVector(tmpA, rec.zoomDist || 60);
  $('infoName').textContent = rec.name;
  $('infoType').textContent = rec.info.type;
  $('infoPeriod').textContent = rec.info.periodText;
  $('infoRadius').textContent = rec.info.radiusText;
  $('infoDay').textContent = rec.info.dayText;
  $('infoTilt').textContent = rec.data ? rec.data.tilt.toFixed(1) + '°' : '—';
  if (rec.parentName) {
    $('rowOrbitR').style.display = '';
    $('infoOrbitR').textContent = rec.orbitKmText;
    $('infoMoons').textContent = '—';
  } else {
    $('rowOrbitR').style.display = 'none';
    $('infoMoons').textContent = rec.moonsText || '—';
  }
  $('infoNote').textContent = rec.info.note;
  infoEl.style.display = 'block';
  if (byName[rec.name] && focusSel.querySelector('option[value="' + rec.name + '"]')) {
    focusSel.value = rec.name;
  }
}

/* click to follow */
const raycaster = new THREE.Raycaster();
const pointerNDC = new THREE.Vector2();
let downX = 0, downY = 0;
renderer.domElement.addEventListener('pointerdown', (e) => { downX = e.clientX; downY = e.clientY; });
renderer.domElement.addEventListener('pointerup', (e) => {
  if (Math.hypot(e.clientX - downX, e.clientY - downY) > 6) return; // it was a drag
  pointerNDC.set((e.clientX / window.innerWidth) * 2 - 1, -(e.clientY / window.innerHeight) * 2 + 1);
  raycaster.setFromCamera(pointerNDC, camera);
  const hits = raycaster.intersectObjects(pickables, false);
  if (hits.length) selectBody(hits[0].object.userData.body);
});

/* controls */
function updateSpeedLabel() {
  speedLabel.textContent = SPEED_STOPS[+speedEl.value].label;
}
speedEl.addEventListener('input', () => { sim.speed = SPEED_STOPS[+speedEl.value].dps; updateSpeedLabel(); });
updateSpeedLabel();

$('centerBtn').addEventListener('click', resetView);
function resetView() {
  sim.followBody = null;
  sim.focused = null;
  infoEl.style.display = 'none';
  focusSel.value = 'free';
  controls.target.set(0, 0, 0);
  camera.position.set(0, 620, 1450);
}
function togglePause() {
  sim.running = !sim.running;
  dateEl.style.color = sim.running ? '' : '#ff9f9f';
}
$('nowBtn').addEventListener('click', () => { sim.days = (Date.now() - J2000_MS) / 86400000; });

sizeEl.addEventListener('input', () => {
  sim.sizeMul = parseFloat(sizeEl.value);
  sizeLabel.textContent = '×' + sim.sizeMul.toFixed(1);
  for (const rec of bodies) if (rec.surface) rec.surface.scale.setScalar(sim.sizeMul);
});

$('chkOrbits').addEventListener('change', (e) => { orbitLinesGroup.visible = e.target.checked; });
$('chkLabels').addEventListener('change', (e) => { labelGroup.visible = e.target.checked; });
$('chkBelt').addEventListener('change', (e) => { beltGroup.visible = e.target.checked; });
$('chkMoonOrbits').addEventListener('change', (e) => {
  for (const l of moonOrbitLines) l.visible = e.target.checked;
});
$('chkRealRot').addEventListener('change', (e) => { sim.realRot = e.target.checked; });

window.addEventListener('keydown', (e) => {
  if (e.code === 'Space') { e.preventDefault(); togglePause(); }
  else if (e.code === 'KeyO') { const c = $('chkOrbits'); c.checked = !c.checked; orbitLinesGroup.visible = c.checked; }
  else if (e.code === 'KeyL') { const c = $('chkLabels'); c.checked = !c.checked; labelGroup.visible = c.checked; }
  else if (e.code === 'KeyM') { const c = $('chkMoonOrbits'); c.checked = !c.checked; for (const l of moonOrbitLines) l.visible = c.checked; }
  else if (e.code === 'KeyC') { resetView(); }
});

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight);
});

export function updateDate() {
  const d = new Date(J2000_MS + sim.days * 86400000);
  if (isNaN(d)) return;
  dateEl.textContent = d.toISOString().slice(0, sim.speed < 1 ? 19 : 16).replace('T', ' ') + ' UTC';
}
export function updateInfoDist() {
  if (!sim.focused) return;
  let rAU = sim.focused.rAU;
  if ((rAU === null || rAU === undefined) && sim.focused.parentRec) rAU = sim.focused.parentRec.rAU;
  $('infoDist').textContent = sim.focused.type === 'Star'
    ? 'center of the system'
    : (rAU !== null && rAU !== undefined
      ? rAU.toFixed(3) + ' AU · ' + (rAU * AU_KM / 1e6).toFixed(1) + ' million km'
      : '—');
}
