import * as THREE from 'three';
import { buildClosedRingMeshGeometry, buildClosedTorusMeshGeometry, buildRingBodyWithCap } from './mesh-builders.js';
import { threadEnvelope, threadWave } from './threads.js';

/**
 * Enveloppes de révolution : plaques de base, capuchons vissés, boss mâles et
 * manchons taraudés. Module pur (aucun DOM) — importable par les tests Node.
 */

/**
 * High-resolution angularly modulated closed revolution geometry: r = rFn(phi) at each y ring.
 * Supports tri-lobe finger grips, traction flutes, 45° print bevels and flat seating faces.
 */
export function createSculptedRevolutionGeometry(startY, ringSpecs, endY, radialSegments = 64) {
  const startPole = new THREE.Vector3(0, startY, 0);
  const endPole = new THREE.Vector3(0, endY, 0);
  const rings = ringSpecs.map(({ y, rFn }) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const phi = (j / radialSegments) * Math.PI * 2;
      const r = Math.max(0.01, typeof rFn === 'function' ? rFn(phi) : rFn);
      ring.push(new THREE.Vector3(r * Math.cos(phi), y, -r * Math.sin(phi)));
    }
    return ring;
  });
  return buildClosedRingMeshGeometry(startPole, rings, endPole, radialSegments);
}

/**
 * Generates a dead-flat floor-resting ergonomic base plate with 45° bottom print chamfer,
 * sculpted side grip groove, and contoured upper deck (100% watertight genus-0 manifold).
 */
export function createSculptedBasePlate(opts) {
  const {
    yMin = -2.85,
    height = 0.96,
    halfW = 4.35,
    halfD = 1.85,
    sweepZ = 0.42,
    waistPinch = 0.20,
    bottomChamfer = 0.16,
    topBevel = 0.22,
    centerDip = 0.22,
    radialSegments = 72,
    padPockets = null
  } = opts;

  // Smooth organic hourglass/horseshoe contour in XZ strictly star-shaped around (0, 0)
  const contourPoint = (phi, inset = 0) => {
    const c = Math.cos(phi);
    const s = Math.sin(phi);
    const absC = Math.abs(c);
    const absS = Math.abs(s);
    // Superellipse exponent 0.84 gives soft rectangular shoulders rather than a pointy oval
    const sx = Math.sign(c) * Math.pow(absC, 0.84);
    const sz = Math.sign(s) * Math.pow(absS, 0.84);
    const pinch = 1 - waistPinch * Math.pow(1 - absC, 1.8);
    const w = Math.max(0.12, halfW - inset);
    const d = Math.max(0.12, halfD * pinch - inset);
    const x = w * sx;
    const z = d * sz + sweepZ * (c * c) * Math.max(0, 1 - inset / (halfD * 1.4));
    return { x, z };
  };

  const startPole = new THREE.Vector3(0, yMin, 0);
  const yTopBase = yMin + height;
  const endPole = new THREE.Vector3(0, yTopBase - centerDip, 0);
  const rings = [];

  const pushLayer = (yFn, inset, zScale = 1) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const phi = (j / radialSegments) * Math.PI * 2;
      const pt = contourPoint(phi, inset);
      const y = typeof yFn === 'function' ? yFn(phi, pt.x, pt.z) : yFn;
      ring.push(new THREE.Vector3(pt.x, y, pt.z * zScale));
    }
    rings.push(ring);
  };

  // 1. Dead-flat bottom contact face at y = yMin (the inner fan layer is skipped
  //    when anti-slip pockets are requested: the bottom is then a triangulated face).
  const hasPockets = !!(padPockets && padPockets.radius > 0);
  if (!hasPockets) pushLayer(yMin, halfD * 0.62);
  pushLayer(yMin, bottomChamfer);

  // 2. Exact 45° bottom perimeter chamfer (zero elephant's foot, zero overhang)
  const chSteps = 4;
  for (let i = 1; i <= chSteps; i++) {
    const f = i / chSteps;
    pushLayer(yMin + bottomChamfer * f, bottomChamfer * (1 - f));
  }

  // 3. Sculpted ergonomic side wall with decorative recessed grip belt
  const wallStart = yMin + bottomChamfer;
  const wallEnd = yTopBase - topBevel;
  const wallSteps = 10;
  for (let i = 1; i <= wallSteps; i++) {
    const u = i / wallSteps;
    const y = wallStart + u * (wallEnd - wallStart);
    // Subtle tactile belt groove centered at u = 0.5
    const groove = Math.exp(-Math.pow((u - 0.5) / 0.16, 2)) * 0.055;
    pushLayer(y, groove);
  }

  // 4. Rounded top perimeter shoulder bevel
  const topSteps = 6;
  for (let i = 1; i <= topSteps; i++) {
    const a = (i / topSteps) * (Math.PI / 2);
    const inset = topBevel * (1 - Math.cos(a));
    const dy = topBevel * Math.sin(a);
    pushLayer((_phi, x) => {
      const midFactor = Math.exp(-Math.pow(x / 1.35, 2));
      return wallEnd + dy - midFactor * centerDip * (inset / Math.max(0.01, topBevel));
    }, inset);
  }

  // 5. Sculpted top deck dipping gently in the central spinal relief channel
  const deckSteps = 6;
  for (let i = 1; i <= deckSteps; i++) {
    const u = i / deckSteps;
    const inset = topBevel + u * (halfD * 0.72 - topBevel);
    pushLayer((_phi, x) => {
      const midFactor = Math.exp(-Math.pow(x / 1.45, 2));
      const pillarPad = Math.exp(-Math.pow((Math.abs(x) - 1.85) / 0.85, 2)) * 0.10;
      return yTopBase - midFactor * centerDip + pillarPad * (1 - u * 0.5);
    }, inset);
  }

  if (hasPockets) {
    const cap = buildPocketedBottomCap(rings[0], {
      radius: padPockets.radius,
      depth: padPockets.depth,
      chamfer: padPockets.chamfer ?? 0,
      offsetX: padPockets.offsetX ?? halfW * 0.632,
      offsetZ: padPockets.offsetZ ?? halfD * 0.293,
    }, radialSegments);
    return buildRingBodyWithCap(rings, endPole, radialSegments, cap);
  }

  return buildClosedRingMeshGeometry(startPole, rings, endPole, radialSegments);
}

/**
 * Fond de semelle triangulé avec quatre logements borgnes pour patins adhésifs.
 * Le bord extérieur réutilise les sommets de l'anneau `boundaryRing` (partagés avec
 * le chanfrein), ce qui garantit un maillage fermé sans arête ouverte.
 */
function buildPocketedBottomCap(boundaryRing, { radius, depth, chamfer, offsetX, offsetZ }, radialSegments) {
  const segments = 28;
  const yMin = boundaryRing[0].y;
  const rOpen = radius + chamfer;

  const contour = boundaryRing.map((p) => new THREE.Vector2(p.x, p.z));
  const holes = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * offsetX;
      const cz = sz * offsetZ;
      const pts = [];
      for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        pts.push(new THREE.Vector2(cx + rOpen * Math.cos(a), cz + rOpen * Math.sin(a)));
      }
      if (!pts.every((p) => pointInPolygon(p, contour))) {
        throw new Error('Empreinte de patin hors de la semelle');
      }
      holes.push({ cx, cz, pts });
    }
  }

  const faces = THREE.ShapeUtils.triangulateShape(contour, holes.map((h) => h.pts));

  const extra = [];
  // 1. Ouvertures (partagées avec le fond triangulé)
  for (const hole of holes) {
    for (const p of hole.pts) extra.push(new THREE.Vector3(p.x, yMin, p.y));
  }
  // 2. Parois, fonds de logement et centre de chaque fond
  const wellBase = holes.length * segments;
  for (const { cx, cz } of holes) {
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      extra.push(new THREE.Vector3(cx + radius * Math.cos(a), yMin + chamfer, cz + radius * Math.sin(a)));
    }
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      extra.push(new THREE.Vector3(cx + radius * Math.cos(a), yMin + depth, cz + radius * Math.sin(a)));
    }
    extra.push(new THREE.Vector3(cx, yMin + depth, cz));
  }

  const localOfExtra = (index) => radialSegments + index;
  const triangles = [];

  // Fond : faces d'earcut ramenées à l'orientation -Y (normale vers le bas).
  for (const [ia, ib, ic] of faces) {
    const flat = [ia, ib, ic];
    const mapped = flat.map((idx) => {
      if (idx < contour.length) return idx;
      const holeIdx = Math.floor((idx - contour.length) / segments);
      const rimIdx = (idx - contour.length) % segments;
      return localOfExtra(holeIdx * segments + rimIdx);
    });
    const pa = flat[0] < contour.length ? boundaryRing[flat[0]] : extra[flat[0] - contour.length];
    const pb = flat[1] < contour.length ? boundaryRing[flat[1]] : extra[flat[1] - contour.length];
    const pc = flat[2] < contour.length ? boundaryRing[flat[2]] : extra[flat[2] - contour.length];
    const ccw = (pb.x - pa.x) * (pc.z - pa.z) - (pb.z - pa.z) * (pc.x - pa.x) > 0;
    if (ccw) triangles.push(mapped);
    else triangles.push([mapped[0], mapped[2], mapped[1]]);
  }

  // Parois des logements (normales tournées vers l'intérieur de la cavité).
  holes.forEach((hole, h) => {
    const openBase = localOfExtra(h * segments);
    const midBase = localOfExtra(wellBase + h * (segments * 2 + 1));
    const floorBase = midBase + segments;
    const center = floorBase + segments;
    for (let j = 0; j < segments; j++) {
      const jNext = (j + 1) % segments;
      const o = [openBase + j, openBase + jNext];
      const m = [midBase + j, midBase + jNext];
      const f = [floorBase + j, floorBase + jNext];
      triangles.push([o[0], o[1], m[0]]);
      triangles.push([o[1], m[1], m[0]]);
      triangles.push([m[0], m[1], f[0]]);
      triangles.push([m[1], f[1], f[0]]);
      triangles.push([center, f[0], f[1]]);
    }
  });

  return { extra, triangles };
}

function pointInPolygon(point, polygon) {
  let inside = false;
  for (let i = 0, j = polygon.length - 1; i < polygon.length; j = i++) {
    const a = polygon[i];
    const b = polygon[j];
    if ((a.y > point.y) !== (b.y > point.y)
      && point.x < ((b.x - a.x) * (point.y - a.y)) / (b.y - a.y) + a.x) {
      inside = !inside;
    }
  }
  return inside;
}

/**
 * Generates a closed watertight (genus-0) hollow cap with internal female right-handed helical thread.
 * Local +Y points outward from the flat seating base (y = 0).
 * Features 45° bottom chamfer, knurled hand-grip collar, and self-supporting 45° internal ceiling cone.
 */
export function createThreadedCapGeometry(opts) {
  const {
    outerRadius,
    capHeight,
    studMajor,
    studLength,
    threadPitch,
    threadAmp,
    clearance,
    textureAmp = 0,
    radialSegments = 52,
    outerProfileFn = null,
    knurlGrip = true
  } = opts;

  const minOuterR = studMajor + clearance + 0.19;
  const effOuterR = Math.max(outerRadius, minOuterR);
  const boreDepth = studLength + clearance * 1.4 + 0.05;
  const rInnerMid = studMajor - threadAmp + clearance;
  const rInnerRoot = studMajor + clearance;
  const ceilingConeH = rInnerMid * 1.02; // <= 44.5° self-supporting internal roof for all diameters
  const effHeight = Math.max(capHeight, boreDepth + ceilingConeH + Math.max(0.22, effOuterR * 0.24));
  const rInnerEntry = Math.min(effOuterR - 0.07, rInnerRoot + 0.055);
  // Rayon RÉEL de l'embout à sa base : avec un profil personnalisé (galbe « peanut »),
  // reprendre le rayon maximal produisait un disque très fin sous le galbe.
  const outerBaseR = outerProfileFn
    ? Math.max(minOuterR, outerProfileFn(1, effOuterR, effHeight).r)
    : effOuterR;
  const baseChamfer = Math.min(0.08, (outerBaseR - rInnerEntry) * 0.42);

  const makeRing = (y, rFn) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const r = Math.max(0.01, rFn(v));
      ring.push(new THREE.Vector3(r * Math.cos(v), y, -r * Math.sin(v)));
    }
    return ring;
  };

  const startPole = new THREE.Vector3(0, effHeight, 0);
  const endPole = new THREE.Vector3(0, boreDepth + ceilingConeH, 0);
  const rings = [];

  // 1. Outer sculpted cushion dome / body (from top pole y = effHeight down to base chamfer)
  if (outerProfileFn) {
    const outerSteps = 32;
    for (let i = 1; i <= outerSteps; i++) {
      const u = i / outerSteps; // 0 = top pole, 1 = bottom base
      const pt = outerProfileFn(u, effOuterR, effHeight);
      const safeR = Math.max(u > 0.22 ? minOuterR : 0.03, pt.r);
      rings.push(makeRing(pt.y, (v) => {
        const subtleFlute = u > 0.18 && u < 0.84 ? Math.cos(v * 12) * 0.022 : 0;
        const rib = textureAmp > 0 && u > 0.14 && u < 0.86
          ? (Math.sin(u * Math.PI * 10) * (0.55 + 0.45 * Math.cos(v * 8)) * textureAmp * 0.85)
          : 0;
        return Math.max(0.02, safeR + subtleFlute + rib);
      }));
    }
  } else {
    const domeH = Math.min(effHeight * 0.62, effOuterR * 0.92);
    const skirtH = Math.max(0.18, effHeight - domeH);
    const domeSteps = 18;
    for (let i = 1; i <= domeSteps; i++) {
      const u = i / domeSteps;
      const a = u * (Math.PI / 2);
      const y = skirtH + domeH * Math.cos(a);
      const baseR = effOuterR * Math.sin(a);
      rings.push(makeRing(y, (v) => {
        const rib = textureAmp > 0 && i > 2 && i < domeSteps
          ? (Math.sin(u * Math.PI * 6) * (0.55 + 0.45 * Math.cos(v * 8)) * textureAmp * 0.85)
          : 0;
        return Math.max(0.02, baseR + rib);
      }));
    }
    // Sculpted knurled tightening collar skirt (easy finger grip for screwing/unscrewing TPU cap)
    const skirtSteps = 8;
    for (let i = 1; i <= skirtSteps; i++) {
      const u = i / skirtSteps;
      const y = skirtH * (1 - u) + baseChamfer * u;
      const isGroove = u < 0.22;
      const knurlEnv = knurlGrip && u > 0.22 && u < 0.88 ? Math.sin(((u - 0.22) / 0.66) * Math.PI) : 0;
      rings.push(makeRing(y, (v) => {
        const grooveCut = isGroove ? Math.sin((u / 0.22) * Math.PI) * 0.035 : 0;
        const knurl = knurlEnv * Math.cos(v * 16) * 0.026;
        return Math.max(minOuterR, effOuterR - grooveCut + knurl);
      }));
    }
  }

  // 2. 45° bottom edge chamfer + flat seating rim at y = 0 + entry chamfer into female thread
  rings.push(makeRing(0, () => Math.max(rInnerEntry + 0.025, outerBaseR - baseChamfer)));
  rings.push(makeRing(0, () => rInnerEntry));
  rings.push(makeRing(0.05, () => rInnerRoot + 0.015));

  // 3. Internal female helical thread wall (y ascending inside the cap)
  const threadStartY = 0.06;
  const threadEndY = Math.max(threadStartY + 0.15, boreDepth - 0.03);
  const threadSteps = 44;
  for (let i = 0; i <= threadSteps; i++) {
    const u = i / threadSteps;
    const y = threadStartY + u * (threadEndY - threadStartY);
    const env = threadEnvelope(u);
    rings.push(makeRing(y, (v) => {
      const wave = threadWave(y / threadPitch - v / (Math.PI * 2));
      return rInnerMid + threadAmp * env * wave;
    }));
  }

  // 4. Self-supporting 45° conical internal cavity ceiling (zero internal bridging droop)
  const roofSteps = 5;
  for (let i = 1; i < roofSteps; i++) {
    const u = i / roofSteps;
    const y = boreDepth + u * ceilingConeH;
    const r = Math.max(0.02, rInnerMid * (1 - u));
    rings.push(makeRing(y, () => r));
  }

  return buildClosedRingMeshGeometry(startPole, rings, endPole, radialSegments);
}

/**
 * Generates a rigid mounting boss carrying an external right-handed male helical screw (y = -baseEmbed .. +studLength).
 * Local +Y points along the screw axis; seating shoulder is at y = 0.
 * Supports optional flatZMin or splitHalf ('top' keeps z >= 0, 'bottom' keeps z <= 0) for 100% support-free flat printing.
 */
export function createRigidThreadedBossGeometry(opts) {
  const {
    baseRadius,
    baseEmbed = 0.35,
    studMajor,
    studLength,
    threadPitch,
    threadAmp,
    radialSegments = 48,
    flatZMin = null,
    splitHalf = null // null | 'top' (z >= 0) | 'bottom' (z <= 0)
  } = opts;

  const rMid = studMajor - threadAmp;
  const rMinor = Math.max(0.1, studMajor - 2 * threadAmp);

  const makeRing = (y, rFn) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const r = Math.max(0.01, rFn(v));
      const x = r * Math.cos(v);
      let z = -r * Math.sin(v);
      if (splitHalf === 'top') {
        if (z < 0) z = 0;
      } else if (splitHalf === 'bottom') {
        if (z > 0) z = 0;
      } else if (flatZMin !== null && z < flatZMin) {
        z = flatZMin;
      }
      ring.push(new THREE.Vector3(x, y, z));
    }
    return ring;
  };

  const startPole = new THREE.Vector3(0, -baseEmbed - 0.04, 0);
  const endPole = new THREE.Vector3(0, studLength + 0.03, 0);
  const rings = [];

  // Embedded sculpted rigid collar base
  rings.push(makeRing(-baseEmbed, () => baseRadius * 0.65));
  rings.push(makeRing(-baseEmbed * 0.5, () => baseRadius * 1.04));
  rings.push(makeRing(-0.04, () => baseRadius));
  // Flat seating shoulder at y = 0
  // The thread root ring is raised by 0.006: two rings sharing the same plane collapse
  // to zero-area triangles as soon as the lower half is flattened onto the print bed.
  rings.push(makeRing(0, () => Math.max(rMinor + 0.02, baseRadius - 0.025)));
  rings.push(makeRing(0.006, () => rMinor));

  // Male helical screw extending from y = 0.02 to studLength - 0.03
  const threadSteps = 44;
  const y0 = 0.02;
  const y1 = Math.max(y0 + 0.15, studLength - 0.03);
  for (let i = 0; i <= threadSteps; i++) {
    const u = i / threadSteps;
    const y = y0 + u * (y1 - y0);
    const env = threadEnvelope(u);
    rings.push(makeRing(y, (v) => {
      const wave = threadWave(y / threadPitch - v / (Math.PI * 2));
      return rMid + threadAmp * env * wave;
    }));
  }

  // Lead-in chamfer at male screw tip
  rings.push(makeRing(studLength, () => Math.max(0.04, rMinor * 0.72)));
  rings.push(makeRing(studLength + 0.02, () => Math.max(0.02, rMinor * 0.32)));

  return buildClosedRingMeshGeometry(startPole, rings, endPole, radialSegments);
}

/**
 * Generates a closed genus-1 hollow sleeve with internal female helical thread (for foot roller TPU sleeve).
 * Local Y runs from -halfLen to +halfLen, high resolution with sculpted plantar flutes & 45° edge bevels.
 */
export function createThreadedSleeveGeometry(opts) {
  const {
    halfLen,
    outerRadiusFn,
    studMajor,
    threadPitch,
    threadAmp,
    clearance,
    textureAmp = 0,
    radialSegments = 56
  } = opts;

  const rInnerMid = studMajor - threadAmp + clearance;
  const rInnerRoot = studMajor + clearance;
  const minOuter = rInnerRoot + 0.22;

  const makeRing = (y, rFn) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const r = Math.max(0.02, rFn(v));
      ring.push(new THREE.Vector3(r * Math.cos(v), y, -r * Math.sin(v)));
    }
    return ring;
  };

  const rings = [];
  const outerSteps = 56;
  const edgeBevel = 0.08;

  // 1. Outer sculpted ergonomic cushion wall (y from -halfLen + bevel to +halfLen - bevel)
  for (let i = 0; i <= outerSteps; i++) {
    const u = i / outerSteps;
    const y = (-halfLen + edgeBevel) + u * ((halfLen - edgeBevel) * 2);
    const baseR = Math.max(minOuter, outerRadiusFn(u));
    const endFade = Math.sin(Math.min(1, u * 6) * (Math.PI / 2)) * Math.sin(Math.min(1, (1 - u) * 6) * (Math.PI / 2));
    rings.push(makeRing(y, (v) => {
      const tractionFlute = Math.cos(v * 14) * 0.026 * endFade;
      const rib = textureAmp > 0
        ? (Math.sin(u * Math.PI * 16) * (0.60 + 0.40 * Math.cos(v * 7)) * textureAmp * 0.95 * endFade)
        : 0;
      return Math.max(minOuter, baseR + tractionFlute + rib);
    }));
  }

  // 2. Top end face at y = +halfLen + 45° entry chamfer
  const rTopOuter = Math.max(minOuter, outerRadiusFn(1));
  rings.push(makeRing(halfLen, () => Math.max(rInnerRoot + 0.07, rTopOuter - edgeBevel)));
  rings.push(makeRing(halfLen, () => rInnerRoot + 0.05));
  rings.push(makeRing(halfLen - 0.055, () => rInnerRoot + 0.01));

  // 3. Inner female helical thread bore (y descending from +halfLen - 0.065 to -halfLen + 0.065)
  const boreSteps = 68;
  const yTop = halfLen - 0.065;
  const yBot = -halfLen + 0.065;
  for (let i = 0; i <= boreSteps; i++) {
    const u = i / boreSteps;
    const y = yTop + u * (yBot - yTop);
    const env = threadEnvelope(u);
    rings.push(makeRing(y, (v) => {
      const wave = threadWave(y / threadPitch - v / (Math.PI * 2));
      return rInnerMid + threadAmp * env * wave;
    }));
  }

  // 4. Bottom end face at y = -halfLen + 45° entry chamfer closing cleanly back to ring 0
  const rBotOuter = Math.max(minOuter, outerRadiusFn(0));
  rings.push(makeRing(-halfLen + 0.055, () => rInnerRoot + 0.01));
  rings.push(makeRing(-halfLen, () => rInnerRoot + 0.05));
  rings.push(makeRing(-halfLen, () => Math.max(rInnerRoot + 0.07, rBotOuter - edgeBevel)));

  return buildClosedTorusMeshGeometry(rings, radialSegments);
}
