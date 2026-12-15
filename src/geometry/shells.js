import { ShapeUtils, Vector2, Vector3 } from 'three';
import { buildClosedRingMeshGeometry, buildRingBodyWithCap } from './mesh-builders.js';

/**
 * Enveloppes de révolution : plaques de base, capuchons vissés, boss mâles et
 * manchons taraudés. Module pur (aucun DOM) — importable par les tests Node.
 */

/**
 * High-resolution angularly modulated closed revolution geometry: r = rFn(phi) at each y ring.
 * Supports tri-lobe finger grips, traction flutes, 45° print bevels and flat seating faces.
 */
export function createSculptedRevolutionGeometry(startY, ringSpecs, endY, radialSegments = 64) {
  const startPole = new Vector3(0, startY, 0);
  const endPole = new Vector3(0, endY, 0);
  const rings = ringSpecs.map(({ y, rFn }) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const phi = (j / radialSegments) * Math.PI * 2;
      const r = Math.max(0.01, typeof rFn === 'function' ? rFn(phi) : rFn);
      ring.push(new Vector3(r * Math.cos(phi), y, -r * Math.sin(phi)));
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

  const startPole = new Vector3(0, yMin, 0);
  const yTopBase = yMin + height;
  const endPole = new Vector3(0, yTopBase - centerDip, 0);
  const rings = [];

  const pushLayer = (yFn, inset, zScale = 1) => {
    const ring = [];
    for (let j = 0; j < radialSegments; j++) {
      const phi = (j / radialSegments) * Math.PI * 2;
      const pt = contourPoint(phi, inset);
      const y = typeof yFn === 'function' ? yFn(phi, pt.x, pt.z) : yFn;
      ring.push(new Vector3(pt.x, y, pt.z * zScale));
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

  const contour = boundaryRing.map((p) => new Vector2(p.x, p.z));
  const holes = [];
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const cx = sx * offsetX;
      const cz = sz * offsetZ;
      const pts = [];
      for (let i = 0; i < segments; i++) {
        const a = (i / segments) * Math.PI * 2;
        pts.push(new Vector2(cx + rOpen * Math.cos(a), cz + rOpen * Math.sin(a)));
      }
      if (!pts.every((p) => pointInPolygon(p, contour))) {
        throw new Error('Empreinte de patin hors de la semelle');
      }
      holes.push({ cx, cz, pts });
    }
  }

  const faces = ShapeUtils.triangulateShape(contour, holes.map((h) => h.pts));

  const extra = [];
  // 1. Ouvertures (partagées avec le fond triangulé)
  for (const hole of holes) {
    for (const p of hole.pts) extra.push(new Vector3(p.x, yMin, p.y));
  }
  // 2. Parois, fonds de logement et centre de chaque fond
  const wellBase = holes.length * segments;
  for (const { cx, cz } of holes) {
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      extra.push(new Vector3(cx + radius * Math.cos(a), yMin + chamfer, cz + radius * Math.sin(a)));
    }
    for (let i = 0; i < segments; i++) {
      const a = (i / segments) * Math.PI * 2;
      extra.push(new Vector3(cx + radius * Math.cos(a), yMin + depth, cz + radius * Math.sin(a)));
    }
    extra.push(new Vector3(cx, yMin + depth, cz));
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

export { createThreadedCapGeometry, createRigidThreadedBossGeometry, createThreadedSleeveGeometry } from './threaded-shells.js';
