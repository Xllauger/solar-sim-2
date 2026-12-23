/* ============================================================
   ENTRY POINT & ANIMATION LOOP
   Importing scene.js builds the renderer + Sun, bodies.js builds
   the planets/moons/belt, ui.js wires the DOM; then we animate.
   ============================================================ */
import * as THREE from 'three';
import { TAU, DEG } from './util.js';
import { bodies, spinners, moonAnims, labelSprites, sim } from './state.js';
import { keplerState, toScene } from './kepler.js';
import { renderer, scene, camera, controls, sunMesh, labelGroup, prevFollowPos, tmpA, tmpB } from './scene.js';
import { beltShells } from './bodies.js';
import { updateDate, updateInfoDist } from './ui.js';

const clock = new THREE.Clock();
let lastUI = 0;

function updateLabels() {
  for (const { sprite, body, rOffset } of labelSprites) {
    // moon labels only appear when zoomed in near their planet, so they
    // don't clutter the planet labels at solar-system scale
    if (body.parentRec) {
      body.parentRec.obj.getWorldPosition(tmpB);
      if (camera.position.distanceTo(tmpB) > 170) { sprite.visible = false; continue; }
    }
    body.obj.getWorldPosition(tmpA);
    const d = camera.position.distanceTo(tmpA);
    const s = d * (body.parentRec ? 0.018 : 0.024);
    sprite.scale.set(s * (320 / 84), s, 1);
    sprite.visible = true;
    const lift = rOffset * (body.surface ? sim.sizeMul : 1) + d * 0.009;
    sprite.position.set(tmpA.x, tmpA.y + lift, tmpA.z);
  }
}

function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(clock.getDelta(), 0.1);
  if (sim.running) sim.days += sim.speed * dt;

  /* orbital positions (Kepler) */
  for (const rec of bodies) {
    if (rec.data && rec.data.a !== undefined) {
      const st = keplerState(rec.data, sim.days);
      toScene(st, rec.system.position);
      rec.rAU = st.r;
    }
  }

  /* rotations — absolute functions of sim time, so speed changes never jump.
     Real rates are soft-capped (~1.2 rot/day asymptote) so fast rotators like
     Haumea (3.9 h day → 6.1 rot/s) don't strobe at low time speeds,
     while the ordering (Jupiter fastest, Venus slowest) is preserved. */
  for (const s of spinners) {
    const r = 24 / s.dayHours;            // real rotations per sim day
    const v = sim.realRot ? r : (r * 1.2) / (1.2 + Math.abs(r));
    s.mesh.rotation.y = ((sim.days * v) * TAU) % TAU;
  }
  for (const m of moonAnims) {
    m.pivot.rotation.y = ((m.M0 + 360 * sim.days / m.T) % 360) * DEG;
  }
  sunMesh.rotation.y = ((sim.days / 25.38) * TAU) % TAU;

  /* belts */
  for (const sh of beltShells) sh.grp.rotation.y = (sh.n * sim.days + sh.phase) % TAU;

  /* camera follow */
  if (sim.followBody) {
    sim.followBody.obj.getWorldPosition(tmpA);
    tmpB.copy(tmpA).sub(prevFollowPos);
    camera.position.add(tmpB);
    controls.target.copy(tmpA);
    prevFollowPos.copy(tmpA);
  }
  controls.update();

  if (labelGroup.visible) updateLabels();
  renderer.render(scene, camera);

  const now = performance.now();
  if (now - lastUI > 150) {
    lastUI = now;
    updateDate();
    updateInfoDist();
  }
}

window.__solarReady = true;
document.getElementById('loading').style.display = 'none';
updateDate();
animate();
