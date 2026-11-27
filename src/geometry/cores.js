import * as THREE from 'three';
import { buildClosedRingMeshGeometry } from './mesh-builders.js';
import { threadEnvelope, threadWave } from './threads.js';

/**
 * Noyaux rigides des rouleaux (bas du dos « peanut », voûte plantaire « foot ») :
 * filetage mâle continu imprimable debout, sans support.
 */

/**
 * Rigid Peanut central double-threaded core — 100% upright printable without supports:
 * flat 45°-chamfered bottom end face + 45°-tapered central spinal collar shoulders (zero 90° overhang).
 */
export function createPeanutRigidCoreGeometry({ halfLen, spinalHalf, studMajor, threadPitch, threadAmp, radialSegments = 52 }) {
  const rMid = studMajor - threadAmp;
  const rMinor = Math.max(0.14, studMajor - 2 * threadAmp);
  const collarR = Math.max(studMajor + 0.20, 0.84);
  const collarTaper = Math.max(0.22, (collarR - rMinor) * 1.15); // <= 41° transition!

  const makeRing = (y, rFn) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const r = Math.max(0.01, rFn(v));
      ring.push(new THREE.Vector3(r * Math.cos(v), y, -r * Math.sin(v)));
    }
    return ring;
  };

  const startPole = new THREE.Vector3(0, -halfLen, 0);
  const endPole = new THREE.Vector3(0, halfLen + 0.04, 0);
  const rings = [];

  // Flat bottom print base at y = -halfLen + 45° chamfer into left male screw
  rings.push(makeRing(-halfLen, () => rMinor * 0.45));
  rings.push(makeRing(-halfLen, () => Math.max(0.12, rMinor - 0.08)));
  rings.push(makeRing(-halfLen + 0.08, () => rMinor));

  // Left external male helical thread (rigid plastic)
  const threadSteps = 48;
  const ly0 = -halfLen + 0.10;
  const ly1 = -spinalHalf - collarTaper - 0.02;
  for (let i = 0; i <= threadSteps; i++) {
    const u = i / threadSteps;
    const y = ly0 + u * (ly1 - ly0);
    const dist = (-spinalHalf - collarTaper) - y;
    const env = threadEnvelope(1 - u);
    rings.push(makeRing(y, (v) => {
      const wave = threadWave(dist / threadPitch + v / (Math.PI * 2));
      return rMid + threadAmp * env * wave;
    }));
  }

  // 45°-tapered lower collar transition (zero overhang when printed upright!)
  const taperSteps = 5;
  for (let i = 0; i <= taperSteps; i++) {
    const u = i / taperSteps;
    const y = -spinalHalf - collarTaper + u * collarTaper;
    const r = rMinor + u * (collarR - rMinor);
    rings.push(makeRing(y, () => r));
  }

  // Central sculpted rigid spinal clearance groove with twin framing ridges
  const midSteps = 14;
  for (let i = 1; i < midSteps; i++) {
    const u = i / midSteps;
    const y = -spinalHalf + u * (spinalHalf * 2);
    const groove = Math.sin(u * Math.PI) * 0.14;
    rings.push(makeRing(y, () => collarR - groove));
  }

  // Upper 45°-tapered collar transition into right male screw
  for (let i = 0; i <= taperSteps; i++) {
    const u = i / taperSteps;
    const y = spinalHalf + u * collarTaper;
    const r = collarR - u * (collarR - rMinor);
    rings.push(makeRing(y, () => r));
  }

  // Right external male helical thread (rigid plastic)
  const ry0 = spinalHalf + collarTaper + 0.02;
  const ry1 = halfLen - 0.05;
  for (let i = 0; i <= threadSteps; i++) {
    const u = i / threadSteps;
    const y = ry0 + u * (ry1 - ry0);
    const dist = y - (spinalHalf + collarTaper);
    const env = threadEnvelope(u);
    rings.push(makeRing(y, (v) => {
      const wave = threadWave(dist / threadPitch - v / (Math.PI * 2));
      return rMid + threadAmp * env * wave;
    }));
  }

  // Right tip bevel
  rings.push(makeRing(halfLen, () => Math.max(0.05, rMinor * 0.72)));
  rings.push(makeRing(halfLen + 0.025, () => Math.max(0.03, rMinor * 0.35)));

  return buildClosedRingMeshGeometry(startPole, rings, endPole, radialSegments);
}

/**
 * Rigid Foot Roller shaft with wide flat beveled left flange (antislip notched rim) +
 * continuous vertical male helical screw — prints 100% upright on flat flange without supports.
 */
export function createFootRigidCoreGeometry({ flangeOuterR, flangeStart, flangeEnd, shaftEnd, studMajor, threadPitch, threadAmp, radialSegments = 56 }) {
  const rMid = studMajor - threadAmp;
  const rMinor = Math.max(0.18, studMajor - 2 * threadAmp);
  const bevel = 0.24;

  const makeRing = (y, rFn) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const v = (j / radialSegments) * Math.PI * 2;
      const r = Math.max(0.01, rFn(v));
      ring.push(new THREE.Vector3(r * Math.cos(v), y, -r * Math.sin(v)));
    }
    return ring;
  };

  const startPole = new THREE.Vector3(0, flangeStart, 0);
  const endPole = new THREE.Vector3(0, shaftEnd + 0.04, 0);
  const rings = [];

  // Wide dead-flat bottom flange face at y = flangeStart + exact 45° bottom bevel
  rings.push(makeRing(flangeStart, () => (flangeOuterR - bevel) * 0.48));
  rings.push(makeRing(flangeStart, () => flangeOuterR - bevel));
  for (let k = 1; k <= 5; k++) {
    const f = k / 5;
    rings.push(makeRing(flangeStart + bevel * f, () => (flangeOuterR - bevel) + bevel * f));
  }
  // Sculpted anti-slip notched outer flange rim
  const rimSteps = 5;
  for (let k = 1; k <= rimSteps; k++) {
    const u = k / rimSteps;
    const y = (flangeStart + bevel) + u * ((flangeEnd - 0.06) - (flangeStart + bevel));
    const notchEnv = Math.sin(u * Math.PI);
    rings.push(makeRing(y, (v) => flangeOuterR + notchEnv * Math.cos(v * 20) * 0.032));
  }
  rings.push(makeRing(flangeEnd, () => flangeOuterR - 0.05));
  rings.push(makeRing(flangeEnd, () => rMinor));

  // Continuous rigid external male helical shaft (for TPU sleeve + right rigid flange nut)
  const threadSteps = 76;
  const y0 = flangeEnd + 0.03;
  const y1 = shaftEnd - 0.04;
  for (let i = 0; i <= threadSteps; i++) {
    const u = i / threadSteps;
    const y = y0 + u * (y1 - y0);
    const env = threadEnvelope(u);
    rings.push(makeRing(y, (v) => {
      const wave = threadWave((y - flangeEnd) / threadPitch - v / (Math.PI * 2));
      return rMid + threadAmp * env * wave;
    }));
  }

  // Tip bevel
  rings.push(makeRing(shaftEnd, () => Math.max(0.06, rMinor * 0.72)));
  rings.push(makeRing(shaftEnd + 0.02, () => Math.max(0.03, rMinor * 0.34)));

  return buildClosedRingMeshGeometry(startPole, rings, endPole, radialSegments);
}
