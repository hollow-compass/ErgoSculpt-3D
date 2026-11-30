import { CatmullRomCurve3, Mesh, Vector3 } from 'three';
import { getGeometryMaterial } from './material.js';
import { buildClosedRingMeshGeometry } from './mesh-builders.js';
import { threadEnvelope, threadWave } from './threads.js';
import { SOCKET_RIM_STEPS } from './dowel-specs.js';

/**
 * Corps principal : tube sculpté balayé (section variable, rainures, colliers,
 * coupe longitudinale et logements de goupilles).
 */

/**
 * High-detail parametric ergonomic tube / loft builder.
 * Supports:
 *  - Planar XY frame (zero Frenet twist) with optional flatZMin coplanar print bed face + exact 45° bottom chamfers
 *  - Asymmetric left/right width profiles (finger grooves on one or both sides)
 *  - Sculpted dorsal structural rib (+Z crown) and functional collar rings
 *  - Support-free rounded nose caps (45° front chamfer) or rigid male helical screws (flush with flatZMin when flat-lying)
 */
export function createSculptedTube(points, opts = {}) {
  const {
    radiusFn = () => 0.75,
    widthLeftFn = null,
    widthRightFn = null,
    topHeightFn = null,
    tubularSegments = 80,
    radialSegments = 52,
    flatZMin = null, // When set (negative number), tube lies in XY plane with dead-flat print face at z = flatZMin + 45° chamfers
    splitHalf = null, // null | 'top' (z >= 0) | 'bottom' (z <= 0) — analytical 360° split
    sockets = [], // Array of { x, y, radius, depth } — alignment dowel sockets drilled in the joint face
    chamfer = 0.16,
    dorsalRib = 0,
    dorsalRibRange = [0.08, 0.92],
    collars = [], // Array of { t, width, height }
    startStud = null,
    endStud = null,
    flatBaseY = null, // Optional vertical-standing flat bottom clipping at y = flatBaseY
    flatBedY = null, // When set (negative), flat print bed at y = flatBedY with vertical walls + 45° chamfers, axis kept in XZ
    flatStartCap = false, // When true, start end closes with a flat disc directly at P0 (zero buried overhang)
    flatEndCap = false // When true, end closes with a flush flat disc at P1 (butt joint, e.g. lug on a bushing)
  } = opts;

  const curve = new CatmullRomCurve3(points, false, 'centripetal', 0.5);
  const isSplit = splitHalf === 'top' || splitHalf === 'bottom';
  const splitSign = splitHalf === 'bottom' ? -1 : 1;
  const useFlatY = !isSplit && flatBedY !== null;
  const usePlanarXY = isSplit || flatZMin !== null || useFlatY;
  // When part of the tube is flattened onto a print plane (split half or flat back),
  // the mid-point vertex of the flattened half collapses exactly onto the ring centre.
  // Two consecutive rings sharing that centre would then share one vertex and create
  // zero-area triangles, so the stud seating rings are nudged off the attachment plane.
  const studSeatOffset = usePlanarXY ? 0.004 : 0;
  // Recul des sommets rabattus sur la face de joint des demi-pièces (voir pushStudRing).
  const JOINT_FACE_SEPARATION = 1e-4;
  const frames = usePlanarXY ? null : curve.computeFrenetFrames(tubularSegments, false);
  const effRadial = Math.max(radialSegments, (startStud || endStud) ? 48 : 44);
  const capRings = 10;

  const evalCollarBoost = (t) => {
    let boost = 0;
    for (let i = 0; i < collars.length; i++) {
      const c = collars[i];
      const dt = (t - c.t) / (c.width || 0.035);
      if (Math.abs(dt) < 2.8) {
        boost += (c.height || 0.08) * Math.exp(-dt * dt);
      }
    }
    return boost;
  };

  /**
   * Local frame of a socket on the current section plane: the socket axis is parallel
   * to Z, so the section plane cuts it as a strip of half-width sqrt(R^2 - w0^2).
   */
  const evalSocket = (fr, wL, wR) => {
    let best = null;
    for (const s of sockets) {
      const dx = s.x - fr.P.x;
      const dy = s.y - fr.P.y;
      const w0 = dx * fr.T.x + dy * fr.T.y;              // distance along the tangent
      if (Math.abs(w0) > s.radius * 1.15) continue;      // section misses the socket
      const rc = Math.sqrt(Math.max(0, s.radius * s.radius - w0 * w0));
      const s0 = dx * fr.S.x + dy * fr.S.y;               // lateral position of the socket axis
      // On tight curves a distant section can be tangent-aligned with a socket: the strip
      // would then land outside the joint face, so the socket is ignored there.
      if (s0 - rc > wR || s0 + rc < -wL) continue;
      if (!best || rc > best.rc) best = { s0, rc, R: s.radius, d: s.depth, w0 };
    }
    return best;
  };

  const getPlanarFrameAt = (t) => {
    const P = curve.getPointAt(t);
    const T = curve.getTangentAt(t);
    T.z = 0;
    if (T.lengthSq() < 1e-8) T.set(1, 0, 0);
    T.normalize();
    // (S, U, T) is right-handed with U = (0, 0, +1) perpendicular to print bed
    const S = new Vector3(-T.y, T.x, 0);
    const U = new Vector3(0, 0, 1);
    return { P: new Vector3(P.x, P.y, 0), T, S, U };
  };

  /**
   * Repère du cadre posé à plat sur un plateau horizontal `y = flatBedY` : l'axe du
   * tube reste dans le plan XZ et U = +Y. La section est alors construite par
   * `evalFlatCrossSection` (fond plat, parois verticales, chanfrein à 45°, sommet
   * arrondi) au lieu d'un cercle rogné dont les flancs s'évasent au-dessus du fond.
   */
  const getFlatBedFrameAt = (t) => {
    const P = curve.getPointAt(t);
    const T = curve.getTangentAt(t);
    T.y = 0;
    if (T.lengthSq() < 1e-8) T.set(1, 0, 0);
    T.normalize();
    // (S, U, T) right-handed with U = (0, +1, 0) perpendicular to the print bed
    const U = new Vector3(0, 1, 0);
    const S = new Vector3().crossVectors(U, T).normalize();
    return { P: new Vector3(P.x, 0, P.z), T, S, U };
  };

  const getFrameAt = (idx) => {
    const t = idx / tubularSegments;
    const P = curve.getPointAt(t);
    if (useFlatY) return getFlatBedFrameAt(t);
    if (usePlanarXY) return getPlanarFrameAt(t);
    return {
      P,
      T: frames.tangents[idx].clone().normalize(),
      S: frames.normals[idx].clone().normalize(),
      U: frames.binormals[idx].clone().normalize()
    };
  };

  /**
   * Ring parameters along the sweep. Around each dowel socket the sections are refined
   * so that the rim of the hole (a circle in the joint plane) is sampled finely enough
   * to read as a round bore and not as a coarse polygon.
   */
  const buildRingParams = () => {
    const params = [];
    for (let i = 0; i <= tubularSegments; i++) params.push(i / tubularSegments);
    if (!isSplit || !sockets.length) return params;
    const curveLen = Math.max(1e-4, curve.getLength());
    // Distance signée (le long de la tangente de la courbe) entre le plan de section
    // et l'axe du logement : w0(t). Elle est décroissante au voisinage du logement.
    const w0At = (s, t) => {
      const P = curve.getPointAt(t);
      const T = curve.getTangentAt(t);
      return (s.x - P.x) * T.x + (s.y - P.y) * T.y;
    };
    for (const s of sockets) {
      const t0 = s.t != null ? s.t : 0.5;
      const R = s.radius;
      const span = Math.min(0.12, (R * 1.6) / curveLen);
      // Répartition angulaire UNIFORME du bord du trou : chaque anneau est placé sur
      // un angle régulier du cercle (et non à pas constant le long de la courbe), ce
      // qui donne un perçage visuellement rond.
      for (let k = 0; k <= SOCKET_RIM_STEPS; k++) {
        const theta = -Math.PI / 2 + (k / SOCKET_RIM_STEPS) * Math.PI;
        const target = R * Math.sin(theta);
        let lo = Math.max(0, t0 - span);
        let hi = Math.min(1, t0 + span);
        if (w0At(s, lo) < target || w0At(s, hi) > target) {
          // Hors de portée du logement : position approchée.
          params.push(t0 - target / curveLen);
          continue;
        }
        for (let it = 0; it < 24; it++) {
          const mid = (lo + hi) * 0.5;
          if (w0At(s, mid) > target) lo = mid; else hi = mid;
        }
        const t = (lo + hi) * 0.5;
        if (t <= 0 || t >= 1) continue;
        params.push(t);
      }
    }
    params.sort((a, b) => a - b);
    const out = [];
    for (const t of params) {
      if (!out.length || t - out[out.length - 1] > 1e-4) out.push(t);
    }
    if (out.length && 1 - out[out.length - 1] > 1e-4) out.push(1);
    return out;
  };

  /**
   * Cross-section of a split half.
   * - v <= PI: the rounded outer surface (half of the tube).
   * - v >  PI: the flat joint face (u = 0), drilled by the alignment dowel socket.
   *
   * The socket is a true cylinder along the split axis (Z). The tube's cross-section
   * plane CONTAINS that axis, so it cuts the cylinder as a strip of half-width
   * sqrt(R^2 - w0^2) (w0 = distance from the socket axis to the plane). The flat face
   * therefore keeps a fixed subdivision and morphs continuously between "plain face"
   * and "full socket" as the plane sweeps the cylinder.
   */
  const evalHalfCrossSection = (v, wL, wR, hTop, ribH, socket) => {
    if (v <= Math.PI) {
      const cs = Math.cos(v);
      const sn = Math.sin(v);
      const wSide = cs >= 0 ? wR : wL;
      const s = wSide * cs;
      const uBase = hTop * Math.pow(Math.max(0, sn), 0.90);
      const rib = ribH > 0 ? ribH * Math.pow(Math.max(0, sn), 6) : 0;
      return { s, u: splitSign * (uBase + rib) };
    }
    const a = (v - Math.PI) / Math.PI; // 0..1 from (-wL, 0) -> (+wR, 0)
    if (!socket) {
      // No socket on this section: plain joint face.
      return { s: -wL + (wL + wR) * a, u: 0 };
    }
    const { s0, rc, R, d, w0 } = socket;
    const mw = rc / R;                          // width morph: 0 = socket absent, 1 = full width
    // The bore keeps its full depth over most of the hole (so the dowel seats on a
    // flat floor) and only tapers in a narrow lead-in band at the rim.
    const md = Math.min(1, mw / 0.55);
    const w = Math.max(rc, R * 0.08);          // never collapse (keeps the mesh valid)
    const sL = s0 - w;
    const sR = s0 + w;
    if (a <= 0.30) {
      const f = a / 0.30;
      return { s: -wL + (sL + wL) * f, u: 0 };
    }
    if (a >= 0.70) {
      const f = (a - 0.70) / 0.30;
      return { s: sR + (wR - sR) * f, u: 0 };
    }
    // Socket zone: morph between the flat face and the drilled profile.
    // The bore has a FLAT floor: the section plane contains the socket axis, so a
    // conical roof would be swept into a spurious ridge along that axis. With a flat
    // floor the union of the sections is exactly the cylinder (the footprint extruded).
    const q = (a - 0.30) / 0.40;
    const flatS = sL + (sR - sL) * q;
    let notchS;
    let notchU;
    if (q < 0.25) {
      const f = q / 0.25;
      notchS = sL;
      notchU = d * f;
    } else if (q < 0.75) {
      const f = (q - 0.25) / 0.50;
      notchS = sL + (sR - sL) * f;
      notchU = d;
    } else {
      const f = (q - 0.75) / 0.25;
      notchS = sR;
      notchU = d * (1 - f);
    }
    return {
      s: flatS + (notchS - flatS) * mw,
      u: splitSign * notchU * md
    };
  };

  const evalFlatCrossSection = (v, wL, wR, hTop, D, chSize, ribH) => {
    if (v <= Math.PI) {
      const cs = Math.cos(v);
      const sn = Math.sin(v);
      const wSide = cs >= 0 ? wR : wL;
      const s = wSide * cs;
      const uBase = hTop * Math.pow(Math.max(0, sn), 0.88);
      const rib = ribH > 0 ? ribH * Math.pow(Math.max(0, sn), 6) : 0;
      return { s, u: uBase + rib };
    }
    const a = (v - Math.PI) / Math.PI; // 0..1 from (-wL, 0) -> bottom flat -> (+wR, 0)
    const chL = Math.min(chSize, D * 0.48, wL * 0.42);
    const chR = Math.min(chSize, D * 0.48, wR * 0.42);
    const uWallL = -(D - chL);
    const uWallR = -(D - chR);
    if (a <= 0.22) {
      const f = a / 0.22;
      return { s: -wL, u: uWallL * f };
    }
    if (a <= 0.36) {
      const f = (a - 0.22) / 0.14;
      return { s: -wL + chL * f, u: uWallL - chL * f };
    }
    if (a <= 0.64) {
      const f = (a - 0.36) / 0.28;
      const s0 = -(wL - chL);
      const s1 = (wR - chR);
      return { s: s0 + (s1 - s0) * f, u: -D };
    }
    if (a <= 0.78) {
      const f = (a - 0.64) / 0.14;
      return { s: (wR - chR) + chR * f, u: -D + chR * f };
    }
    const f = (a - 0.78) / 0.22;
    return { s: wR, u: uWallR * (1 - f) };
  };

  const f0 = getFrameAt(0);
  const f1 = getFrameAt(tubularSegments);
  const startBaseR = Math.max(0.08, radiusFn(0));
  const endBaseR = Math.max(0.08, radiusFn(1));
  const D = (!isSplit && usePlanarXY) ? Math.abs(useFlatY ? flatBedY : flatZMin) : 0;

  let startPole;
  let endPole;
  const rings = [];

  // Le filetage module le rayon : deux sommets voisins d'un même anneau peuvent se
  // confondre sur la face de joint, ce qui produit un triangle d'aire nulle refusé à
  // l'export. On les écarte de 1e-4 unité (≈ 0,002 mm) **dans le plan de la face** :
  // le maillage reste fermé et le plan de collage reste exact.
  const tooCloseOnJointFace = (a, b) => Math.hypot(a.s - b.s, a.u - b.u) < JOINT_FACE_SEPARATION;
  const separateJointFacePoints = (planar) => {
    const n = planar.length;
    for (let j = 1; j < n; j++) {
      const prev = planar[j - 1];
      const cur = planar[j];
      if (!tooCloseOnJointFace(prev, cur)) continue;
      cur.s = prev.s + (cur.s >= prev.s ? JOINT_FACE_SEPARATION : -JOINT_FACE_SEPARATION);
    }
    const first = planar[0];
    const last = planar[n - 1];
    let guard = 0;
    while (tooCloseOnJointFace(last, first) && guard < 4) {
      const prev = planar[n - 2];
      last.s = prev.s + (last.s >= prev.s ? JOINT_FACE_SEPARATION : -JOINT_FACE_SEPARATION);
      guard++;
    }
  };

  const pushStudRing = (origin, axis, S, U, dist, rFn, clampFlat) => {
    const center = origin.clone().addScaledVector(axis, dist);
    const planar = [];
    for (let j = 0; j < effRadial; j++) {
      const v = (j / effRadial) * Math.PI * 2;
      if (isSplit) {
        // Preserve exact 3D right-handed helix angle on BOTH upper (z >= 0) and lower (z <= 0) halves!
        const vWorld = splitHalf === 'bottom' ? (Math.PI * 2 - v) : v;
        const r = Math.max(0.01, rFn(vWorld));
        const s = r * Math.cos(v);
        let u = splitSign * r * Math.sin(v);
        if (splitHalf === 'top' && u < 0) u = 0;
        if (splitHalf === 'bottom' && u > 0) u = 0;
        planar.push({ s, u });
      } else {
        const r = Math.max(0.01, rFn(v));
        const s = r * Math.cos(v);
        let u = r * Math.sin(v);
        if (clampFlat && u < -D) u = -D;
        planar.push({ s, u });
      }
    }
    if (isSplit) separateJointFacePoints(planar);
    const ring = planar.map(({ s, u }) => new Vector3(
      center.x + s * S.x + u * U.x,
      center.y + s * S.y + u * U.y,
      center.z + s * S.z + u * U.z
    ));
    rings.push(ring);
  };

  // --- START CAP OR RIGID EXTERNAL MALE HELICAL SCREW ---
  if (startStud) {
    const { studMajor, studLength, threadPitch, threadAmp } = startStud;
    const rMid = studMajor - threadAmp;
    const rMinor = Math.max(0.1, studMajor - 2 * threadAmp);
    const axis = f0.T.clone().negate();
    startPole = f0.P.clone().addScaledVector(axis, studLength + 0.03);

    pushStudRing(f0.P, axis, f0.S, f0.U, studLength + 0.018, () => Math.max(0.02, rMinor * 0.34), usePlanarXY);
    pushStudRing(f0.P, axis, f0.S, f0.U, studLength, () => Math.max(0.04, rMinor * 0.72), usePlanarXY);

    const threadSteps = 42;
    const dMax = Math.max(0.16, studLength - 0.03);
    const dMin = 0.02;
    for (let i = 0; i <= threadSteps; i++) {
      const u = i / threadSteps;
      const dist = dMax - u * (dMax - dMin);
      const env = threadEnvelope(1 - u);
      pushStudRing(f0.P, axis, f0.S, f0.U, dist, (v) => {
        const wave = threadWave(dist / threadPitch + v / (Math.PI * 2));
        return rMid + threadAmp * env * wave;
      }, usePlanarXY);
    }

    // Rigid seating shoulder at P0
    pushStudRing(f0.P, axis, f0.S, f0.U, studSeatOffset, () => rMinor, usePlanarXY);
    if (!usePlanarXY) {
      pushStudRing(f0.P, axis, f0.S, f0.U, 0, () => Math.max(rMinor + 0.02, startBaseR - 0.02), false);
    }
  } else if (isSplit) {
    // Complete 180° hemispherical half-dome nose lying dead-flat on cut plane z = 0 (zero overhang!)
    const wL0 = Math.max(0.10, widthLeftFn ? widthLeftFn(0) : startBaseR);
    const wR0 = Math.max(0.10, widthRightFn ? widthRightFn(0) : startBaseR);
    const hT0 = Math.max(0.10, topHeightFn ? topHeightFn(0) : startBaseR);
    const tipLen = Math.max(0.32, (wL0 + wR0) * 0.45);
    startPole = f0.P.clone().addScaledVector(f0.T, -tipLen);

    for (let k = capRings - 1; k >= 1; k--) {
      const alpha = (k / capRings) * (Math.PI / 2);
      const dist = tipLen * Math.sin(alpha);
      const cosA = Math.cos(alpha);
      const wL = Math.max(0.03, wL0 * cosA);
      const wR = Math.max(0.03, wR0 * cosA);
      const curH = Math.max(0.02, hT0 * cosA);
      const center = f0.P.clone().addScaledVector(f0.T, -dist);
      const ring = [];
      for (let j = 0; j < effRadial; j++) {
        const v = (j / effRadial) * Math.PI * 2;
        const pt = evalHalfCrossSection(v, wL, wR, curH, 0, 0, 0);
        ring.push(new Vector3(
          center.x + pt.s * f0.S.x + pt.u * f0.U.x,
          center.y + pt.s * f0.S.y + pt.u * f0.U.y,
          center.z + pt.s * f0.S.z + pt.u * f0.U.z
        ));
      }
      rings.push(ring);
    }
  } else if (usePlanarXY) {
    // Support-free 45°-chamfered ergonomic nose cap lying flat on z = -D
    const wL0 = Math.max(0.10, widthLeftFn ? widthLeftFn(0) : startBaseR);
    const wR0 = Math.max(0.10, widthRightFn ? widthRightFn(0) : startBaseR);
    const hT0 = Math.max(0.10, topHeightFn ? topHeightFn(0) : startBaseR);
    const tipLen = Math.max(0.32, (wL0 + wR0) * 0.44);
    const frontCh = Math.min(chamfer, D * 0.55, tipLen * 0.45);
    const poleU = -D + frontCh;
    startPole = f0.P.clone().addScaledVector(f0.T, -tipLen).addScaledVector(f0.U, poleU);

    for (let k = capRings - 1; k >= 1; k--) {
      const alpha = (k / capRings) * (Math.PI / 2);
      const dist = tipLen * Math.sin(alpha);
      const cosA = Math.cos(alpha);
      const wL = Math.max(0.03, wL0 * cosA);
      const wR = Math.max(0.03, wR0 * cosA);
      const lift = Math.max(0, dist - (tipLen - frontCh));
      const curD = Math.max(0.02, D - lift);
      const curH = Math.max(-curD + 0.03, poleU + (hT0 - poleU) * cosA);
      const center = f0.P.clone().addScaledVector(f0.T, -dist);
      const ring = [];
      for (let j = 0; j < effRadial; j++) {
        const v = (j / effRadial) * Math.PI * 2;
        const pt = evalFlatCrossSection(v, wL, wR, Math.max(0.02, curH), curD, Math.min(chamfer, curD * 0.45), 0, 0);
        const finalU = Math.max(-D + lift, pt.u);
        ring.push(new Vector3(
          center.x + pt.s * f0.S.x + finalU * f0.U.x,
          center.y + pt.s * f0.S.y + finalU * f0.U.y,
          center.z + pt.s * f0.S.z + finalU * f0.U.z
        ));
      }
      rings.push(ring);
    }
  } else if (flatStartCap) {
    startPole = f0.P.clone();
    if (flatBaseY !== null) startPole.y = flatBaseY;
    const innerR = Math.max(0.05, startBaseR * 0.45);
    const ring = [];
    for (let j = 0; j < effRadial; j++) {
      const v = (j / effRadial) * Math.PI * 2;
      const p = new Vector3(
        f0.P.x + innerR * (Math.cos(v) * f0.S.x + Math.sin(v) * f0.U.x),
        f0.P.y + innerR * (Math.cos(v) * f0.S.y + Math.sin(v) * f0.U.y),
        f0.P.z + innerR * (Math.cos(v) * f0.S.z + Math.sin(v) * f0.U.z)
      );
      if (flatBaseY !== null) p.y = flatBaseY;
      ring.push(p);
    }
    rings.push(ring);
  } else {
    startPole = f0.P.clone().addScaledVector(f0.T, -startBaseR);
    if (flatBaseY !== null && startPole.y < flatBaseY) startPole.y = flatBaseY;
    for (let k = 1; k < capRings; k++) {
      const alpha = (k / capRings) * (Math.PI / 2);
      const ringCenter = f0.P.clone().addScaledVector(f0.T, -startBaseR * Math.cos(alpha));
      const r = Math.max(0.01, startBaseR * Math.sin(alpha));
      const ring = [];
      for (let j = 0; j < effRadial; j++) {
        const v = (j / effRadial) * Math.PI * 2;
        const p = new Vector3(
          ringCenter.x + r * (Math.cos(v) * f0.S.x + Math.sin(v) * f0.U.x),
          ringCenter.y + r * (Math.cos(v) * f0.S.y + Math.sin(v) * f0.U.y),
          ringCenter.z + r * (Math.cos(v) * f0.S.z + Math.sin(v) * f0.U.z)
        );
        if (flatBaseY !== null && p.y < flatBaseY) p.y = flatBaseY;
        ring.push(p);
      }
      rings.push(ring);
    }
  }

  // --- MAIN SCULPTED BODY RINGS ---
  const ringParams = buildRingParams();
  for (let i = 0; i < ringParams.length; i++) {
    const t = ringParams[i];
    const fr = useFlatY ? getFlatBedFrameAt(t) : usePlanarXY ? getPlanarFrameAt(t) : getFrameAt(i);
    const collar = evalCollarBoost(t);
    const baseR = Math.max(0.06, radiusFn(t)) + collar;
    const ribEnv = (dorsalRib > 0 && t > dorsalRibRange[0] && t < dorsalRibRange[1])
      ? Math.sin(((t - dorsalRibRange[0]) / (dorsalRibRange[1] - dorsalRibRange[0])) * Math.PI)
      : 0;

    const ring = [];
    if (isSplit) {
      const wL = Math.max(0.10, (widthLeftFn ? widthLeftFn(t) : radiusFn(t)) + collar);
      const wR = Math.max(0.10, (widthRightFn ? widthRightFn(t) : radiusFn(t)) + collar);
      const hT = Math.max(0.10, (topHeightFn ? topHeightFn(t) : radiusFn(t)) + collar);
      const socket = evalSocket(fr, wL, wR);
      for (let j = 0; j < effRadial; j++) {
        const v = (j / effRadial) * Math.PI * 2;
        const pt = evalHalfCrossSection(v, wL, wR, hT, dorsalRib * ribEnv, socket);
        ring.push(new Vector3(
          fr.P.x + pt.s * fr.S.x + pt.u * fr.U.x,
          fr.P.y + pt.s * fr.S.y + pt.u * fr.U.y,
          fr.P.z + pt.s * fr.S.z + pt.u * fr.U.z
        ));
      }
    } else if (usePlanarXY) {
      const wL = Math.max(0.10, (widthLeftFn ? widthLeftFn(t) : radiusFn(t)) + collar);
      const wR = Math.max(0.10, (widthRightFn ? widthRightFn(t) : radiusFn(t)) + collar);
      const hT = Math.max(0.10, (topHeightFn ? topHeightFn(t) : radiusFn(t)) + collar);
      for (let j = 0; j < effRadial; j++) {
        const v = (j / effRadial) * Math.PI * 2;
        const pt = evalFlatCrossSection(v, wL, wR, hT, D, chamfer, dorsalRib * ribEnv);
        ring.push(new Vector3(
          fr.P.x + pt.s * fr.S.x + pt.u * fr.U.x,
          fr.P.y + pt.s * fr.S.y + pt.u * fr.U.y,
          fr.P.z + pt.s * fr.S.z + pt.u * fr.U.z
        ));
      }
    } else {
      for (let j = 0; j < effRadial; j++) {
        const v = (j / effRadial) * Math.PI * 2;
        const r = Math.max(0.04, baseR);
        const p = new Vector3(
          fr.P.x + r * (Math.cos(v) * fr.S.x + Math.sin(v) * fr.U.x),
          fr.P.y + r * (Math.cos(v) * fr.S.y + Math.sin(v) * fr.U.y),
          fr.P.z + r * (Math.cos(v) * fr.S.z + Math.sin(v) * fr.U.z)
        );
        if (flatBaseY !== null && p.y < flatBaseY) p.y = flatBaseY;
        ring.push(p);
      }
    }
    rings.push(ring);
  }

  // --- END CAP OR RIGID EXTERNAL MALE HELICAL SCREW ---
  if (endStud) {
    const { studMajor, studLength, threadPitch, threadAmp } = endStud;
    const rMid = studMajor - threadAmp;
    const rMinor = Math.max(0.1, studMajor - 2 * threadAmp);
    endPole = f1.P.clone().addScaledVector(f1.T, studLength + 0.03);

    if (!usePlanarXY) {
      pushStudRing(f1.P, f1.T, f1.S, f1.U, 0, () => Math.max(rMinor + 0.02, endBaseR - 0.02), false);
    }
    pushStudRing(f1.P, f1.T, f1.S, f1.U, studSeatOffset, () => rMinor, usePlanarXY);

    const threadSteps = 42;
    const dMin = 0.02;
    const dMax = Math.max(0.16, studLength - 0.03);
    for (let i = 0; i <= threadSteps; i++) {
      const u = i / threadSteps;
      const dist = dMin + u * (dMax - dMin);
      const env = threadEnvelope(u);
      pushStudRing(f1.P, f1.T, f1.S, f1.U, dist, (v) => {
        const wave = threadWave(dist / threadPitch - v / (Math.PI * 2));
        return rMid + threadAmp * env * wave;
      }, usePlanarXY);
    }

    pushStudRing(f1.P, f1.T, f1.S, f1.U, studLength, () => Math.max(0.04, rMinor * 0.72), usePlanarXY);
    pushStudRing(f1.P, f1.T, f1.S, f1.U, studLength + 0.018, () => Math.max(0.02, rMinor * 0.34), usePlanarXY);
  } else if (flatEndCap) {
    // Fond plat en bout : la pièce s'arrête net sur un plan perpendiculaire à l'axe.
    // Utilisé pour aboutir en appui plan sur une autre pièce (patte contre un palier)
    // sans calotte qui déborderait dans l'alésage.
    endPole = f1.P.clone();
    const bed = useFlatY ? flatBedY : flatBaseY;
    if (bed !== null && endPole.y < bed) endPole.y = bed;
    const innerR = Math.max(0.05, endBaseR * 0.45);
    const ring = [];
    for (let j = 0; j < effRadial; j++) {
      const v = (j / effRadial) * Math.PI * 2;
      const p = new Vector3(
        f1.P.x + innerR * (Math.cos(v) * f1.S.x + Math.sin(v) * f1.U.x),
        f1.P.y + innerR * (Math.cos(v) * f1.S.y + Math.sin(v) * f1.U.y),
        f1.P.z + innerR * (Math.cos(v) * f1.S.z + Math.sin(v) * f1.U.z)
      );
      if (bed !== null && p.y < bed) p.y = bed;
      ring.push(p);
    }
    rings.push(ring);
  } else if (isSplit) {
    const wL1 = Math.max(0.10, widthLeftFn ? widthLeftFn(1) : endBaseR);
    const wR1 = Math.max(0.10, widthRightFn ? widthRightFn(1) : endBaseR);
    const hT1 = Math.max(0.10, topHeightFn ? topHeightFn(1) : endBaseR);
    const tipLen = Math.max(0.32, (wL1 + wR1) * 0.45);
    endPole = f1.P.clone().addScaledVector(f1.T, tipLen);

    for (let k = 1; k < capRings; k++) {
      const alpha = (k / capRings) * (Math.PI / 2);
      const dist = tipLen * Math.sin(alpha);
      const cosA = Math.cos(alpha);
      const wL = Math.max(0.03, wL1 * cosA);
      const wR = Math.max(0.03, wR1 * cosA);
      const curH = Math.max(0.02, hT1 * cosA);
      const center = f1.P.clone().addScaledVector(f1.T, dist);
      const ring = [];
      for (let j = 0; j < effRadial; j++) {
        const v = (j / effRadial) * Math.PI * 2;
        const pt = evalHalfCrossSection(v, wL, wR, curH, 0, 0, 0);
        ring.push(new Vector3(
          center.x + pt.s * f1.S.x + pt.u * f1.U.x,
          center.y + pt.s * f1.S.y + pt.u * f1.U.y,
          center.z + pt.s * f1.S.z + pt.u * f1.U.z
        ));
      }
      rings.push(ring);
    }
  } else if (usePlanarXY) {
    const wL1 = Math.max(0.10, widthLeftFn ? widthLeftFn(1) : endBaseR);
    const wR1 = Math.max(0.10, widthRightFn ? widthRightFn(1) : endBaseR);
    const hT1 = Math.max(0.10, topHeightFn ? topHeightFn(1) : endBaseR);
    const tipLen = Math.max(0.32, (wL1 + wR1) * 0.44);
    const frontCh = Math.min(chamfer, D * 0.55, tipLen * 0.45);
    const poleU = -D + frontCh;
    endPole = f1.P.clone().addScaledVector(f1.T, tipLen).addScaledVector(f1.U, poleU);

    for (let k = 1; k < capRings; k++) {
      const alpha = (k / capRings) * (Math.PI / 2);
      const dist = tipLen * Math.sin(alpha);
      const cosA = Math.cos(alpha);
      const wL = Math.max(0.03, wL1 * cosA);
      const wR = Math.max(0.03, wR1 * cosA);
      const lift = Math.max(0, dist - (tipLen - frontCh));
      const curD = Math.max(0.02, D - lift);
      const curH = Math.max(-curD + 0.03, poleU + (hT1 - poleU) * cosA);
      const center = f1.P.clone().addScaledVector(f1.T, dist);
      const ring = [];
      for (let j = 0; j < effRadial; j++) {
        const v = (j / effRadial) * Math.PI * 2;
        const pt = evalFlatCrossSection(v, wL, wR, Math.max(0.02, curH), curD, Math.min(chamfer, curD * 0.45), 0, 0);
        const finalU = Math.max(-D + lift, pt.u);
        ring.push(new Vector3(
          center.x + pt.s * f1.S.x + finalU * f1.U.x,
          center.y + pt.s * f1.S.y + finalU * f1.U.y,
          center.z + pt.s * f1.S.z + finalU * f1.U.z
        ));
      }
      rings.push(ring);
    }
  } else {
    endPole = f1.P.clone().addScaledVector(f1.T, endBaseR);
    if (flatBaseY !== null && endPole.y < flatBaseY) endPole.y = flatBaseY;
    for (let k = 1; k < capRings; k++) {
      const alpha = (k / capRings) * (Math.PI / 2);
      const ringCenter = f1.P.clone().addScaledVector(f1.T, endBaseR * Math.sin(alpha));
      const r = Math.max(0.01, endBaseR * Math.cos(alpha));
      const ring = [];
      for (let j = 0; j < effRadial; j++) {
        const v = (j / effRadial) * Math.PI * 2;
        const p = new Vector3(
          ringCenter.x + r * (Math.cos(v) * f1.S.x + Math.sin(v) * f1.U.x),
          ringCenter.y + r * (Math.cos(v) * f1.S.y + Math.sin(v) * f1.U.y),
          ringCenter.z + r * (Math.cos(v) * f1.S.z + Math.sin(v) * f1.U.z)
        );
        // Le capuchon est rabattu sur le même plan que le corps : sans ce rappel, la
        // calotte descend sous `flatBaseY` et devient le point le plus bas de la pièce,
        // ce qui soulève le fond plat et transforme toute la face en surplomb.
        if (flatBaseY !== null && p.y < flatBaseY) p.y = flatBaseY;
        ring.push(p);
      }
      rings.push(ring);
    }
  }

  const geometry = buildClosedRingMeshGeometry(startPole, rings, endPole, effRadial);
  const tubeMesh = new Mesh(geometry, getGeometryMaterial());
  tubeMesh.castShadow = true;
  tubeMesh.receiveShadow = true;
  tubeMesh.userData.role = 'body';
  if (isSplit) {
    tubeMesh.userData.partGroup = splitHalf === 'top' ? 'halfA' : 'halfB';
  }
  tubeMesh.userData.anchors = {
    start: { point: f0.P.clone(), axis: f0.T.clone().negate(), radius: startBaseR },
    end: { point: f1.P.clone(), axis: f1.T.clone(), radius: endBaseR }
  };
  return tubeMesh;
}
