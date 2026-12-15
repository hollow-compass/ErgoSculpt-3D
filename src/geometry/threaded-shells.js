/**
 * Capuchons vissés, boss mâles et manchons taraudés (filetage hélicoïdal).
 */
import { Vector3 } from 'three';
import { buildClosedRingMeshGeometry, buildClosedTorusMeshGeometry } from './mesh-builders.js';
import { threadEnvelope, threadWave } from './threads.js';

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
      ring.push(new Vector3(r * Math.cos(v), y, -r * Math.sin(v)));
    }
    return ring;
  };

  const startPole = new Vector3(0, effHeight, 0);
  const endPole = new Vector3(0, boreDepth + ceilingConeH, 0);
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
        return Math.max(0.02, safeR + subtleFlute);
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
      rings.push(makeRing(y, () => {
        return Math.max(0.02, baseR);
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
      ring.push(new Vector3(x, y, z));
    }
    return ring;
  };

  const startPole = new Vector3(0, -baseEmbed - 0.04, 0);
  const endPole = new Vector3(0, studLength + 0.03, 0);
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
      ring.push(new Vector3(r * Math.cos(v), y, -r * Math.sin(v)));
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
      return Math.max(minOuter, baseR + tractionFlute);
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
