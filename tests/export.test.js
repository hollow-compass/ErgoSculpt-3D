import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { CatmullRomCurve3, Vector3 } from 'three';
import { ZONES } from '../src/data/zones.js';
import { validateTriangleMesh } from '../src/export/mesh-validation.js';
import { buildBinaryStl } from '../src/export/stl.js';
import { buildZip } from '../src/export/zip.js';
import { build3mfObjectXml } from '../src/export/three-mf.js';
import { createSculptedTube, createRigidThreadedBossGeometry, getThreadSpecs, createAlignmentDowelMesh, createSculptedRevolutionGeometry, appendSocketRings, flatKeyProfileFn, TRANSVERSE_KEY_FLAT_FRAC, KEY_AZIMUTH_HALF_A, KEY_AZIMUTH_HALF_B, findBlockedDowelsInPieces } from '../src/app.js';

/** Extracts the triangles of a BufferGeometry in the raw (local) unit space. */
function geometryTriangles(geometry) {
  const pos = geometry.attributes.position;
  const idx = geometry.index;
  const triangles = [];
  const count = idx ? idx.count : pos.count;
  for (let i = 0; i < count; i += 3) {
    const a = idx ? idx.getX(i) : i;
    const b = idx ? idx.getX(i + 1) : i + 1;
    const c = idx ? idx.getX(i + 2) : i + 2;
    triangles.push([
      new Vector3().fromBufferAttribute(pos, a),
      new Vector3().fromBufferAttribute(pos, b),
      new Vector3().fromBufferAttribute(pos, c),
    ]);
  }
  return triangles;
}

const cube = [
  [[0,0,0],[0,1,0],[1,1,0]], [[0,0,0],[1,1,0],[1,0,0]],
  [[0,0,1],[1,0,1],[1,1,1]], [[0,0,1],[1,1,1],[0,1,1]],
  [[0,0,0],[1,0,0],[1,0,1]], [[0,0,0],[1,0,1],[0,0,1]],
  [[0,1,0],[0,1,1],[1,1,1]], [[0,1,0],[1,1,1],[1,1,0]],
  [[0,0,0],[0,0,1],[0,1,1]], [[0,0,0],[0,1,1],[0,1,0]],
  [[1,0,0],[1,1,0],[1,1,1]], [[1,0,0],[1,1,1],[1,0,1]],
].map((triangle) => triangle.map(([x, y, z]) => ({ x, y, z })));

test('zone catalog adds legs for thighs and calves in both usage modes', () => {
  assert.equal(ZONES.length, 5);
  const legs = ZONES.find((zone) => zone.id === 'legs');
  assert.ok(legs);
  assert.match(legs.name, /cuisses.*mollets/i);
  assert.match(legs.self.title, /Tambour|Rouleau/);
  assert.match(legs.partner.title, /Tête Double/);
  assert.ok(legs.self.materials.includes('TPU 95A'));
  assert.ok(legs.partner.materials.includes('TPU 95A'));
});

test('Electron accepts a saved legs zone preference', () => {
  // VALID_ZONES a été extrait avec sanitizeSettings dans electron/settings.cjs.
  const settings = readFileSync(new URL('../electron/settings.cjs', import.meta.url), 'utf8');
  assert.match(settings, /VALID_ZONES\s*=\s*new Set\(\[[^\]]*'legs'/);
});

test('Electron loads the app entry under dist/app/', () => {
  const main = readFileSync(new URL('../electron/main.cjs', import.meta.url), 'utf8');
  assert.match(main, /'dist',\s*'app',\s*'index\.html'/);
  assert.doesNotMatch(main, /'dist',\s*'index\.html'/);
});

test('mesh validator accepts a closed, consistently oriented cube', () => {
  assert.equal(validateTriangleMesh(cube).ok, true);
});

test('mesh validator reports open, degenerate, and invalid triangles', () => {
  const open = validateTriangleMesh([cube[0]]);
  assert.equal(open.ok, false);
  assert.equal(open.boundaryEdges, 3);
  const degenerate = validateTriangleMesh([[{x:0,y:0,z:0},{x:1,y:0,z:0},{x:2,y:0,z:0}]]);
  assert.equal(degenerate.degenerateTriangles, 1);
  assert.equal(validateTriangleMesh([[{x:NaN,y:0,z:0},{x:1,y:0,z:0},{x:0,y:1,z:0}]]).invalidTriangles, 1);
});

test('mesh validator counts a triangle with coincident vertices once', () => {
  const duplicated = validateTriangleMesh([[{ x: 0, y: 0, z: 0 }, { x: 0, y: 0, z: 0 }, { x: 1, y: 0, z: 0 }]]);
  assert.equal(duplicated.degenerateTriangles, 1);
  assert.equal(duplicated.ok, false);
});

test('split half of a screwed tool keeps a watertight, non-degenerate mesh', () => {
  // Neck partner prong, screw mode (real rebuild3DModel parameters, intensity = 15)
  const stud = getThreadSpecs(0.94, 1);
  const points = [
    new Vector3(0, -0.04, 0),
    new Vector3(1.15, 0.96, 0),
    new Vector3(1.58, 1.96, 0),
  ];
  const options = {
    radiusFn: (t) => 0.86 * (1 - t) + 0.9976 * t,
    topHeightFn: (t) => 0.68 * (1 - t) + Math.min(0.76, 0.9976 * 0.92) * t,
    collars: [{ t: 0.18, width: 0.06, height: 0.08 }, { t: 0.84, width: 0.05, height: 0.07 }],
    dorsalRib: 0.11,
    dorsalRibRange: [0.06, 0.84],
    chamfer: 0.14,
    tubularSegments: 56,
    radialSegments: 52,
    endStud: stud,
  };

  for (const splitHalf of ['top', 'bottom']) {
    const mesh = createSculptedTube(points, {
      ...options,
      flatZMin: null,
      grooveDepth: 0.17,
      grooveRange: [0.14, 0.86],
      splitHalf,
    });
    const result = validateTriangleMesh(geometryTriangles(mesh.geometry));
    assert.equal(result.invalidTriangles, 0, `${splitHalf}: triangles invalides`);
    assert.equal(result.degenerateTriangles, 0, `${splitHalf}: triangles dégénérés`);
    assert.equal(result.boundaryEdges, 0, `${splitHalf}: arêtes ouvertes`);
    assert.equal(result.nonManifoldEdges, 0, `${splitHalf}: arêtes non-manifold`);
    assert.equal(result.inconsistentEdges, 0, `${splitHalf}: arêtes incohérentes`);
    assert.equal(result.ok, true, `${splitHalf}: maillage refusé`);
  }
});

test('split half drilled with a cylindrical dowel socket stays watertight and really hollow', () => {
  // Fourche Occipitale handle — longitudinal split (real rebuild3DModel parameters)
  const points = [
    new Vector3(0, -3.55, 0),
    new Vector3(0, -1.75, 0),
    new Vector3(0, 0.12, 0),
  ];
  const options = {
    radiusFn: (t) => 0.78 + 0.18 * Math.sin(t * Math.PI),
    topHeightFn: (t) => 0.66 + 0.14 * Math.sin(t * Math.PI),
    chamfer: 0.15,
    tubularSegments: 68,
    radialSegments: 52,
  };
  const mmUnit = 18;
  const socketRadius = (3 + 0.12) / mmUnit;   // Ø6 mm bore + radial clearance
  const socketDepth = 5 / mmUnit;
  const socket = { x: 0, y: -1.75, radius: socketRadius, depth: socketDepth, t: 0.5 };

  for (const splitHalf of ['top', 'bottom']) {
    const mesh = createSculptedTube(points, {
      ...options,
      flatZMin: null,
      splitHalf,
      sockets: [socket],
    });
    const result = validateTriangleMesh(geometryTriangles(mesh.geometry));
    assert.equal(result.invalidTriangles, 0, `${splitHalf}: triangles invalides`);
    assert.equal(result.degenerateTriangles, 0, `${splitHalf}: triangles dégénérés`);
    assert.equal(result.boundaryEdges, 0, `${splitHalf}: arêtes ouvertes`);
    assert.equal(result.nonManifoldEdges, 0, `${splitHalf}: arêtes non-manifold`);
    assert.equal(result.inconsistentEdges, 0, `${splitHalf}: arêtes incohérentes`);
    assert.equal(result.ok, true, `${splitHalf}: maillage refusé`);

    // The bore is really hollow: the axis must be clear between the joint plane and
    // the floor, and the bore must reach its full depth.
    const pos = mesh.geometry.attributes.position;
    const sign = splitHalf === 'top' ? 1 : -1;
    let solidInside = 0;
    let deepest = 0;
    for (let i = 0; i < pos.count; i++) {
      const p = new Vector3().fromBufferAttribute(pos, i);
      const radial = Math.hypot(p.x - socket.x, p.y - socket.y);
      if (radial > socketRadius * 0.3) continue;   // only the core of the bore
      const depth = p.z * sign;
      if (depth > 0.05 && depth < socketDepth - 0.05) solidInside++;
      if (depth > deepest) deepest = depth;
    }
    assert.equal(solidInside, 0, `${splitHalf}: matière résiduelle dans l'axe du logement`);
    assert.ok(deepest > socketDepth * 0.8, `${splitHalf}: logement trop peu profond (${deepest})`);
  }

  // The dowel is a Ø6 mm cylinder: it must be smaller than the bore and long enough
  // to bridge both halves.
  const dowel = createAlignmentDowelMesh(socketRadius, socketDepth, 1, 0.12);
  const dpos = dowel.geometry.attributes.position;
  let rMax = 0;
  let yMin = Infinity;
  let yMax = -Infinity;
  for (let i = 0; i < dpos.count; i++) {
    const p = new Vector3().fromBufferAttribute(dpos, i);
    rMax = Math.max(rMax, Math.hypot(p.x, p.z));
    yMin = Math.min(yMin, p.y);
    yMax = Math.max(yMax, p.y);
  }
  assert.ok(rMax < socketRadius, `goupille trop large (${rMax} > ${socketRadius})`);
  assert.ok((yMax - yMin) * mmUnit > 8.5, `goupille trop courte (${((yMax - yMin) * mmUnit).toFixed(1)} mm)`);
});

test('la goupille fait 2 × la profondeur du logement moins 1 mm de jeu axial', () => {
  const mmUnit = 18;                       // échelle 100 % : 1 unité = 18 mm
  const boreDepthMm = 5;                   // profondeur d'un logement dans CHAQUE moitié
  const socketRadius = (3 + 0.12) / mmUnit;
  const socketDepth = boreDepthMm / mmUnit;

  assert.equal(Number.isInteger(boreDepthMm), true, 'la profondeur du logement doit être un entier');
  assert.equal(boreDepthMm % 1, 0, 'la profondeur du logement doit être un entier');

  for (const scaleFactor of [1, 0.6, 0.8, 1.4]) {
    const dowel = createAlignmentDowelMesh(socketRadius, socketDepth, scaleFactor, 0.12);
    const pos = dowel.geometry.attributes.position;
    let yMin = Infinity;
    let yMax = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      yMin = Math.min(yMin, y);
      yMax = Math.max(yMax, y);
    }
    const lengthMm = (yMax - yMin) * 18 * scaleFactor;
    // 2 × profondeur − 1 mm : la goupille ne bute plus au fond des 2 logements, donc
    // les faces de collage se plaquent (plus de jour visible entre les moitiés).
    // Le jeu axial est une cote PHYSIQUE : il ne suit pas le réglage « gabarit ».
    const expectedMm = 2 * boreDepthMm * scaleFactor - 1;
    assert.ok(
      Math.abs(lengthMm - expectedMm) < 1e-6,
      `goupille de ${lengthMm.toFixed(3)} mm au lieu de ${expectedMm.toFixed(3)} mm (échelle ${scaleFactor})`
    );
  }

  // Les goupilles transversales à clé gardent la longueur exacte 2 × profondeur
  // (logement de 8 / 10 / 11 mm) : leur boss plat centre déjà l'assemblage.
  for (const boreMm of [8, 10, 11]) {
    const dowel = createAlignmentDowelMesh(0.44, boreMm / mmUnit, 1, 0.22, { flatFrac: 0.22, keyAzimuth: 0 });
    const pos = dowel.geometry.attributes.position;
    let yMin = Infinity;
    let yMax = -Infinity;
    for (let i = 0; i < pos.count; i++) {
      const y = pos.getY(i);
      yMin = Math.min(yMin, y);
      yMax = Math.max(yMax, y);
    }
    const lengthMm = (yMax - yMin) * mmUnit;
    assert.ok(Math.abs(lengthMm - 2 * boreMm) < 1e-6, `goupille transverse de ${lengthMm.toFixed(3)} mm au lieu de ${2 * boreMm} mm`);
    assert.equal(boreMm % 1, 0, 'la profondeur du logement transversal doit être un entier');
  }
});

test('les 2 moitiés d’un outil coupé en longueur sont le miroir exact l’une de l’autre', () => {
  const mmUnit = 18;
  const socketRadius = (3 + 0.12) / mmUnit;
  const socketDepth = 5 / mmUnit;

  // J-Hook (canne de levier scapulaire) — paramètres réels de src/app.js
  const CANE_R = 0.80;
  const ARC_R = 2.40;
  const handleBottom = new Vector3(-1.95, -3.60, 0);
  const handleTop = new Vector3(-1.95, 1.00, 0);
  const arcCenter = new Vector3(handleTop.x + ARC_R, handleTop.y, 0);
  const canePts = [handleBottom, new Vector3(-1.95, -1.30, 0), handleTop];
  for (let i = 1; i <= 18; i++) {
    const a = Math.PI - (i / 18) * Math.PI;
    canePts.push(new Vector3(
      arcCenter.x + Math.cos(a) * ARC_R,
      arcCenter.y + Math.sin(a) * ARC_R,
      0
    ));
  }
  canePts.push(new Vector3(arcCenter.x + ARC_R, arcCenter.y - 0.88, 0));

  const baseWidth = (t) => {
    const grip = Math.exp(-Math.pow((t - 0.44) / 0.115, 2)) * 0.15;
    const cone = t > 0.90 ? ((t - 0.90) / 0.10) * 0.20 : 0;
    return CANE_R + grip - cone;
  };

  const options = {
    radiusFn: baseWidth,
    topHeightFn: (t) => Math.min(0.86, baseWidth(t) * 0.94),
    collars: [{ t: 0.44, width: 0.030, height: 0.05 }],
    dorsalRib: 0.10,
    dorsalRibRange: [0.10, 0.86],
    chamfer: 0.15,
    tubularSegments: 112,
    radialSegments: 52,
  };

  const curve = new CatmullRomCurve3(canePts, false, 'centripetal', 0.5);
  const sockets = [0.30, 0.50, 0.78].map((t) => {
    const p = curve.getPointAt(t);
    return { x: p.x, y: p.y, radius: socketRadius, depth: socketDepth, t };
  });

  const top = createSculptedTube(canePts, { ...options, flatZMin: null, splitHalf: 'top', sockets });
  const bottom = createSculptedTube(canePts, { ...options, flatZMin: null, splitHalf: 'bottom', sockets });

  const keyOf = (p) => `${p.x.toFixed(6)}|${p.y.toFixed(6)}|${p.z.toFixed(6)}`;
  const mirroredKeyOf = (p) => `${p.x.toFixed(6)}|${p.y.toFixed(6)}|${(-p.z).toFixed(6)}`;
  const vertices = (mesh) => {
    const pos = mesh.geometry.attributes.position;
    const list = [];
    for (let i = 0; i < pos.count; i++) list.push(new Vector3().fromBufferAttribute(pos, i));
    return list;
  };

  const topVerts = vertices(top);
  const bottomVerts = vertices(bottom);
  const bottomKeys = new Set(bottomVerts.map(keyOf));
  const topKeys = new Set(topVerts.map(keyOf));

  assert.equal(topVerts.length, bottomVerts.length, 'les 2 moitiés n’ont pas le même nombre de sommets');
  for (const v of topVerts) {
    assert.ok(bottomKeys.has(mirroredKeyOf(v)), `sommet de la moitié haute sans miroir dans la moitié basse : ${v.x.toFixed(5)}, ${v.y.toFixed(5)}, ${v.z.toFixed(5)}`);
  }
  for (const v of bottomVerts) {
    assert.ok(topKeys.has(mirroredKeyOf(v)), `sommet de la moitié basse sans miroir dans la moitié haute : ${v.x.toFixed(5)}, ${v.y.toFixed(5)}, ${v.z.toFixed(5)}`);
  }
});

test('le bord du logement de goupille est réparti régulièrement (trou visuellement rond)', () => {
  // Fourche Occipitale handle — logement central (même géométrie que le test ci-dessus)
  const points = [
    new Vector3(0, -3.55, 0),
    new Vector3(0, -1.75, 0),
    new Vector3(0, 0.12, 0),
  ];
  const options = {
    radiusFn: (t) => 0.78 + 0.18 * Math.sin(t * Math.PI),
    topHeightFn: (t) => 0.66 + 0.14 * Math.sin(t * Math.PI),
    chamfer: 0.15,
    tubularSegments: 68,
    radialSegments: 52,
  };
  const mmUnit = 18;
  const socketRadius = (3 + 0.12) / mmUnit;
  const socketDepth = 5 / mmUnit;
  const socket = { x: 0, y: -1.75, radius: socketRadius, depth: socketDepth, t: 0.5 };

  const mesh = createSculptedTube(points, {
    ...options,
    flatZMin: null,
    splitHalf: 'top',
    sockets: [socket],
  });

  // Sommets du bord du percement : sur le plan de joint (z = 0), au rayon du logement.
  const pos = mesh.geometry.attributes.position;
  const angles = [];
  for (let i = 0; i < pos.count; i++) {
    const p = new Vector3().fromBufferAttribute(pos, i);
    if (Math.abs(p.z) > 0.05) continue;
    const r = Math.hypot(p.x - socket.x, p.y - socket.y);
    if (r < socketRadius * 0.92 || r > socketRadius * 1.02) continue;
    angles.push(Math.atan2(p.y - socket.y, p.x - socket.x));
  }
  angles.sort((a, b) => a - b);
  let maxGap = 0;
  for (let i = 0; i < angles.length; i++) {
    const gap = i === angles.length - 1
      ? (angles[0] + Math.PI * 2 - angles[i])
      : (angles[i + 1] - angles[i]);
    maxGap = Math.max(maxGap, gap);
  }
  const maxGapDeg = (maxGap * 180) / Math.PI;
  assert.ok(angles.length >= 60, `trop peu de points de bord (${angles.length})`);
  assert.ok(maxGapDeg < 8, `pas angulaire du bord trop grand (${maxGapDeg.toFixed(1)}°)`);
});

test('goupille transverse : la clé anti-rotation en D garde le jeu radial et bloque le vrillage', () => {
  // Dôme « thumb-saver » (coupe transversale) : Ø 16 mm, logement Ø 16 mm
  const mmUnit = 18;
  const socketR = 0.44;
  const socketDepth = 0.46;
  const clearanceMm = 0.22;
  const flatFrac = TRANSVERSE_KEY_FLAT_FRAC;
  const clr = clearanceMm / mmUnit;
  const socketFlat = socketR * (1 - flatFrac);   // boss plat du logement
  const dowelFlat = socketFlat - clr;            // plat de la goupille (1 jeu radial en retrait)
  const dowelR = socketR - clr;

  const dowel = createAlignmentDowelMesh(socketR, socketDepth, 1, clearanceMm, { flatFrac, keyAzimuth: KEY_AZIMUTH_HALF_A });
  const result = validateTriangleMesh(geometryTriangles(dowel.geometry));
  assert.equal(result.invalidTriangles, 0, 'triangles invalides');
  assert.equal(result.degenerateTriangles, 0, 'triangles dégénérés');
  assert.equal(result.boundaryEdges, 0, 'arêtes ouvertes');
  assert.equal(result.nonManifoldEdges, 0, 'arêtes non-manifold');
  assert.equal(result.ok, true, 'maillage de la goupille à clé refusé');

  // Section de travail de la goupille (hors chanfreins de bout)
  const h = socketDepth - 0.05;
  const pos = dowel.geometry.attributes.position;
  let maxX = -Infinity;
  let maxR = 0;
  let flatPoints = 0;
  const socketProfile = flatKeyProfileFn(socketR, socketFlat, KEY_AZIMUTH_HALF_A);
  let minGap = Infinity;
  let maxGap = -Infinity;
  for (let i = 0; i < pos.count; i++) {
    const p = new Vector3().fromBufferAttribute(pos, i);
    if (Math.abs(p.y) > h - 0.12) continue;
    const rad = Math.hypot(p.x, p.z);
    maxR = Math.max(maxR, rad);
    maxX = Math.max(maxX, p.x);
    if (Math.abs(p.x - dowelFlat) < 1e-6) flatPoints++;
    const phi = Math.atan2(-p.z, p.x);
    const gap = socketProfile(phi) - rad;
    minGap = Math.min(minGap, gap);
    maxGap = Math.max(maxGap, gap);
  }

  // Le plat doit être un PLAN vertical (paroi verticale = 0 support) : tous les points
  // du plat sont sur la même abscisse, et le plan est à un jeu radial du boss du logement.
  assert.ok(Math.abs(maxX - dowelFlat) < 1e-6, `le plat n'est pas un plan vertical (maxX=${maxX})`);
  assert.ok(Math.abs(maxR - dowelR) < 1e-6, `rayon de la goupille inattendu (${maxR})`);
  assert.ok(flatPoints >= 8, `le plat est trop peu échantillonné (${flatPoints} points)`);

  // La goupille doit passer dans le logement partout, avec le jeu radial attendu.
  // (le jeu maximal est plus large : ce sont les cannelures d'évacuation de colle)
  assert.ok(minGap * mmUnit > 0.2, `jeu radial insuffisant (${(minGap * mmUnit).toFixed(3)} mm)`);
  assert.ok(maxGap * mmUnit < 0.9, `jeu radial excessif (${(maxGap * mmUnit).toFixed(3)} mm)`);

  // La goupille SANS clé reste parfaitement ronde (les 3 goupilles Ø 6 mm des outils
  // coplanaires ne doivent pas être modifiées).
  const plain = createAlignmentDowelMesh(socketR, socketDepth, 1, clearanceMm);
  const ppos = plain.geometry.attributes.position;
  let plainMinX = Infinity;
  let plainMaxX = -Infinity;
  for (let i = 0; i < ppos.count; i++) {
    const p = new Vector3().fromBufferAttribute(ppos, i);
    if (Math.abs(p.y) > h - 0.12) continue;
    plainMinX = Math.min(plainMinX, p.x);
    plainMaxX = Math.max(plainMaxX, p.x);
  }
  assert.ok(Math.abs(plainMaxX - dowelR) < 1e-6, `la goupille sans clé a été modifiée (${plainMaxX})`);
  assert.ok(Math.abs(plainMinX + dowelR) < 1e-6, `la goupille sans clé a été modifiée (${plainMinX})`);
});

test('logement transverse : boss plat de la clé vertical et fond conique auto-supportant', () => {
  const mmUnit = 18;
  const socketR = 0.44;
  const socketDepth = 0.46;
  const flatFrac = TRANSVERSE_KEY_FLAT_FRAC;
  const socketFlat = socketR * (1 - flatFrac);
  const rCut = 2.12;

  // Demi-pièce de test : corps sous le plan de joint + logement dans le plan de joint
  const rings = [
    { y: -0.60, rFn: () => 0.05 },
    { y: -0.50, rFn: () => rCut * 0.55 },
    { y: 0, rFn: () => rCut },
  ];
  const endY = appendSocketRings(rings, 0, rCut, socketR, socketDepth, +1, { flatFrac, keyAzimuth: KEY_AZIMUTH_HALF_A });
  const geometry = createSculptedRevolutionGeometry(-0.60, rings, endY, 64);
  const result = validateTriangleMesh(geometryTriangles(geometry));
  assert.equal(result.invalidTriangles, 0, 'triangles invalides');
  assert.equal(result.degenerateTriangles, 0, 'triangles dégénérés');
  assert.equal(result.boundaryEdges, 0, 'arêtes ouvertes');
  assert.equal(result.nonManifoldEdges, 0, 'arêtes non-manifold');
  assert.equal(result.ok, true, 'maillage du logement à clé refusé');

  // Le boss plat du logement est un plan vertical à x = socketFlat
  const pos = geometry.attributes.position;
  let bossMaxX = -Infinity;
  let boreMaxR = 0;
  for (let i = 0; i < pos.count; i++) {
    const p = new Vector3().fromBufferAttribute(pos, i);
    if (p.y < 0.02 || p.y > socketDepth - 0.02) continue;   // paroi cylindrique du logement
    const rad = Math.hypot(p.x, p.z);
    boreMaxR = Math.max(boreMaxR, rad);
    bossMaxX = Math.max(bossMaxX, p.x);
  }
  assert.ok(Math.abs(bossMaxX - socketFlat) < 1e-6, `le boss plat n'est pas un plan vertical (${bossMaxX})`);
  assert.ok(Math.abs(boreMaxR - socketR) < 1e-6, `rayon du logement inattendu (${boreMaxR})`);

  // Le fond conique doit rester auto-supportant : le plan du boss (et le cône circulaire)
  // ne doivent jamais dépasser 45° de l'horizontale, sinon le logement est en porte-à-faux.
  const coneH = endY - socketDepth;
  const bossSlope = (Math.atan(coneH / socketFlat) * 180) / Math.PI;
  const coneSlope = (Math.atan(coneH / socketR) * 180) / Math.PI;
  assert.ok(bossSlope < 45, `le plan du boss plat dépasse 45° (${bossSlope.toFixed(1)}°)`);
  assert.ok(coneSlope < 45, `le cône de fond dépasse 45° (${coneSlope.toFixed(1)}°)`);

  // Sans clé, le fond conique reste à 44,5° (comportement historique, non régressé).
  const plainRings = [
    { y: -0.60, rFn: () => 0.05 },
    { y: -0.50, rFn: () => rCut * 0.55 },
    { y: 0, rFn: () => rCut },
  ];
  const plainEnd = appendSocketRings(plainRings, 0, rCut, socketR, socketDepth, +1);
  const plainConeH = plainEnd - socketDepth;
  assert.ok(plainConeH > socketR * 1.0, `le cône de fond sans clé a changé (${plainConeH})`);
});

test('les 2 moitiés transversales pivotées de ±90° partagent le même boss plat', () => {
  // Les rouleaux transversaux (bas du dos, voûte plantaire) sont bâtis 2 fois puis
  // pivotés de ∓90° autour de Z : le plat de la clé doit être à l'opposé sur la moitié
  // gauche, sinon les 2 boss plats ne seraient pas alignés une fois assemblés.
  const rotZ = (deg, x, y) => {
    const a = (deg * Math.PI) / 180;
    return [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)];
  };
  const halfA = rotZ(-90, Math.cos(KEY_AZIMUTH_HALF_A), Math.sin(KEY_AZIMUTH_HALF_A));
  const halfB = rotZ(90, Math.cos(KEY_AZIMUTH_HALF_B), Math.sin(KEY_AZIMUTH_HALF_B));
  const dowel = rotZ(-90, Math.cos(KEY_AZIMUTH_HALF_A), Math.sin(KEY_AZIMUTH_HALF_A));
  assert.ok(Math.abs(halfA[1] - dowel[1]) < 1e-9, `la moitié A n'est pas alignée avec la goupille (${halfA[1]})`);
  assert.ok(Math.abs(halfB[1] - dowel[1]) < 1e-9, `la moitié B n'est pas alignée avec la goupille (${halfB[1]})`);
  assert.ok(Math.abs(halfA[0]) < 1e-9 && Math.abs(halfB[0]) < 1e-9, 'les boss plats ne sont pas coaxiaux');
});

test('le contrôle « goupille bloquée » détecte une goupille traversant une autre pièce', () => {
  // Boîte fermée (12 triangles) centrée sur (cx, cy, cz)
  const box = (cx, cy, cz, sx, sy, sz) => {
    const hx = sx / 2, hy = sy / 2, hz = sz / 2;
    const p = [
      [cx - hx, cy - hy, cz - hz], [cx + hx, cy - hy, cz - hz], [cx + hx, cy + hy, cz - hz], [cx - hx, cy + hy, cz - hz],
      [cx - hx, cy - hy, cz + hz], [cx + hx, cy - hy, cz + hz], [cx + hx, cy + hy, cz + hz], [cx - hx, cy + hy, cz + hz],
    ].map(([x, y, z]) => new Vector3(x, y, z));
    const quads = [
      [0, 1, 2], [0, 2, 3], [5, 4, 7], [5, 7, 6],
      [4, 0, 3], [4, 3, 7], [1, 5, 6], [1, 6, 2],
      [3, 2, 6], [3, 6, 7], [4, 5, 1], [4, 1, 0],
    ];
    return quads.map((q) => [p[q[0]], p[q[1]], p[q[2]]]);
  };
  const piece = (group, triangles) => ({
    group,
    triangles,
    origin: new Vector3(0, 0, 0),
    axis: new Vector3(0, 1, 0),
    side: new Vector3(1, 0, 0),
    halfLen: 1,
    radius: 1,
  });
  const pin = {
    group: 'pin',
    triangles: [],
    origin: new Vector3(0, 0, 0),
    axis: new Vector3(0, 1, 0),
    side: new Vector3(1, 0, 0),
    halfLen: 5,
    radius: 3,
  };

  // 1) une pièce éloignée : aucun blocage
  assert.equal(findBlockedDowelsInPieces([pin, piece('halfA', box(30, 0, 0, 4, 4, 4))]).length, 0);

  // 2) une pièce qui contient l'axe de la goupille : blocage détecté
  //    (boîte décalée pour que le rayon ne tombe pas sur une arête de triangulation)
  assert.equal(findBlockedDowelsInPieces([pin, piece('halfB', box(0.4, 0, 0.6, 4, 40, 4))]).length, 1);

  // 3) une pièce creusée (logement) autour de l'axe : la goupille passe, aucun blocage
  const creuse = [
    ...box(6, 0, 0, 4, 40, 4), ...box(-6, 0, 0, 4, 40, 4),
    ...box(0, 0, 6, 8, 40, 4), ...box(0, 0, -6, 8, 40, 4),
  ];
  assert.equal(findBlockedDowelsInPieces([pin, piece('halfA', creuse)]).length, 0);
});

test('rigid threaded boss stays manifold in flat and split printing modes', () => {
  const stud = getThreadSpecs(0.94, 1);
  const base = {
    baseRadius: Math.min(0.68, 1.1 * 0.76),
    baseEmbed: 0.48,
    studMajor: stud.studMajor,
    studLength: stud.studLength,
    threadPitch: stud.threadPitch,
    threadAmp: stud.threadAmp,
    radialSegments: 48,
  };
  const modes = [
    { label: 'flat', splitHalf: null, flatZMin: -Math.min(0.4, stud.studCore - 0.01) },
    { label: 'split-top', splitHalf: 'top', flatZMin: null },
    { label: 'split-bottom', splitHalf: 'bottom', flatZMin: null },
  ];

  for (const mode of modes) {
    const geometry = createRigidThreadedBossGeometry({ ...base, splitHalf: mode.splitHalf, flatZMin: mode.flatZMin });
    const result = validateTriangleMesh(geometryTriangles(geometry));
    assert.equal(result.invalidTriangles, 0, `${mode.label}: triangles invalides`);
    assert.equal(result.degenerateTriangles, 0, `${mode.label}: triangles dégénérés`);
    assert.equal(result.boundaryEdges, 0, `${mode.label}: arêtes ouvertes`);
    assert.equal(result.nonManifoldEdges, 0, `${mode.label}: arêtes non-manifold`);
    assert.equal(result.ok, true, `${mode.label}: maillage refusé`);
  }
});

test('binary STL has the expected binary record size and triangle count', () => {
  const bytes = buildBinaryStl('unit', cube);
  assert.equal(bytes.byteLength, 84 + 50 * cube.length);
  assert.equal(new DataView(bytes.buffer).getUint32(80, true), cube.length);
});

test('3MF mesh XML deduplicates shared vertices and escapes object names', () => {
  const xml = build3mfObjectXml(1, 'a&b', [cube[0], cube[1]]);
  assert.match(xml, /name="a&amp;b"/);
  assert.equal((xml.match(/<vertex /g) || []).length, 4);
  assert.equal((xml.match(/<triangle /g) || []).length, 2);
});

test('ZIP writer emits a readable STORE entry with correct offsets and CRC', async () => {
  const bytes = new Uint8Array(await buildZip([{ path: 'note.txt', content: 'hello' }]).arrayBuffer());
  const view = new DataView(bytes.buffer);
  assert.equal(view.getUint32(0, true), 0x04034b50);
  const nameLength = view.getUint16(26, true);
  const dataLength = view.getUint32(18, true);
  assert.equal(view.getUint16(6, true), 0x0800);
  assert.equal(view.getUint32(14, true), 0x3610a686);
  assert.equal(new TextDecoder().decode(bytes.slice(30, 30 + nameLength)), 'note.txt');
  assert.equal(new TextDecoder().decode(bytes.slice(30 + nameLength, 30 + nameLength + dataLength)), 'hello');
  assert.equal(view.getUint32(bytes.length - 22, true), 0x06054b50);
});
