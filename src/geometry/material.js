/**
 * Matériau partagé des corps rigides, injecté par `src/app.js` après la création
 * de la scène Three.js. Les générateurs de géométrie restent ainsi sans état
 * global propre et restent importables hors navigateur (tests Node) : sans
 * matériau injecté, `THREE.Mesh` utilise simplement son matériau par défaut.
 */
let sharedMaterial = null;

export function setGeometryMaterial(material) {
  sharedMaterial = material || null;
}

export function getGeometryMaterial() {
  return sharedMaterial;
}
