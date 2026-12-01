/**
 * Moules de rangement : un bloc plein autour de l'outil, la forme soustraite,
 * puis une coupe horizontale à mi-hauteur.
 *
 * Deux moitiés distinctes, et c'est volontaire :
 * - la moitié basse porte la cavité du **dessous** de l'outil ;
 * - la moitié haute porte la cavité du **dessus**.
 * Imprimer deux fois la moitié basse ne referme pas le moule : sur 8 des
 * 10 variantes le dessus de l'outil traverse la copie retournée (jusqu'à
 * 124 mm). Chaque moitié a donc sa propre géométrie.
 *
 * Entrée : triangles en **millimètres**. Sortie : tableaux bruts, sans THREE,
 * sans DOM, sans état — le module reste testable sous `node --test`.
 */

/** Rainure de liaison et clé séparée : mêmes cotes pour tous les moules. */
export const MOLD_JOINT = Object.freeze({
  depth: 2.4,      // profondeur de la rainure (mm) — multiple du pas de maillage
  height: 4.0,     // hauteur de la rainure (mm)
  undercut: 0.6,   // rentrée de la queue d'aronde au droit du plan de joint (mm)
  offset: 3.0,     // distance entre le dos plat et le bas de la rainure (mm)
  keyLength: 60,   // longueur de la clé (mm)
  keyClearance: 0.3
});

/** Paramètres par défaut, en millimètres. */
export const MOLD_DEFAULTS = Object.freeze({
  cell: 0.8,        // pas du maillage de l'empreinte
  margin: 4,        // épaisseur de matière autour de l'outil
  clearance: 0.3,   // jeu minimum entre l'outil et la cavité
  smoothPasses: 2,  // passes binomiales sur le réseau de sommets
  floor: 2,         // épaisseur du fond de la moitié
  joint: MOLD_JOINT // rainure de liaison (null : bloc nu)
});

/** Paramètres par défaut du calcul de masse (paroi, densité, remplissage). */
export const MOLD_MASS_DEFAULTS = Object.freeze({
  wall: 0.8,     // épaisseur de paroi, en mm
  density: 1.24, // PLA+, en g/cm³
  infill: 0.1    // remplissage volumique
});

/** Triangles (mm) depuis les maillages d'une scène, matrice appliquée. */
export function trianglesFromMeshes(meshes, mmPerUnit = 1) {
  const out = [];
  for (const mesh of meshes) {
    const geo = mesh.geometry;
    const position = geo && geo.attributes && geo.attributes.position;
    if (!position) continue;
    mesh.updateMatrix?.();
    const e = mesh.matrix ? mesh.matrix.elements : [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
    const index = geo.index ? geo.index.array : null;
    const count = index ? index.length : position.count;
    const p = position.array;
    for (let i = 0; i < count; i++) {
      const v = (index ? index[i] : i) * 3;
      const x = p[v], y = p[v + 1], z = p[v + 2];
      out.push(
        (e[0] * x + e[4] * y + e[8] * z + e[12]) * mmPerUnit,
        (e[1] * x + e[5] * y + e[9] * z + e[13]) * mmPerUnit,
        (e[2] * x + e[6] * y + e[10] * z + e[14]) * mmPerUnit
      );
    }
  }
  return out;
}

/** Emprise et plan de coupe. */
function measure(triangles) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < triangles.length; i += 3) {
    for (let a = 0; a < 3; a++) {
      const v = triangles[i + a];
      if (v < min[a]) min[a] = v;
      if (v > max[a]) max[a] = v;
    }
  }
  return { min, max };
}

/**
 * Échantillonne l'outil sur une grille XZ : hauteur la plus basse et la plus
 * haute par cellule. Les cellules vides valent NaN.
 */
function sample(triangles, opts) {
  const { min, max } = measure(triangles);
  const margin = opts.margin;
  const cell = opts.cell;
  const x0 = min[0] - margin;
  const z0 = min[2] - margin;
  const nx = Math.ceil((max[0] - min[0] + 2 * margin) / cell) + 1;
  const nz = Math.ceil((max[2] - min[2] + 2 * margin) / cell) + 1;
  const low = new Float32Array(nx * nz).fill(NaN);
  const high = new Float32Array(nx * nz).fill(NaN);
  const zCut = (min[1] + max[1]) / 2;

  for (let t = 0; t < triangles.length; t += 9) {
    const ax = triangles[t], ay = triangles[t + 1], az = triangles[t + 2];
    const bx = triangles[t + 3], by = triangles[t + 4], bz = triangles[t + 5];
    const cx = triangles[t + 6], cy = triangles[t + 7], cz = triangles[t + 8];
    const d = (bx - ax) * (cz - az) - (cx - ax) * (bz - az);
    if (Math.abs(d) < 1e-12) continue;
    const i0 = Math.max(0, Math.floor((Math.min(ax, bx, cx) - x0) / cell));
    const i1 = Math.min(nx - 1, Math.ceil((Math.max(ax, bx, cx) - x0) / cell));
    const j0 = Math.max(0, Math.floor((Math.min(az, bz, cz) - z0) / cell));
    const j1 = Math.min(nz - 1, Math.ceil((Math.max(az, bz, cz) - z0) / cell));
    for (let i = i0; i <= i1; i++) {
      const px = x0 + i * cell;
      for (let j = j0; j <= j1; j++) {
        const pz = z0 + j * cell;
        const w1 = ((px - ax) * (cz - az) - (cx - ax) * (pz - az)) / d;
        const w2 = ((bx - ax) * (pz - az) - (px - ax) * (bz - az)) / d;
        const w0 = 1 - w1 - w2;
        if (w0 < -1e-9 || w1 < -1e-9 || w2 < -1e-9) continue;
        const y = w0 * ay + w1 * by + w2 * cy;
        const k = i * nz + j;
        if (Number.isNaN(low[k]) || y < low[k]) low[k] = y;
        if (Number.isNaN(high[k]) || y > high[k]) high[k] = y;
      }
    }
  }

  return {
    nx, nz, x0, z0, cell, zCut,
    zFloor: min[1] - opts.floor,
    low, high,
    span: { x: max[0] - min[0], y: max[1] - min[1], z: max[2] - min[2] }
  };
}

/**
 * Lissage séparable [1,2,1] borné par le dessous : un sommet ne peut que
 * descendre, donc la cavité ne peut que s'élargir. Le jeu demandé devient un
 * minimum garanti au lieu d'une valeur approchée.
 */
function smoothDown(grid, nx, nz, passes) {
  if (!passes) return grid;
  const orig = grid.slice();
  let src = grid;
  const tmp = new Float32Array(nx * nz);
  let dst = new Float32Array(nx * nz);
  for (let p = 0; p < passes; p++) {
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        const k = i * nz + j;
        const a = src[i * nz + Math.max(0, j - 1)];
        const c = src[i * nz + Math.min(nz - 1, j + 1)];
        tmp[k] = 0.25 * a + 0.5 * src[k] + 0.25 * c;
      }
    }
    for (let i = 0; i < nx; i++) {
      for (let j = 0; j < nz; j++) {
        const k = i * nz + j;
        const a = tmp[Math.max(0, i - 1) * nz + j];
        const c = tmp[Math.min(nx - 1, i + 1) * nz + j];
        dst[k] = Math.min(orig[k], 0.25 * a + 0.5 * tmp[k] + 0.25 * c);
      }
    }
    const t = src; src = dst; dst = t;
  }
  return src;
}

/**
 * Réseau de sommets conservatif : chaque nœud prend le minimum des cellules
 * voisines, pour qu'aucune face ne dépasse la surface réelle de l'outil.
 */
function nodeGrid(grid, nx, nz) {
  const nodes = new Float32Array(nx * nz);
  for (let i = 0; i < nx; i++) {
    for (let j = 0; j < nz; j++) {
      let v = grid[i * nz + j];
      if (i > 0 && j > 0) v = Math.min(v, grid[(i - 1) * nz + j - 1]);
      if (i > 0) v = Math.min(v, grid[(i - 1) * nz + j]);
      if (j > 0) v = Math.min(v, grid[i * nz + j - 1]);
      nodes[i * nz + j] = v;
    }
  }
  return nodes;
}

/**
 * Bloc fermé : dessus libre, dessous et joues plates.
 *
 * Avec `joint`, les deux joues longues portent une rainure en queue d'aronde
 * ouverte aux deux bouts ; une clé séparée y glisse et lie deux moules voisins.
 * La rive de la rainure est subdivisée aux stations de la grille **des deux
 * côtés** (joue longue et joue d'extrémité) : sans ça les chaînes de sommets
 * diffèrent et le maillage laisse des arêtes ouvertes.
 */
function buildSlab(field, nodes, zFloor, joint) {
  const { nx, nz, x0, z0, cell, zCut } = field;
  const positions = [];
  const indices = [];
  const cache = new Map();
  let area = 0;

  const xAt = (i) => x0 + i * cell;
  const zAt = (j) => z0 + j * cell;
  const vert = (key, x, y, z) => {
    const hit = cache.get(key);
    if (hit !== undefined) return hit;
    positions.push(x, y, z);
    const id = positions.length / 3 - 1;
    cache.set(key, id);
    return id;
  };
  const topV = (i, j) => vert(`t${i}|${j}`, xAt(i), nodes[i * nz + j], zAt(j));
  const botV = (i, j) => vert(`b${i}|${j}`, xAt(i), zFloor, zAt(j));
  const at = (k) => [positions[k * 3], positions[k * 3 + 1], positions[k * 3 + 2]];
  const addArea = (a, b, c) => {
    const A = at(a), B = at(b), C = at(c);
    const u = [B[0] - A[0], B[1] - A[1], B[2] - A[2]];
    const w = [C[0] - A[0], C[1] - A[1], C[2] - A[2]];
    area += 0.5 * Math.hypot(
      u[1] * w[2] - u[2] * w[1],
      u[2] * w[0] - u[0] * w[2],
      u[0] * w[1] - u[1] * w[0]
    );
  };
  const tri = (a, b, c) => { indices.push(a, b, c); addArea(a, b, c); };
  const quad = (a, b, c, d) => { tri(a, b, c); tri(a, c, d); };

  for (let i = 0; i < nx - 1; i++) {
    for (let j = 0; j < nz - 1; j++) {
      tri(topV(i, j), topV(i + 1, j + 1), topV(i + 1, j));
      tri(topV(i, j), topV(i, j + 1), topV(i + 1, j + 1));
      tri(botV(i, j), botV(i + 1, j), botV(i + 1, j + 1));
      tri(botV(i, j), botV(i + 1, j + 1), botV(i, j + 1));
    }
  }

  if (!joint) {
    for (let i = 0; i < nx - 1; i++) {
      tri(topV(i, 0), botV(i, 0), botV(i + 1, 0)); tri(topV(i, 0), botV(i + 1, 0), topV(i + 1, 0));
      const j = nz - 1;
      tri(topV(i, j), topV(i + 1, j), botV(i + 1, j)); tri(topV(i, j), botV(i + 1, j), botV(i, j));
    }
    for (let j = 0; j < nz - 1; j++) {
      tri(topV(0, j), topV(0, j + 1), botV(0, j + 1)); tri(topV(0, j), botV(0, j + 1), botV(0, j));
      const i = nx - 1;
      tri(topV(i, j), botV(i, j), botV(i, j + 1)); tri(topV(i, j), botV(i, j + 1), topV(i, j + 1));
    }
    return { positions, indices, area };
  }

  const y0 = zFloor + joint.offset;
  const y1 = Math.min(y0 + joint.height, zCut - 1.2);
  const ch = Math.min(joint.undercut, (y1 - y0) / 4);
  const dCells = Math.max(1, Math.min(Math.round(joint.depth / cell), Math.floor((nz - 1) / 2)));
  const depth = dCells * cell;
  // 1 au droit du bout, 0 au fond de la rainure
  const taper = (j) => {
    if (j <= dCells) return 1 - j / dCells;
    if (j >= nz - 1 - dCells) return 1 - (nz - 1 - j) / dCells;
    return 0;
  };
  const rimLow = (j) => y0 + ch * taper(j);
  const rimHigh = (j) => y1 - ch * taper(j);

  // joues longues : montant, rive haute, fond de rainure, rive basse, bas
  for (const side of [-1, 1]) {
    const j = side < 0 ? 0 : nz - 1;
    const zf = zAt(j);
    const inward = side < 0 ? 1 : -1;
    const W = (i, tag, y, off) => vert(`w${side}|${i}|${tag}`, xAt(i), y, zf + inward * off);

    for (let i = 0; i < nx - 1; i++) {
      // au-dessus de la rainure
      quad(topV(i, j), topV(i + 1, j), W(i + 1, 'mh', rimHigh(j), 0), W(i, 'mh', rimHigh(j), 0));
      // rive haute (du bord vers le fond), subdivisée comme la joue d'extrémité
      for (let jr = 0; jr < dCells; jr++) {
        const ja = side < 0 ? jr : nz - 1 - jr;
        const jb = side < 0 ? jr + 1 : nz - 1 - jr - 1;
        quad(
          W(i, 'rh' + jr, rimHigh(ja), Math.abs(zAt(ja) - zf)),
          W(i + 1, 'rh' + jr, rimHigh(ja), Math.abs(zAt(ja) - zf)),
          W(i + 1, 'rh' + jr + 1, rimHigh(jb), Math.abs(zAt(jb) - zf)),
          W(i, 'rh' + jr + 1, rimHigh(jb), Math.abs(zAt(jb) - zf))
        );
      }
      // fond de rainure
      quad(
        W(i, 'rh' + dCells, y1, depth),
        W(i + 1, 'rh' + dCells, y1, depth),
        W(i + 1, 'rl' + dCells, y0, depth),
        W(i, 'rl' + dCells, y0, depth)
      );
      // rive basse (du fond vers le bord)
      for (let jr = 0; jr < dCells; jr++) {
        const ja = side < 0 ? jr : nz - 1 - jr;
        const jb = side < 0 ? jr + 1 : nz - 1 - jr - 1;
        quad(
          W(i, 'rl' + jr + 1, rimLow(jb), Math.abs(zAt(jb) - zf)),
          W(i + 1, 'rl' + jr + 1, rimLow(jb), Math.abs(zAt(jb) - zf)),
          W(i + 1, 'rl' + jr, rimLow(ja), Math.abs(zAt(ja) - zf)),
          W(i, 'rl' + jr, rimLow(ja), Math.abs(zAt(ja) - zf))
        );
      }
      // sous la rainure
      quad(botV(i, j), W(i, 'ml', rimLow(j), 0), W(i + 1, 'ml', rimLow(j), 0), botV(i + 1, j));
    }
  }

  // joues d'extrémité : mêmes rives, mêmes stations, donc mêmes arêtes.
  // Toutes les cellules sont fendues à y0 et y1 : une arête verticale reste
  // ainsi toujours composée des trois mêmes segments, et aucune jonction en T
  // n'apparaît entre une cellule de rainure et sa voisine.
  for (const i of [0, nx - 1]) {
    const E = (j, tag, y) => vert(`e${i}|${j}|${tag}`, xAt(i), y, zAt(j));
    for (let j = 0; j < nz - 1; j++) {
      const notch = j < dCells || j >= nz - 1 - dCells;
      quad(botV(i, j), botV(i, j + 1), E(j + 1, 'l', notch ? rimLow(j + 1) : y0), E(j, 'l', notch ? rimLow(j) : y0));
      if (!notch) {
        quad(E(j, 'l', y0), E(j + 1, 'l', y0), E(j + 1, 'h', y1), E(j, 'h', y1));
      }
      quad(topV(i, j), topV(i, j + 1), E(j + 1, 'h', notch ? rimHigh(j + 1) : y1), E(j, 'h', notch ? rimHigh(j) : y1));
    }
  }

  return { positions, indices, area };
}

/**
 * Fusionne les sommets confondus avant l'orientation : les joues d'extrémité
 * sont construites avec des sommets propres, sans quoi `fixWinding` les traite
 * comme un composant séparé et peut les retourner indépendamment du reste.
 */
function weld(positions, indices, tolerance) {
  const map = new Map();
  const remap = new Int32Array(positions.length / 3);
  const pos = [];
  for (let v = 0; v < positions.length / 3; v++) {
    const key = Math.round(positions[v * 3] / tolerance) + ','
      + Math.round(positions[v * 3 + 1] / tolerance) + ','
      + Math.round(positions[v * 3 + 2] / tolerance);
    let id = map.get(key);
    if (id === undefined) {
      id = pos.length / 3;
      pos.push(positions[v * 3], positions[v * 3 + 1], positions[v * 3 + 2]);
      map.set(key, id);
    }
    remap[v] = id;
  }
  const idx = new Array(indices.length);
  for (let i = 0; i < indices.length; i++) idx[i] = remap[indices[i]];
  return { positions: pos, indices: idx };
}

/**
 * Orientation cohérente : propagation sur les arêtes partagées, puis contrôle
 * du volume signé. Sans ça, les joues sortent retournées et le maillage
 * n'est plus « fermé » au sens du validateur du projet.
 */
function fixWinding(positions, indices) {
  const nTri = indices.length / 3;
  const edges = new Map();
  const keyOf = (a, b) => (a < b ? a + '|' + b : b + '|' + a);

  for (let t = 0; t < nTri; t++) {
    for (let k = 0; k < 3; k++) {
      const a = indices[t * 3 + k], b = indices[t * 3 + (k + 1) % 3];
      const key = keyOf(a, b);
      if (!edges.has(key)) edges.set(key, []);
      edges.get(key).push({ t, dir: a < b ? 1 : -1 });
    }
  }

  const flip = new Int8Array(nTri);
  for (let start = 0; start < nTri; start++) {
    if (flip[start] !== 0) continue;
    flip[start] = 1;
    const stack = [start];
    while (stack.length) {
      const cur = stack.pop();
      for (let k = 0; k < 3; k++) {
        const a = indices[cur * 3 + k], b = indices[cur * 3 + (k + 1) % 3];
        const list = edges.get(keyOf(a, b));
        if (!list || list.length !== 2) continue;
        const other = list[0].t === cur ? list[1] : list[0];
        if (other.t === cur || flip[other.t] !== 0) continue;
        const dirCur = (a < b ? 1 : -1) * flip[cur];
        flip[other.t] = dirCur === other.dir ? -1 : 1;
        stack.push(other.t);
      }
    }
  }
  for (let t = 0; t < nTri; t++) {
    if (flip[t] === -1) {
      const i = t * 3;
      const swap = indices[i + 1]; indices[i + 1] = indices[i + 2]; indices[i + 2] = swap;
    }
  }

  let volume = 0;
  for (let t = 0; t < nTri; t++) {
    const A = indices[t * 3] * 3, B = indices[t * 3 + 1] * 3, C = indices[t * 3 + 2] * 3;
    const ax = positions[A], ay = positions[A + 1], az = positions[A + 2];
    const bx = positions[B], by = positions[B + 1], bz = positions[B + 2];
    const cx = positions[C], cy = positions[C + 1], cz = positions[C + 2];
    volume += (ax * (by * cz - bz * cy) - ay * (bx * cz - bz * cx) + az * (bx * cy - by * cx)) / 6;
  }
  if (volume < 0) {
    for (let t = 0; t < nTri; t++) {
      const i = t * 3;
      const swap = indices[i + 1]; indices[i + 1] = indices[i + 2]; indices[i + 2] = swap;
    }
    volume = -volume;
  }
  return volume;
}

function toMesh(positions, indices, area, volume, label) {
  return {
    label,
    positions: Float32Array.from(positions),
    indices: Uint32Array.from(indices),
    area,
    volume,
    bbox: boundsOf(positions)
  };
}

function boundsOf(positions) {
  const min = [Infinity, Infinity, Infinity];
  const max = [-Infinity, -Infinity, -Infinity];
  for (let i = 0; i < positions.length; i += 3) {
    for (let a = 0; a < 3; a++) {
      const v = positions[i + a];
      if (v < min[a]) min[a] = v;
      if (v > max[a]) max[a] = v;
    }
  }
  return { min, max };
}

/**
 * Construit les deux moitiés du moule.
 * @param {ArrayLike<number>} triangles triangles en mm (9 valeurs par triangle)
 * @param {object} [options] voir MOLD_DEFAULTS
 * @returns {{ lower: object, upper: object, stats: object }}
 */
export function createMoldHalves(triangles, options = {}) {
  const opts = { ...MOLD_DEFAULTS, ...options };
  if (!triangles || triangles.length < 9) throw new Error('createMoldHalves : aucun triangle');

  const field = sample(triangles, opts);
  const { nx, nz, zCut, zFloor } = field;
  const half = (grid, label) => {
    const nodes = smoothDown(nodeGrid(grid, nx, nz), nx, nz, opts.smoothPasses);
    const slab = buildSlab(field, nodes, zFloor, opts.joint);
    const merged = weld(slab.positions, slab.indices, 1e-6);
    const volume = fixWinding(merged.positions, merged.indices);
    return { mesh: toMesh(merged.positions, merged.indices, slab.area, volume, label), nodes };
  };

  /** Dépassement de l'outil dans la matière, en mm (0 = cavité franche). */
  const intrusion = (nodes, cap) => {
    let worst = 0;
    for (let i = 0; i < nx - 1; i++) {
      for (let j = 0; j < nz - 1; j++) {
        const limit = cap[i * nz + j];
        if (!Number.isFinite(limit)) continue;
        for (const [di, dj] of [[0, 0], [1, 0], [0, 1], [1, 1]]) {
          const v = nodes[(i + di) * nz + (j + dj)];
          if (v > limit) worst = Math.max(worst, v - limit);
        }
      }
    }
    return worst;
  };

  // moitié basse : cavité du dessous de l'outil
  const lowerGrid = new Float32Array(nx * nz);
  const lowerCap = new Float32Array(nx * nz).fill(NaN);
  for (let k = 0; k < nx * nz; k++) {
    lowerGrid[k] = Number.isNaN(field.low[k]) ? zCut : Math.min(zCut, field.low[k] - opts.clearance);
    if (!Number.isNaN(field.low[k])) lowerCap[k] = field.low[k] - opts.clearance;
  }
  const low = half(lowerGrid, 'lower');

  // moitié haute : même construction dans le plan retourné, puis miroir
  const upperGrid = new Float32Array(nx * nz);
  const upperCap = new Float32Array(nx * nz).fill(NaN);
  for (let k = 0; k < nx * nz; k++) {
    const mirrored = Number.isNaN(field.high[k]) ? NaN : 2 * zCut - field.high[k] - opts.clearance;
    upperGrid[k] = Number.isNaN(mirrored) ? zCut : Math.min(zCut, mirrored);
    if (!Number.isNaN(mirrored)) upperCap[k] = mirrored;
  }
  const up = half(upperGrid, 'upper');
  const upper = up.mesh;
  const flat = upper.positions;
  for (let i = 1; i < flat.length; i += 3) flat[i] = 2 * zCut - flat[i];
  for (let t = 0; t < upper.indices.length; t += 3) {
    const swap = upper.indices[t + 1];
    upper.indices[t + 1] = upper.indices[t + 2];
    upper.indices[t + 2] = swap;
  }
  upper.bbox = boundsOf(flat);
  const lower = low.mesh;

  return {
    lower,
    upper,
    stats: {
      cell: opts.cell,
      margin: opts.margin,
      clearance: opts.clearance,
      smoothPasses: opts.smoothPasses,
      zCut,
      zFloor,
      span: field.span,
      cells: nx * nz,
      triangles: (lower.indices.length + upper.indices.length) / 3,
      intrusion: Math.max(intrusion(low.nodes, lowerCap), intrusion(up.nodes, upperCap))
    }
  };
}

/**
 * Masse d'une moitié : peau × paroi + volume intérieur × remplissage.
 * @param {object} mesh moitié issue de createMoldHalves
 * @param {object} [opts] { wall, density, infill } en mm et g/cm³
 */
export function estimateMoldMass(mesh, opts = {}) {
  const wall = opts.wall ?? MOLD_MASS_DEFAULTS.wall;
  const density = opts.density ?? MOLD_MASS_DEFAULTS.density;
  const infill = opts.infill ?? MOLD_MASS_DEFAULTS.infill;
  return mesh.area * wall / 1000 * density + mesh.volume / 1000 * infill * density;
}


/**
 * Triangulation d'un polygone simple (ear clipping), pour la section concave de
 * la clé de liaison.
 */
function triangulatePolygon(points) {
  const n = points.length;
  const out = [];
  if (n < 3) return out;
  const cross = (a, b, c) => (b.x - a.x) * (c.y - a.y) - (c.x - a.x) * (b.y - a.y);
  let sum = 0;
  for (let i = 0; i < n; i++) {
    const a = points[i], b = points[(i + 1) % n];
    sum += a.x * b.y - b.x * a.y;
  }
  const poly = points.map((_, i) => i);
  if (sum < 0) poly.reverse();
  let guard = 0;
  while (poly.length > 3 && guard++ < 4 * n) {
    let clipped = false;
    for (let i = 0; i < poly.length; i++) {
      const i0 = poly[(i + poly.length - 1) % poly.length];
      const i1 = poly[i];
      const i2 = poly[(i + 1) % poly.length];
      const a = points[i0], b = points[i1], c = points[i2];
      if (cross(a, b, c) <= 1e-12) continue;
      let blocked = false;
      for (const k of poly) {
        if (k === i0 || k === i1 || k === i2) continue;
        const p = points[k];
        if (cross(a, b, p) >= 0 && cross(b, c, p) >= 0 && cross(c, a, p) >= 0) { blocked = true; break; }
      }
      if (blocked) continue;
      out.push(i0, i1, i2);
      poly.splice(i, 1);
      clipped = true;
      break;
    }
    if (!clipped) break;
  }
  if (poly.length === 3) out.push(poly[0], poly[1], poly[2]);
  return out;
}

/**
 * Clé de liaison : une pièce **séparée**, en queue d'aronde double, qui glisse
 * dans les rainures de deux moules voisins et les tient. Les moules de bord
 * n'en reçoivent aucune — leurs joues restent nues.
 *
 * @param {object} [options] { joint, length }
 * @returns {object} maillage { positions, indices, area, volume, bbox, label }
 */
export function createMoldKey(options = {}) {
  const joint = { ...MOLD_JOINT, ...(options.joint || {}) };
  const length = options.length ?? joint.keyLength;
  const half = joint.keyClearance / 2;
  const reach = joint.depth - joint.keyClearance;
  const y0 = half;
  const y1 = joint.height - half;
  const waistLo = joint.undercut + half;
  const waistHi = joint.height - joint.undercut - half;

  // section en os de chien : étroite au plan de joint, large au fond des rainures
  const section = [
    { x: -reach, y: y0 },
    { x: -reach, y: y1 },
    { x: 0, y: waistHi },
    { x: reach, y: y1 },
    { x: reach, y: y0 },
    { x: 0, y: waistLo }
  ];
  const patches = triangulatePolygon(section);

  const positions = [];
  const indices = [];
  const capA = section.map((p) => {
    positions.push(0, p.y, p.x);
    return positions.length / 3 - 1;
  });
  const capB = section.map((p) => {
    positions.push(length, p.y, p.x);
    return positions.length / 3 - 1;
  });
  for (let t = 0; t < patches.length; t += 3) {
    indices.push(capA[patches[t]], capA[patches[t + 1]], capA[patches[t + 2]]);
    indices.push(capB[patches[t]], capB[patches[t + 2]], capB[patches[t + 1]]);
  }
  for (let i = 0; i < section.length; i++) {
    const j = (i + 1) % section.length;
    indices.push(capA[i], capA[j], capB[j]);
    indices.push(capA[i], capB[j], capB[i]);
  }

  let area = 0;
  for (let t = 0; t < indices.length; t += 3) {
    const A = indices[t] * 3, B = indices[t + 1] * 3, C = indices[t + 2] * 3;
    const ux = positions[B] - positions[A];
    const uy = positions[B + 1] - positions[A + 1];
    const uz = positions[B + 2] - positions[A + 2];
    const wx = positions[C] - positions[A];
    const wy = positions[C + 1] - positions[A + 1];
    const wz = positions[C + 2] - positions[A + 2];
    area += 0.5 * Math.hypot(uy * wz - uz * wy, uz * wx - ux * wz, ux * wy - uy * wx);
  }
  const volume = fixWinding(positions, indices);
  return toMesh(positions, indices, area, volume, 'key');
}
