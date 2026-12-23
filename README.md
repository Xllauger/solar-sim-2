# Solar System Simulator (Three.js)

A self-contained, realistic solar system simulator in a single `index.html`.

## Run it

The code is split into ES modules, so the page must be served over HTTP —
opening `index.html` directly via `file://` will **not** work (browsers block
module imports from `file://` pages). From the project folder:

    npx serve            # or: python -m http.server

then open the printed URL in any modern browser (Chrome, Edge, Firefox).
An internet connection is required once, to fetch Three.js r160 from the jsDelivr CDN.
A loading overlay is shown while the procedural textures are generated (a few seconds).

## Project structure

```
index.html          page shell + import map (Three.js r160 from CDN)
css/style.css       all styling
js/util.js          constants & small helpers (PRNG, value noise/fBm, color math)
js/textures.js      procedural canvas textures (planets, rings, Sun, labels)
js/kepler.js        Keplerian orbital mechanics & orbit lines
js/data.js          body catalog (orbital elements, descriptions)
js/state.js         shared registries & simulation state
js/scene.js         renderer, scene, camera, lights, starfield, Sun
js/bodies.js        body factory (planets, moons, rings, atmospheres) & asteroid belt
js/ui.js            DOM controls, selection, follow, info panel
js/main.js          entry point & animation loop
js/load-hint.js     CDN fallback hint (classic script)
```

## What's inside

**Realistic orbits** — every body follows true Keplerian motion:
- Classical orbital elements (a, e, i, Ω, ϖ, L₀ — approximate J2000 values)
- Mean anomaly → eccentric anomaly via Newton–Raphson on `M = E − e·sin E`
- True anomaly, radius `r = a(1 − e·cos E)`, and full 3D rotation by ω, i, Ω
- Periods from Kepler's third law: `T = a^1.5` sidereal years
- The simulation starts at the **current real date**, so planets sit at (approximate)
  their real positions today.

**Realistic appearances** (all textures generated procedurally on canvas — no downloads):
- Jupiter with turbulent cloud bands and the **Great Red Spot**
- **Rings** for all four ringed planets: Saturn (with Cassini, Encke gaps),
  Uranus (narrow dark rings, tilted 98°), Neptune (arcs/rings), Jupiter (faint halo)
- Earth with continents, ice caps, rotating cloud layer and atmosphere glow
- Venus' thick cream atmosphere, Mars' polar caps and dark regions, etc.
- Correct axial tilts (Uranus rolls on its side), retrograde spins (Venus),
  day lengths, and tidal locking for all moons

**Moons** (22): Moon · Phobos, Deimos · Io, Europa, Ganymede, Callisto ·
Mimas, Enceladus (tiger stripes), Tethys, Dione, Rhea, Titan (orange haze),
Iapetus (two-tone) · Miranda, Ariel, Umbriel, Titania, Oberon ·
Triton (retrograde), Nereid · Charon (dark polar cap), Dysnomia

**Dwarf planets**: Ceres (with bright Occator faculae), Pluto (with the heart of
Tombaugh Regio), Haumea (elongated mesh), Makemake, Eris

**Belts**: instanced-mesh asteroid belt with Keplerian shear, Kirkwood gaps and
a faint dust disk so it reads clearly from solar-system distance.

## Controls

| Action | |
|---|---|
| Drag / wheel / right-drag | rotate / zoom / pan |
| Click a body | center, zoom in & follow it |
| Focus dropdown | jump to any body, incl. moons |
| Space | pause / resume |
| Speed slider | 5 quantized speeds: 1 hour/s (default), 1 day/s, 7 days/s, 30 days/s, 1 year/s |
| Size slider | exaggerate planet sizes ×0.4–×3 |
| O / L / M | toggle orbit lines / labels / moon orbits |
| Real rotation speed checkbox | use true day lengths for spins (default off: soft-capped, viewable) |
| Now button | reset the clock to the current date |

The info panel shows live heliocentric distance, orbital period, radius,
day length, axial tilt, the moons modelled for each body (with their names),
the orbit radius of any selected moon, and a fact about the body.

## Notes on scale

Distances are linear (160 scene units = 1 AU) so orbit shapes and inclinations
are genuine. Body radii and moon orbital distances are exaggerated (square-root
compressed) — at true scale everything would be invisible dots. The Sun's glow,
starfield, and ACES tone mapping give the visual finish.