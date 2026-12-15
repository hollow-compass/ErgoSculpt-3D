/**
 * Briques partagées des variantes legs (et du cadre lumbar / partner).
 *
 * Module pur : aucune lecture de `state`, `document` ou `window`.
 */
import { Vector3 } from 'three';
import { createSculptedTube } from '../tube.js';
import { buildClosedTorusMeshGeometry } from '../mesh-builders.js';
import { threadEnvelope, threadWave } from '../threads.js';
import { createSculptedRevolutionGeometry, createThreadedCapGeometry } from '../shells.js';

export function buildLegHollowTubeGeometry({
  halfLen,
  outerR,
  boreR,
  flutes = 0,
  fluteCount = 10,
  barrel = 0,
  radialSegments = 48,
  steps = 24,
  chamfer = 0.03,
  bearingPocket = null
}) {
  const rings = [];
  const makeRing = (y, rFn) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const phi = (j / radialSegments) * Math.PI * 2;
      const r = Math.max(0.02, rFn(phi));
      ring.push(new Vector3(r * Math.cos(phi), y, -r * Math.sin(phi)));
    }
    return ring;
  };
  const outerAt = (u, phi) => {
    const base = outerR * (1 - barrel + barrel * Math.sin(Math.PI * u));
    if (flutes <= 0) return base;
    return base + flutes * Math.cos(phi * fluteCount) * Math.sin(Math.PI * u);
  };
  // Profil fermé : bord extérieur bas -> paroi -> face haute -> alésage -> face basse.
  rings.push(makeRing(-halfLen, (phi) => outerAt(0, phi)));
  for (let i = 1; i <= steps; i++) {
    const u = i / steps;
    rings.push(makeRing(-halfLen + 2 * halfLen * u, (phi) => outerAt(u, phi)));
  }

  if (bearingPocket) {
    // Chambrage aux deux extrémités : Ø pocketR × depth, épaulement à boreR.
    const pocketR = bearingPocket.radius;
    const depth = bearingPocket.depth;
    const entry = 0.03;
    const wallSteps = 4;
    const boreSteps = Math.max(6, Math.round(steps / 2));
    // Face haute + chanfrein d'entrée.
    rings.push(makeRing(halfLen, () => pocketR + entry));
    rings.push(makeRing(halfLen - entry, () => pocketR));
    // Paroi du chambrage haut.
    for (let i = 1; i <= wallSteps; i++) {
      const y = halfLen - entry - (depth - entry) * (i / wallSteps);
      rings.push(makeRing(y, () => pocketR));
    }
    // Épaulement haut + alésage central.
    const boreTop = halfLen - depth;
    const boreBottom = -halfLen + depth;
    rings.push(makeRing(boreTop, () => boreR));
    for (let i = 1; i <= boreSteps; i++) {
      const y = boreTop - (boreTop - boreBottom) * (i / boreSteps);
      rings.push(makeRing(y, () => boreR));
    }
    // Épaulement bas + paroi du chambrage bas.
    rings.push(makeRing(boreBottom, () => pocketR));
    for (let i = 1; i <= wallSteps; i++) {
      const y = -halfLen + depth - (depth - entry) * (i / wallSteps);
      rings.push(makeRing(y, () => pocketR));
    }
    // Chanfrein d'entrée bas ; la face basse est fermée vers le premier anneau.
    rings.push(makeRing(-halfLen, () => pocketR + entry));
    return buildClosedTorusMeshGeometry(rings, radialSegments);
  }

  rings.push(makeRing(halfLen, () => boreR + chamfer));
  rings.push(makeRing(halfLen - chamfer, () => boreR));
  const boreSteps = Math.max(6, Math.round(steps / 2));
  for (let i = 1; i <= boreSteps; i++) {
    const y = (halfLen - chamfer) - (2 * (halfLen - chamfer)) * (i / boreSteps);
    rings.push(makeRing(y, () => boreR));
  }
  rings.push(makeRing(-halfLen, () => boreR + chamfer));
  return buildClosedTorusMeshGeometry(rings, radialSegments);
}

/** Tambour partagé : Ø 62 × 110 mm, alésage libre, 10 cannelures. */
export function addLegDrum(ctx, { x = 0, y = 0, z = 0, axis = 'x', outerR = 1.72, contact = 'tpu', bearingPocket = null } = {}) {
  const { addPart, materials } = ctx;
  const rigid = contact === 'rigid';
  const geo = buildLegHollowTubeGeometry({
    halfLen: 3.055,
    outerR,
    // Jeu radial libre : ~0,25 mm avec un tambour TPU, ~0,35 mm en rigide
    // (le PETG ne se comprime pas sur l'axe).
    boreR: rigid ? 0.353 : 0.347,
    flutes: 0.035,
    fluteCount: 12,
    barrel: -0.45,
    radialSegments: 72,
    steps: 40,
    chamfer: 0.045,
    bearingPocket
  });
  const mesh = rigid
    ? addPart(geo, { material: materials.rigid })
    : addPart(geo, { role: 'pad', material: materials.tpu });
  mesh.position.set(x, y, z);
  if (axis === 'z') mesh.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2);
  else mesh.quaternion.setFromAxisAngle(new Vector3(0, 0, 1), -Math.PI / 2);
  if (rigid) {
    mesh.userData.detachedRigid = true;
    mesh.userData.unitLabel = bearingPocket ? 'Tambour rigide (roulements)' : 'Tambour rigide';
  } else {
    mesh.userData.unitLabel = 'Tambour TPU';
  }
  mesh.userData.unitSuffix = 'Tambour';
  mesh.userData.explodeOffset = new Vector3(3.6, 0, 0);
  return mesh;
}

/** Poignée pistolet B : Ø 34 mm, 100 mm, quatre gorges, pied conique auto-portant. */
function legGripRadius(y) {
  // Pied en cône à ~42° depuis la traverse (r 0,55) : plus de disque en surplomb
  // au-dessus de la traverse, donc imprimable sans support.
  const baseTop = 0.43;
  const baseR = 0.55;
  const bodyR = 0.94;
  if (y < baseTop) {
    return baseR + (bodyR - baseR) * (y / baseTop);
  }
  let r = bodyR;
  for (const gy of [1.05, 1.95, 2.85, 3.75]) {
    r -= 0.075 * Math.exp(-Math.pow((y - gy) / 0.11, 2));
  }
  if (y > 4.7) {
    const t = Math.min(1, (y - 4.7) / 0.86);
    r = Math.max(0.1, bodyR * Math.cos(t * Math.PI * 0.5));
  }
  return r;
}

export function buildLegGripGeometry() {
  const y0 = 0;
  const y1 = 5.56;
  const rings = [{ y: y0, rFn: () => 0.55 }];
  const steps = 84;
  for (let i = 0; i <= steps; i++) {
    const y = 0.02 + (5.54 - 0.02) * (i / steps);
    rings.push({ y, rFn: () => legGripRadius(y) });
  }
  rings.push({ y: y1, rFn: () => 0.1 });
  return createSculptedRevolutionGeometry(y0, rings, y1, 56);
}

/**
 * Tourillon d'extrémité du cadre, foré pour l'axe du tambour.
 *
 * Le contour extérieur (plan x-y) reprend la section du bras : fond plat sur le
 * plateau, parois verticales, sommet plat ; seuls les angles sont arrondis. Épaisseur
 * en z = largeur du bras, pour que le trou soit **dans** le bras et non collé après.
 * Le maillage est une extrusion à deux boucles (contour + alésage), refermée par
 * `buildClosedTorusMeshGeometry`.
 */
export function buildLegEyeGeometry({
  halfThick,
  boreR,
  halfWidth = 0.6,
  top = 0.6,
  bottom = -0.45,
  corner = 0.2,
  arcSteps = 6,
  samples = 96
}) {
  const x0 = -halfWidth;
  const x1 = halfWidth;
  const outline = [];
  const pushArc = (cx, cy, r, a0, a1) => {
    for (let k = 0; k <= arcSteps; k++) {
      const a = a0 + (a1 - a0) * (k / arcSteps);
      outline.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
  };
  // Sens direct : bas-droit, côté droit, haut-droit, haut-gauche, bas-gauche.
  pushArc(x1 - corner, bottom + corner, corner, -Math.PI / 2, 0);
  pushArc(x1 - corner, top - corner, corner, 0, Math.PI / 2);
  pushArc(x0 + corner, top - corner, corner, Math.PI / 2, Math.PI);
  pushArc(x0 + corner, bottom + corner, corner, Math.PI, Math.PI * 1.5);

  // Intersection du rayon issu du centre de l'alésage avec le contour (convexe).
  const rayOutline = (dx, dy) => {
    let best = Infinity;
    for (let i = 0; i < outline.length; i++) {
      const [ax, ay] = outline[i];
      const [bx, by] = outline[(i + 1) % outline.length];
      const ex = bx - ax;
      const ey = by - ay;
      const den = dx * ey - dy * ex;
      if (Math.abs(den) < 1e-12) continue;
      const t = (ax * ey - ay * ex) / den;
      const s = (ax * dy - ay * dx) / den;
      if (t > 0 && s >= -1e-9 && s <= 1 + 1e-9) best = Math.min(best, t);
    }
    return best;
  };

  const outerNeg = [];
  const outerPos = [];
  const innerNeg = [];
  const innerPos = [];
  for (let i = 0; i < samples; i++) {
    const a = (i / samples) * Math.PI * 2;
    const dx = Math.cos(a);
    const dy = Math.sin(a);
    const t = rayOutline(dx, dy);
    if (!Number.isFinite(t)) throw new Error('buildLegEyeGeometry : contour ouvert');
    outerNeg.push(new Vector3(dx * t, dy * t, -halfThick));
    outerPos.push(new Vector3(dx * t, dy * t, halfThick));
    innerNeg.push(new Vector3(dx * boreR, dy * boreR, -halfThick));
    innerPos.push(new Vector3(dx * boreR, dy * boreR, halfThick));
  }

  return buildClosedTorusMeshGeometry([outerNeg, outerPos, innerPos, innerNeg], samples);
}

/** Cadre pistolet B : poignée + traverse + deux bras + deux paliers d'axe. */
export function addLegPistolFrame(ctx) {
  const { addMesh, addPart, materials } = ctx;
  const cross = createSculptedTube(
    [new Vector3(-2.6, 0, -2.9), new Vector3(-2.6, 0, 2.9)],
    {
      radiusFn: () => 0.55,
      tubularSegments: 28,
      radialSegments: 32,
      chamfer: 0.03,
      flatBedY: -0.45
    }
  );
  cross.userData.partGroup = 'main';
  addMesh(cross);

  for (const side of [-1, 1]) {
    const arm = createSculptedTube(
      [
        new Vector3(-2.6, 0, side * 2.9),
        new Vector3(0.2, 0, side * 3.62),
        // Le bras s'arrête avant l'axe (0,344 d'alésage) : le tourillon foré prend le
        // relais, sans que la masse du bras ne remplisse le trou.
        new Vector3(2.8, 0, side * 3.68)
      ],
      {
        radiusFn: () => 0.55,
        // Bossage d'extrémité : le bras s'épaissit et s'affine en largeur pour se
        // raccorder exactement au tourillon (0,95 de large, sommet à 0,60).
        topHeightFn: (t) => {
          const f = Math.min(1, Math.max(0, (t - 0.62) / 0.38));
          return 0.55 + 0.05 * f * f * (3 - 2 * f);
        },
        widthLeftFn: (t) => {
          const f = Math.min(1, Math.max(0, (t - 0.62) / 0.38));
          return 0.55 - 0.075 * f * f * (3 - 2 * f);
        },
        widthRightFn: (t) => {
          const f = Math.min(1, Math.max(0, (t - 0.62) / 0.38));
          return 0.55 - 0.075 * f * f * (3 - 2 * f);
        },
        tubularSegments: 40,
        radialSegments: 32,
        chamfer: 0.03,
        flatBedY: -0.45,
        flatEndCap: true
      }
    );
    arm.userData.partGroup = 'main';
    addMesh(arm);

    // Le bras se termine par un tourillon plein dont le contour reprend sa section :
    // même largeur, même fond plat, même sommet. L'alésage est foré dedans.
    const sleeveGeo = buildLegEyeGeometry({
      halfThick: 0.475,
      boreR: 0.344
    });
    const sleeve = addPart(sleeveGeo, { partGroup: 'main', material: materials.rigid });
    sleeve.position.set(3.2, 0, side * 3.68);
  }

  const grip = addPart(buildLegGripGeometry(), { partGroup: 'main', material: materials.rigid });
  grip.position.set(-2.6, 0, 0);
}

/** Axe B : tête Ø 16, tige Ø 12 (alésage tambour Ø 12,5), filetage mâle Ø ~10. */
function buildLegAxleGeometry(stud) {
  const y0 = 0;
  const ySeat = 8.6;
  const rings = [
    // Tête à fond plat dès la première couche : un amorçage en entonnoir (r 0,1 → 0,444
    // sur 0,5 mm) laissait toute la collerette en surplomb au-dessus du plateau.
    { y: y0, rFn: () => 0.444 },
    { y: y0 + 0.30, rFn: () => 0.444 },
    { y: y0 + 0.33, rFn: () => 0.36 },
    { y: y0 + 0.35, rFn: () => 0.333 }
  ];
  const shaftSteps = 36;
  for (let i = 1; i <= shaftSteps; i++) {
    const y = 0.36 + (ySeat - 0.36) * (i / shaftSteps);
    rings.push({ y, rFn: () => 0.333 });
  }
  const rMid = stud.studMajor - stud.threadAmp;
  const rMinor = Math.max(0.1, stud.studMajor - 2 * stud.threadAmp);
  rings.push({ y: ySeat, rFn: () => 0.28 });
  rings.push({ y: ySeat + 0.006, rFn: () => rMinor });
  const threadSteps = 40;
  const ty0 = ySeat + 0.02;
  const ty1 = ySeat + Math.max(0.15, stud.studLength - 0.03);
  for (let i = 0; i <= threadSteps; i++) {
    const u = i / threadSteps;
    const y = ty0 + u * (ty1 - ty0);
    const env = threadEnvelope(u);
    rings.push({
      y,
      rFn: (phi) => rMid + stud.threadAmp * env * threadWave(y / stud.threadPitch - phi / (Math.PI * 2))
    });
  }
  const yEnd = ySeat + stud.studLength;
  rings.push({ y: yEnd, rFn: () => Math.max(0.04, rMinor * 0.72) });
  rings.push({ y: yEnd + 0.02, rFn: () => Math.max(0.02, rMinor * 0.32) });
  return createSculptedRevolutionGeometry(y0, rings, yEnd + 0.02, 48);
}

export function addLegAxlePin(ctx, stud) {
  const { addPart, materials } = ctx;
  const mesh = addPart(buildLegAxleGeometry(stud), { material: materials.rigid });
  mesh.position.set(3.2, 0, -4.485);
  mesh.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2); // Y -> Z
  mesh.userData.detachedRigid = true;
  mesh.userData.unitLabel = 'Axe';
  mesh.userData.unitSuffix = 'Axe';
  mesh.userData.explodeOffset = new Vector3(0, 0, 4.5);
  return mesh;
}

export function addLegAxleCap(ctx, stud) {
  const { addPart, materials } = ctx;
  const geo = createThreadedCapGeometry({
    outerRadius: 0.444,
    capHeight: 0.6,
    studMajor: stud.studMajor,
    studLength: stud.studLength,
    threadPitch: stud.threadPitch,
    threadAmp: stud.threadAmp,
    clearance: stud.clearance,
    radialSegments: 48,
    knurlGrip: true
  });
  const mesh = addPart(geo, { material: materials.rigid });
  mesh.position.set(3.2, 0, 4.155);
  mesh.quaternion.setFromAxisAngle(new Vector3(1, 0, 0), Math.PI / 2); // Y -> Z
  mesh.userData.detachedRigid = true;
  mesh.userData.unitLabel = "Capuchon d'axe";
  mesh.userData.unitSuffix = 'Capuchon';
  // L'axe glisse de 4,5 unité vers +Z (81 mm) : son filetage finit à 9,09. Le capuchon
  // doit aller au-delà, sinon il reste collé au bout de la tige dans la vue éclatée.
  mesh.userData.explodeOffset = new Vector3(0, 0, 5.75);
  return mesh;
}
