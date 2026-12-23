/* ============================================================
   BODY CATALOG
   Orbital elements are approximate J2000 values (a [AU], e,
   i/Ω/ϖ/L in degrees). L0 = mean longitude at J2000.
   ============================================================ */
export const PLANETS = [
  {
    name: 'Mercury', a: 0.38709927, e: 0.20563593, i: 7.005, node: 48.331, peri: 77.458, L0: 252.250,
    radiusKm: 2439.7, tilt: 0.03, dayHours: 1407.6, color: 0x9c8e82,
    note: 'Smallest planet; extremes of temperature (−173 °C to 427 °C) and no real atmosphere.',
    moonsKnownText: 'No moons',
    tex: { seed: 11, base: [138, 133, 128], variation: 0.55, craters: { count: 130, maxR: 16 } },
    moons: []
  },
  {
    name: 'Venus', a: 0.72333566, e: 0.00677672, i: 3.395, node: 76.680, peri: 131.565, L0: 181.979,
    radiusKm: 6051.8, tilt: 177.4, dayHours: -5832.5, color: 0xe3c78f,
    note: 'Hottest planet (~465 °C); spins retrograde under a crushing CO₂ atmosphere.',
    moonsKnownText: 'No moons',
    gas: {
      seed: 22, turb: 16,
      palette: [[-90, '#d8b87e'], [-45, '#e2c48e'], [0, '#ecd7a4'], [45, '#e0c28a'], [90, '#d4b47a']]
    },
    atmo: { color: 0xe8cf9a, scale: 1.055, intensity: 0.5 },
    moons: []
  },
  {
    name: 'Earth', a: 1.00000261, e: 0.01671123, i: 0.0, node: 0.0, peri: 102.938, L0: 100.464,
    radiusKm: 6371, tilt: 23.44, dayHours: 23.9345, color: 0x6aa0e8,
    note: 'The only known world with life; 71% of its surface is ocean.',
    moonsKnownText: '1 known: Moon',
    earth: true,
    atmo: { color: 0x6db1ff, scale: 1.06, intensity: 0.9 },
    moons: [
      { name: 'Moon', r: 1737.4, a: 384400, T: 27.322, inc: 2,
        topts: { seed: 33, base: [139, 135, 130], variation: 0.5, craters: { count: 95, maxR: 15 } } }
    ]
  },
  {
    name: 'Mars', a: 1.52371034, e: 0.09339410, i: 1.850, node: 49.560, peri: 336.056, L0: 355.453,
    radiusKm: 3389.5, tilt: 25.19, dayHours: 24.6229, color: 0xd16b3c,
    note: 'Home of Olympus Mons, the tallest volcano in the Solar System.',
    moonsKnownText: '2 known: Phobos, Deimos',
    tex: {
      seed: 44, base: [181, 98, 58], variation: 0.45, tint: [122, 66, 40], tintAmt: 0.55,
      craters: { count: 45, maxR: 10, dark: 'rgba(40,20,10,0.3)' },
      cap: { lat: 70, color: [240, 240, 235], hemi: 'B', soft: 7 }
    },
    moons: [
      { name: 'Phobos', r: 11.3, a: 9376, T: 0.3189, inc: 1.1, rScale: 0.55, scale: [1.25, 0.85, 0.75],
        topts: { seed: 55, base: [128, 116, 104], variation: 0.6, w: 256, h: 128, craters: { count: 25, maxR: 10 } } },
      { name: 'Deimos', r: 6.2, a: 23463, T: 1.2624, inc: 1.8, rScale: 0.5, scale: [1.2, 0.9, 0.8],
        topts: { seed: 66, base: [140, 128, 114], variation: 0.6, w: 256, h: 128, craters: { count: 18, maxR: 9 } } }
    ]
  },
  {
    name: 'Jupiter', a: 5.20288700, e: 0.04838624, i: 1.304, node: 100.556, peri: 14.728, L0: 34.396,
    radiusKm: 69911, tilt: 3.13, dayHours: 9.9259, color: 0xd8a870,
    note: 'The Great Red Spot is a storm wider than Earth; strongest magnetic field of any planet.',
    moonsKnownText: '~95 known — modelled: Io, Europa, Ganymede, Callisto',
    gas: {
      seed: 77, turb: 7,
      palette: [[-90, '#a6937f'], [-72, '#c4b09a'], [-58, '#9d8574'], [-45, '#d9c8b0'], [-32, '#b08e73'],
                [-22, '#e6d8c2'], [-12, '#c39a72'], [0, '#e9dcc4'], [12, '#c8a077'], [22, '#e4d5bd'],
                [32, '#a98a70'], [45, '#d5c4ab'], [58, '#9c8676'], [72, '#c2ae98'], [90, '#a08d7a']],
      spot: { lat: -22, lon: 65, w: 58, h: 26, core: '#c15a33', mid: '#a34526', rim: 'rgba(232,222,202,0.5)', swirl: 'rgba(255,220,190,0.25)', rot: -8 }
    },
    rings: { kind: 'jupiter', inner: 1.40, outer: 1.80 },
    moons: [
      { name: 'Io', r: 1821.6, a: 421700, T: 1.769, inc: 0.05,
        topts: { seed: 88, base: [201, 176, 74], variation: 0.35, tint: [122, 74, 34], tintAmt: 0.55,
                 craters: { count: 22, maxR: 6, dark: 'rgba(60,30,10,0.5)' }, brightSpots: { count: 14, color: 'rgba(240,238,220,0.5)', maxR: 5 } } },
      { name: 'Europa', r: 1560.8, a: 671034, T: 3.551, inc: 0.47,
        topts: { seed: 99, base: [216, 207, 192], variation: 0.25, linea: { count: 42, color: 'rgba(168,111,77,0.5)', width: 2 },
                 craters: { count: 6, maxR: 5 } } },
      { name: 'Ganymede', r: 2634.1, a: 1070412, T: 7.155, inc: 0.2,
        topts: { seed: 111, base: [154, 141, 125], variation: 0.45, tint: [95, 84, 72], tintAmt: 0.5,
                 craters: { count: 30, maxR: 8 } } },
      { name: 'Callisto', r: 2410.3, a: 1882709, T: 16.689, inc: 0.19,
        topts: { seed: 122, base: [111, 103, 95], variation: 0.5, brightSpots: { count: 70, maxR: 3 },
                 craters: { count: 40, maxR: 9 } } }
    ]
  },
  {
    name: 'Saturn', a: 9.53667594, e: 0.05386179, i: 2.486, node: 113.715, peri: 92.599, L0: 49.954,
    radiusKm: 58232, tilt: 26.73, dayHours: 10.656, color: 0xe0cda2,
    note: 'Its average density is lower than water; the rings are mostly water ice.',
    moonsKnownText: '~274 known — modelled: Mimas, Enceladus, Tethys, Dione, Rhea, Titan, Iapetus',
    gas: {
      seed: 133, turb: 4.5,
      palette: [[-90, '#b3a179'], [-60, '#d6c497'], [-30, '#e4d6ae'], [0, '#eadfbc'], [30, '#ddcda2'], [60, '#cbb98d'], [90, '#b09e78']]
    },
    rings: { kind: 'saturn', inner: 1.24, outer: 2.35 },
    moons: [
      { name: 'Mimas', r: 198.2, a: 185540, T: 0.942, inc: 1.5,
        topts: { seed: 144, base: [196, 192, 186], variation: 0.45, craters: { count: 30, maxR: 12 } } },
      { name: 'Enceladus', r: 252.1, a: 237948, T: 1.370, inc: 0.02,
        topts: { seed: 155, base: [232, 240, 242], variation: 0.2, stripes: { count: 4, color: 'rgba(120,190,210,0.8)', region: [0.60, 0.82] },
                 craters: { count: 8, maxR: 5 } } },
      { name: 'Tethys', r: 531.0, a: 294672, T: 1.888, inc: 1.1,
        topts: { seed: 166, base: [205, 202, 196], variation: 0.4, craters: { count: 28, maxR: 11 } } },
      { name: 'Dione', r: 561.4, a: 377422, T: 2.737, inc: 0.02,
        topts: { seed: 177, base: [192, 188, 182], variation: 0.45, linea: { count: 12, color: 'rgba(230,230,235,0.4)', width: 1.5 },
                 craters: { count: 20, maxR: 8 } } },
      { name: 'Rhea', r: 763.8, a: 527108, T: 4.518, inc: 0.35,
        topts: { seed: 188, base: [198, 194, 188], variation: 0.45, craters: { count: 35, maxR: 10 } } },
      { name: 'Titan', r: 2574.7, a: 1221870, T: 15.945, inc: 0.33,
        topts: { seed: 199, base: [217, 162, 74], variation: 0.18 } },
      { name: 'Iapetus', r: 734.5, a: 3560824, T: 79.321, inc: 8.0,
        topts: { seed: 211, base: [150, 138, 122], variation: 0.4, twoTone: { a: [184, 168, 144], b: [88, 72, 60] },
                 craters: { count: 18, maxR: 8 } } }
    ]
  },
  {
    name: 'Uranus', a: 19.18916464, e: 0.04725744, i: 0.773, node: 74.006, peri: 170.954, L0: 314.203,
    radiusKm: 25362, tilt: 97.77, dayHours: -17.24, color: 0x9fd6d9,
    note: 'Rolls around on its side (98° tilt); coldest planetary atmospheres recorded.',
    moonsKnownText: '~28 known — modelled: Miranda, Ariel, Umbriel, Titania, Oberon',
    gas: {
      seed: 222, turb: 6,
      palette: [[-90, '#8fc9cd'], [-40, '#a5d8da'], [0, '#b2e0e2'], [40, '#9fd2d5'], [90, '#8bc6ca']]
    },
    rings: { kind: 'uranus', inner: 1.50, outer: 2.10 },
    moons: [
      { name: 'Miranda', r: 235.8, a: 129800, T: 1.413, inc: 4.3,
        topts: { seed: 233, base: [196, 192, 188], variation: 0.4, tint: [120, 112, 108], tintAmt: 0.55, craters: { count: 14, maxR: 9 } } },
      { name: 'Ariel', r: 578.9, a: 190900, T: 2.523, inc: 0.04,
        topts: { seed: 244, base: [201, 196, 190], variation: 0.35, linea: { count: 14, color: 'rgba(140,130,125,0.45)', width: 2 },
                 craters: { count: 16, maxR: 7 } } },
      { name: 'Umbriel', r: 584.7, a: 266000, T: 4.144, inc: 0.12,
        topts: { seed: 255, base: [94, 92, 96], variation: 0.4, craters: { count: 20, maxR: 8 } } },
      { name: 'Titania', r: 788.4, a: 435840, T: 8.706, inc: 0.34,
        topts: { seed: 266, base: [168, 160, 152], variation: 0.45, craters: { count: 26, maxR: 10 } } },
      { name: 'Oberon', r: 761.4, a: 583520, T: 13.463, inc: 0.06,
        topts: { seed: 277, base: [150, 142, 134], variation: 0.5, craters: { count: 30, maxR: 11 } } }
    ]
  },
  {
    name: 'Neptune', a: 30.06992276, e: 0.00859048, i: 1.770, node: 131.784, peri: 44.965, L0: 304.880,
    radiusKm: 24622, tilt: 28.32, dayHours: 16.11, color: 0x4a72d8,
    note: 'Fastest winds in the Solar System, up to 2,100 km/h.',
    moonsKnownText: '~16 known — modelled: Triton, Nereid',
    gas: {
      seed: 288, turb: 8,
      palette: [[-90, '#2c4a9e'], [-50, '#3a5fc0'], [-20, '#4a74d8'], [0, '#3f68cc'], [30, '#3556b4'], [60, '#2e4da6'], [90, '#27428f']],
      spot: { lat: -20, lon: 200, w: 42, h: 20, core: '#16255c', mid: '#1d3170', rot: 5 },
      streaks: { count: 10, color: 'rgba(235,240,255,0.55)', latMin: -45, latMax: 45 }
    },
    rings: { kind: 'neptune', inner: 1.70, outer: 2.40 },
    moons: [
      { name: 'Triton', r: 1353.4, a: 354759, T: -5.877, inc: 20,
        topts: { seed: 299, base: [216, 200, 200], variation: 0.3, tint: [130, 100, 110], tintAmt: 0.35,
                 linea: { count: 8, color: 'rgba(240,235,235,0.4)', width: 2 } } },
      { name: 'Nereid', r: 170, a: 5513818, T: 360.13, inc: 12,
        topts: { seed: 311, base: [150, 145, 140], variation: 0.5, w: 256, h: 128, craters: { count: 8, maxR: 6 } } }
    ]
  }
];

/* Dwarf planets (elements approximate) */
export const DWARFS = [
  {
    name: 'Ceres', a: 2.7675, e: 0.0758, i: 10.593, node: 80.33, peri: 73.60, L0: 95.90,
    radiusKm: 469.7, tilt: 4, dayHours: 9.07, color: 0x9a938a,
    note: 'Largest object in the asteroid belt; has bright salt faculae (Occator).',
    moonsKnownText: 'No moons',
    tex: { seed: 404, base: [138, 131, 120], variation: 0.5, craters: { count: 30, maxR: 9 },
           brightSpots: { count: 4, color: 'rgba(245,245,240,0.95)', maxR: 3.5 } },
    moons: []
  },
  {
    name: 'Pluto', a: 39.48211675, e: 0.24882730, i: 17.140, node: 110.304, peri: 224.075, L0: 238.929,
    radiusKm: 1188.3, tilt: 122.53, dayHours: -153.29, color: 0xd8c3a5,
    note: 'Home of Tombaugh Regio, the heart-shaped nitrogen glacier.',
    moonsKnownText: '5 known — modelled: Charon',
    tex: { seed: 415, base: [201, 178, 154], variation: 0.45, tint: [120, 95, 80], tintAmt: 0.45,
           heart: 'rgba(236,224,202,0.9)', craters: { count: 14, maxR: 8 } },
    moons: [
      { name: 'Charon', r: 606, a: 19591, T: 6.387, inc: 0.0,
        topts: { seed: 426, base: [154, 141, 128], variation: 0.45,
                 cap: { lat: 62, color: [74, 58, 52], hemi: 'N', soft: 7 }, craters: { count: 18, maxR: 9 } } }
    ]
  },
  {
    name: 'Haumea', a: 43.13, e: 0.1913, i: 28.19, node: 121.70, peri: 200.0, L0: 150.0,
    radiusKm: 766, tilt: 70, dayHours: 3.917, color: 0xd8d0c8,
    note: 'Elongated, ice-covered; rotates once every ~3.9 hours.',
    moonsKnownText: '2 known (Hiʻiaka, Namaka) — none modelled',
    tex: { seed: 437, base: [216, 210, 200], variation: 0.3, craters: { count: 8, maxR: 6 } },
    elong: [1.3, 0.78, 0.78],
    moons: []
  },
  {
    name: 'Makemake', a: 45.43, e: 0.160, i: 29.0, node: 79.30, peri: 100.0, L0: 210.0,
    radiusKm: 715, tilt: 0, dayHours: 22.83, color: 0xc9a186,
    note: 'Bright, reddish world covered in methane ice.',
    moonsKnownText: '1 known — none modelled',
    tex: { seed: 448, base: [201, 161, 134], variation: 0.4, tint: [140, 100, 84], tintAmt: 0.4,
           craters: { count: 6, maxR: 5 } },
    moons: []
  },
  {
    name: 'Eris', a: 67.78, e: 0.4407, i: 44.04, node: 35.95, peri: 151.0, L0: 10.0,
    radiusKm: 1163, tilt: 78, dayHours: 25.9, color: 0xcfc8bd,
    note: 'Most massive dwarf planet — slightly more massive than Pluto; scattered disc object.',
    moonsKnownText: '1 known — modelled: Dysnomia',
    tex: { seed: 459, base: [207, 200, 189], variation: 0.3, craters: { count: 8, maxR: 5 } },
    moons: [
      { name: 'Dysnomia', r: 175, a: 37273, T: 15.788, inc: 20,
        topts: { seed: 470, base: [90, 88, 86], variation: 0.5, w: 256, h: 128, craters: { count: 8, maxR: 6 } } }
    ]
  }
];
