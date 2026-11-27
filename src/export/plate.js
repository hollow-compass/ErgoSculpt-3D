/**
 * Plateau d'impression FDM : placement 2D compact des pièces exportables et
 * diagnostic « est-ce que le modèle rentre sur mon plateau ? ».
 *
 * Les unités sont celles produites par `collectExportUnits()` (src/app.js) :
 *   { width, depth, height, bounds: { minX, maxX, minY, maxY, minZ, maxZ } }
 * exprimées en millimètres, déjà orientées pour l'impression (Z = 0 au plateau).
 *
 * Module pur (aucune dépendance Three.js / DOM) : utilisé à la fois par l'export
 * réel (.STL groupé et .3MF) et par l'indicateur affiché dans l'interface, pour
 * que le diagnostic et le placement exporté ne puissent pas diverger.
 */

/** Marge de sécurité laissée sur chaque bord du plateau (mm). */
export const DEFAULT_PLATE_MARGIN_MM = 5;

/** Espacement par défaut entre deux pièces posées côte à côte (mm). */
export const DEFAULT_UNIT_GAP_MM = 10;

/** Largeur de rangée utilisée quand aucun plateau n'est renseigné (comportement historique). */
export const DEFAULT_ROW_WIDTH_MM = 225;

/**
 * @param {{ width: number, depth: number, height: number }|null|undefined} plate
 * @returns {boolean} true si les trois cotes sont des nombres finis strictement positifs.
 */
export function isValidPlate(plate) {
  if (!plate || typeof plate !== 'object') return false;
  return ['width', 'depth', 'height'].every((key) => Number.isFinite(plate[key]) && plate[key] > 0);
}

/**
 * Zone réellement utilisable d'un plateau (marge retirée sur les bords X/Y).
 * @param {{ width: number, depth: number, height: number }} plate
 * @param {number} marginMm
 */
export function getUsablePlateArea(plate, marginMm = DEFAULT_PLATE_MARGIN_MM) {
  if (!isValidPlate(plate)) return null;
  return {
    width: plate.width - marginMm * 2,
    depth: plate.depth - marginMm * 2,
    height: plate.height,
  };
}

/**
 * Packs locally-centered export units into a compact 2D multi-row build-plate layout
 * with guaranteed gapMm clearance and zero 2D AABB overlap.
 *
 * @param {Array<{ width: number, depth: number, bounds: object }>} units
 * @param {{ gapMm?: number, maxRowWidthMm?: number }} [options]
 */
export function packUnitsOnPlate(units, { gapMm = DEFAULT_UNIT_GAP_MM, maxRowWidthMm = DEFAULT_ROW_WIDTH_MM } = {}) {
  if (!units || !units.length) return [];
  const rows = [];
  let currentRow = [];
  let currentRowW = 0;
  let currentRowD = 0;

  units.forEach((u) => {
    const addedW = currentRow.length > 0 ? (gapMm + u.width) : u.width;
    if (currentRow.length > 0 && (currentRowW + addedW) > maxRowWidthMm) {
      rows.push({ items: currentRow, width: currentRowW, depth: currentRowD });
      currentRow = [u];
      currentRowW = u.width;
      currentRowD = u.depth;
    } else {
      currentRow.push(u);
      currentRowW += addedW;
      currentRowD = Math.max(currentRowD, u.depth);
    }
  });
  if (currentRow.length) {
    rows.push({ items: currentRow, width: currentRowW, depth: currentRowD });
  }

  const totalDepth = rows.reduce((acc, r, idx) => acc + r.depth + (idx > 0 ? gapMm : 0), 0);
  let cursorY = -totalDepth * 0.5;
  const placements = [];

  rows.forEach((row) => {
    let cursorX = -row.width * 0.5;
    const rowCenterY = cursorY + row.depth * 0.5;
    row.items.forEach((u) => {
      const tx = cursorX + u.width * 0.5;
      const ty = rowCenterY;
      placements.push({
        unit: u,
        tx,
        ty,
        placedBounds: {
          minX: u.bounds.minX + tx,
          maxX: u.bounds.maxX + tx,
          minY: u.bounds.minY + ty,
          maxY: u.bounds.maxY + ty,
          minZ: u.bounds.minZ,
          maxZ: u.bounds.maxZ,
        },
      });
      cursorX += u.width + gapMm;
    });
    cursorY += row.depth + gapMm;
  });

  return placements;
}

/**
 * Diagnostic d'occupation du plateau pour l'ensemble exporté.
 *
 * - `packed`   : toutes les pièces posées côte à côte (exports .3MF et .STL groupé).
 * - `largest`  : la plus grande pièce seule, rotation 90° autorisée (export .STL séparés).
 *
 * @param {Array<{ width: number, depth: number, height: number, bounds: object }>} units
 * @param {{ width: number, depth: number, height: number }} plate
 * @param {{ marginMm?: number, gapMm?: number }} [options]
 */
export function evaluatePlateFit(units, plate, { marginMm = DEFAULT_PLATE_MARGIN_MM, gapMm = DEFAULT_UNIT_GAP_MM } = {}) {
  const usable = getUsablePlateArea(plate, marginMm);
  if (!usable || usable.width <= 0 || usable.depth <= 0) return null;
  if (!Array.isArray(units) || units.length === 0) return null;

  const placements = packUnitsOnPlate(units, { gapMm, maxRowWidthMm: usable.width });

  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  let minZ = Infinity;
  let maxZ = -Infinity;
  placements.forEach(({ placedBounds: b }) => {
    if (b.minX < minX) minX = b.minX;
    if (b.maxX > maxX) maxX = b.maxX;
    if (b.minY < minY) minY = b.minY;
    if (b.maxY > maxY) maxY = b.maxY;
    if (b.minZ < minZ) minZ = b.minZ;
    if (b.maxZ > maxZ) maxZ = b.maxZ;
  });

  const packed = {
    width: maxX - minX,
    depth: maxY - minY,
    height: maxZ - minZ,
    fits: false,
    overflow: { width: 0, depth: 0, height: 0 },
  };
  packed.overflow.width = Math.max(0, packed.width - usable.width);
  packed.overflow.depth = Math.max(0, packed.depth - usable.depth);
  packed.overflow.height = Math.max(0, packed.height - usable.height);
  packed.fits = packed.overflow.width === 0 && packed.overflow.depth === 0 && packed.overflow.height === 0;

  const largest = { width: 0, depth: 0, height: 0, oversizedCount: 0, fits: true };
  let worstUnit = null;
  units.forEach((u) => {
    const flatFit = (u.width <= usable.width && u.depth <= usable.depth)
      || (u.width <= usable.depth && u.depth <= usable.width);
    if (!flatFit || u.height > usable.height) largest.oversizedCount += 1;
    const uFootprint = Math.max(u.width, u.depth);
    const worstFootprint = worstUnit ? Math.max(worstUnit.width, worstUnit.depth) : -1;
    if (!worstUnit || uFootprint > worstFootprint || (uFootprint === worstFootprint && u.height > worstUnit.height)) {
      worstUnit = u;
    }
  });
  if (worstUnit) {
    largest.width = worstUnit.width;
    largest.depth = worstUnit.depth;
    largest.height = worstUnit.height;
  }
  largest.fits = largest.oversizedCount === 0;

  return {
    plate: { width: plate.width, depth: plate.depth, height: plate.height },
    usable,
    packed,
    largest,
    fits: packed.fits && largest.fits,
  };
}
