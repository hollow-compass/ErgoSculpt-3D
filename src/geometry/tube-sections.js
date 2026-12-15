/**
 * Profils et sections du tube sculpté : colliers, logements de goupilles,
 * sections demi/plate et écartement des sommets sur la face de joint.
 */

export function evalCollarBoost(t, collars) {
let boost = 0;
for (let i = 0; i < collars.length; i++) {
  const c = collars[i];
  const dt = (t - c.t) / (c.width || 0.035);
  if (Math.abs(dt) < 2.8) {
    boost += (c.height || 0.08) * Math.exp(-dt * dt);
  }
}
return boost;
}

export function evalSocket(fr, wL, wR, sockets) {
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
}

export function evalHalfCrossSection(v, wL, wR, hTop, ribH, socket, splitSign) {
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
const { s0, rc, R, d } = socket;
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
}

export function evalFlatCrossSection(v, wL, wR, hTop, D, chSize, ribH) {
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
}


// Le filetage module le rayon : deux sommets voisins d'un même anneau peuvent se
// confondre sur la face de joint, ce qui produit un triangle d'aire nulle refusé à
// l'export. On les écarte de 1e-4 unité (≈ 0,002 mm) **dans le plan de la face** :
// le maillage reste fermé et le plan de collage reste exact.
const tooCloseOnJointFace = (a, b, separation) => Math.hypot(a.s - b.s, a.u - b.u) < separation;
export function separateJointFacePoints(planar, separation = 1e-4) {
  const n = planar.length;
  for (let j = 1; j < n; j++) {
    const prev = planar[j - 1];
    const cur = planar[j];
    if (!tooCloseOnJointFace(prev, cur, separation)) continue;
    cur.s = prev.s + (cur.s >= prev.s ? separation : -separation);
  }
  const first = planar[0];
  const last = planar[n - 1];
  let guard = 0;
  while (tooCloseOnJointFace(last, first, separation) && guard < 4) {
    const prev = planar[n - 2];
    last.s = prev.s + (last.s >= prev.s ? separation : -separation);
    guard++;
  }
}
