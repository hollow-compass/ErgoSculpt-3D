import * as THREE from 'three';
import { getGeometryMaterial } from './material.js';
import { createSculptedRevolutionGeometry } from './shells.js';
import { DOWEL_END_CLEARANCE_MM } from './dowel-specs.js';

/**
 * Goupilles d'alignement Ø 6 mm, logements percés dans le plan de joint, clé
 * anti-rotation en D, et contrôle « goupille bloquée » par lancer de rayon.
 */

/**
 * Profil en D : cercle eccourté d'un plat (clé anti-rotation) centré sur `keyAzimuth`.
 * Dans le secteur du plat, le rayon vaut flatOffset / cos(phi - keyAzimuth) : le bord
 * reste un plan vertical (paroi verticale = 0 support). Ailleurs, le rayon est celui
 * du cercle. Le profil est donc C¹ par construction et lisible en coupe.
 */
export function flatKeyProfileFn(baseRadius, flatOffset, keyAzimuth = 0) {
    if (!(flatOffset > 0) || flatOffset >= baseRadius) return null;
    const alpha = Math.acos(Math.max(-1, Math.min(1, flatOffset / baseRadius)));
    return (phi) => {
        const d = Math.atan2(Math.sin(phi - keyAzimuth), Math.cos(phi - keyAzimuth));
        if (Math.abs(d) > alpha) return baseRadius;
        return flatOffset / Math.cos(d);
    };
}

/**
 * Generates a chamfered fluted cylindrical alignment dowel pin (goupille de centrage)
 * with 4 longitudinal glue-relief grooves. Local +Y is upright on the build plate (0% overhang).
 * `key` (optionnel) ajoute une clé anti-rotation en D : plat vertical sur la goupille,
 * en retrait d'un jeu radial du boss plat du logement.
 */
export function createAlignmentDowelMesh(socketRadius, halfDepth, scaleFactor = 1, clearanceMm = 0.22, key = null) {
  const mmUnit = 18 * scaleFactor;
  const clr = clearanceMm / mmUnit;
  const r = Math.max(0.14, socketRadius - clr);
  // La goupille sans clé fait 2 fois la profondeur du logement MOINS le jeu axial
  // (9 mm pour un logement de 5 mm) : ses 2 faces de collage se plaquent sans que
  // la goupille ne bute au fond des logements. Les goupilles transversales à clé
  // restent à la longueur exacte 2 × profondeur (leur logement se referme sur le
  // boss plat, le centrage est déjà parfait).
  const endClearance = (key && key.flatFrac > 0 ? 0 : DOWEL_END_CLEARANCE_MM / (2 * mmUnit));
  const h = Math.max(0.08, halfDepth - endClearance);
  const ch = Math.min(0.10, r * 0.28);
  const rings = [];

  // Clé anti-rotation : le plat de la goupille est UN JEU RADIAL plus près de l'axe
  // que le boss plat du logement, donc la goupille s'emboîte avec le même jeu que
  // la partie ronde (et la clé reste orientable qu'une seule façon).
  const flatFrac = key && key.flatFrac > 0 ? Math.min(0.45, key.flatFrac) : 0;
  const keyAzimuth = key && typeof key.keyAzimuth === 'number' ? key.keyAzimuth : 0;
  const dowelFlat = socketRadius * (1 - flatFrac) - clr;
  const flatRatio = r > 0 ? 1 - dowelFlat / r : 0;
  const profileFor = (base, fluteEnv = 0) => {
    const keyFn = flatFrac
      ? flatKeyProfileFn(base, base * (1 - flatRatio), keyAzimuth)
      : null;
    return (phi) => {
      const rk = keyFn ? keyFn(phi) : base;
      if (!fluteEnv) return rk;
      // 4 subtle longitudinal glue-escape flutes so excess glue doesn't hydraulically lock the pin
      // (creux au 45°, 135°, 225° et 315° : ils n'empiètent jamais sur le plat de la clé).
      const rf = base - fluteEnv * (1 - Math.cos(4 * phi)) * 0.016;
      return Math.min(rk, rf);
    };
  };

  rings.push({ y: -h, rFn: profileFor((r - ch) * 0.5) });
  rings.push({ y: -h, rFn: profileFor(r - ch) });
  rings.push({ y: -h + ch, rFn: profileFor(r) });
  const steps = 12;
  for (let i = 1; i < steps; i++) {
    const u = i / steps;
    const y = (-h + ch) + u * ((h - ch) * 2);
    const env = Math.sin(u * Math.PI);
    rings.push({ y, rFn: profileFor(r, env) });
  }
  rings.push({ y: h - ch, rFn: profileFor(r) });
  rings.push({ y: h, rFn: profileFor(r - ch) });
  rings.push({ y: h, rFn: profileFor((r - ch) * 0.5) });

  const geo = createSculptedRevolutionGeometry(-h, rings, h, 48);
  const mesh = new THREE.Mesh(geo, getGeometryMaterial());
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  mesh.userData.role = 'body';
  mesh.userData.partGroup = 'pin';
  mesh.userData.pinKind = 'dowel';
  mesh.userData.printQuaternion = new THREE.Quaternion(); // Already upright on local y = -h!
  return mesh;
}

/**
 * Ajoute à `rings` les anneaux d'un logement aveugle (coupe transversale) : amorce
 * conique 45° à l'entrée, paroi cylindrique, fond conique à 45° (auto-supportant).
 * `key` (optionnel) ajoute la clé anti-rotation : la cavité reçoit un BOSS PLAT
 * (paroi verticale) qui reçoit le plat de la goupille.
 */
export function appendSocketRings(rings, yCut, rCut, socketR, socketDepth, dirSign, key = null) {
  // dirSign = +1 when socket goes toward +Y (into upper half), -1 when toward -Y (into lower half)
  const ch = 0.055;
  const flatFrac = key && key.flatFrac > 0 ? Math.min(0.45, key.flatFrac) : 0;
  const keyAzimuth = key && typeof key.keyAzimuth === 'number' ? key.keyAzimuth : 0;
  // Profil en D appliqué à chaque anneau avec le MÊME rapport plat/rayon : le boss
  // plat reste parallèle à l'axe (paroi verticale) et le cône de fond ne dépasse
  // jamais 45° d'inclinaison (donc aucun porte-à-faux).
  const keyed = (r) => {
    if (!flatFrac) return () => r;
    return flatKeyProfileFn(r, r * (1 - flatFrac), keyAzimuth) || (() => r);
  };
  // Cône de fond raccourci quand le boss plat existe : le plan du boss doit rester
  // à moins de 45° de l'horizontale, sinon le fond du logement est en porte-à-faux.
  const coneH = flatFrac
    ? Math.min(socketR * 1.02, socketR * (1 - flatFrac) * 0.8)
    : socketR * 1.02;
  rings.push({ y: yCut, rFn: () => Math.max(socketR + ch + 0.04, rCut * 0.72) });
  rings.push({ y: yCut, rFn: keyed(socketR + ch) });
  rings.push({ y: yCut + dirSign * ch, rFn: keyed(socketR) });
  rings.push({ y: yCut + dirSign * (socketDepth * 0.5), rFn: keyed(socketR) });
  rings.push({ y: yCut + dirSign * socketDepth, rFn: keyed(socketR) });
  const coneSteps = 4;
  for (let k = 1; k < coneSteps; k++) {
    const u = k / coneSteps;
    rings.push({
      y: yCut + dirSign * (socketDepth + coneH * u),
      rFn: keyed(Math.max(0.025, socketR * (1 - u)))
    });
  }
  return yCut + dirSign * (socketDepth + coneH);
}

/**
 * Un rayon part de `origin` dans la direction `dir` : renvoie true si le point est
 * DANS la matière du maillage (parité des croisements avec la surface).
 */
export function rayHitsSolid(triangles, origin, dir) {
  let crossings = 0;
  for (let i = 0; i < triangles.length; i++) {
    const tri = triangles[i];
    const a = tri[0];
    const b = tri[1];
    const c = tri[2];
    const e1x = b.x - a.x, e1y = b.y - a.y, e1z = b.z - a.z;
    const e2x = c.x - a.x, e2y = c.y - a.y, e2z = c.z - a.z;
    const px = dir.y * e2z - dir.z * e2y;
    const py = dir.z * e2x - dir.x * e2z;
    const pz = dir.x * e2y - dir.y * e2x;
    const det = e1x * px + e1y * py + e1z * pz;
    if (det > -1e-12 && det < 1e-12) continue;
    const invDet = 1 / det;
    const tx = origin.x - a.x, ty = origin.y - a.y, tz = origin.z - a.z;
    const u = (tx * px + ty * py + tz * pz) * invDet;
    if (u < 0 || u > 1) continue;
    const qx = ty * e1z - tz * e1y;
    const qy = tz * e1x - tx * e1z;
    const qz = tx * e1y - ty * e1x;
    const v = (dir.x * qx + dir.y * qy + dir.z * qz) * invDet;
    if (v < 0 || u + v > 1) continue;
    const t = (e2x * qx + e2y * qy + e2z * qz) * invDet;
    if (t > 1e-9) crossings++;
  }
  return (crossings % 2) === 1;
}

/**
 * Détecte les goupilles dont l'axe traverse la matière d'une autre pièce.
 * `pieces` : { group, triangles, origin, axis, halfLen, radius } en repère d'assemblage.
 */
export function findBlockedDowelsInPieces(pieces) {
  const blocked = [];
  for (const pin of pieces) {
    if (pin.group !== 'pin' || !(pin.halfLen > 0)) continue;
    // Les points d'échantillonnage sont légèrement décalés de l'axe : un rayon qui
    // passerait exactement par un sommet du fond de logement donnerait un compte de
    // croisements faux (et donc un faux positif).
    const offset = pin.radius * 0.35;
    const samples = [-0.75, -0.4, 0.4, 0.75].map((u, i) => {
      const side = i % 2 === 0 ? 1 : -1;
      return pin.origin.clone()
        .addScaledVector(pin.axis, u * pin.halfLen)
        .addScaledVector(pin.side, side * offset);
    });
    for (const body of pieces) {
      if (body === pin) continue;
      for (const point of samples) {
        if (rayHitsSolid(body.triangles, point, pin.axis)) {
          blocked.push({ pin, body });
          break;
        }
      }
    }
  }
  return blocked;
}
