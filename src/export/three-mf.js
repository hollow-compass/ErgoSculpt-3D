export function escapeXml(value) {
  return String(value).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&apos;');
}

/** Deduplicates triangle vertices before emitting 3MF XML. */
export function build3mfObjectXml(objectId, objectName, triangles, tolerance = 1e-5) {
  const vertices = [];
  const faces = [];
  const vertexIds = new Map();
  const getId = (p) => {
    const key = [p.x, p.y, p.z].map((n) => Math.round(n / tolerance)).join(',');
    let id = vertexIds.get(key);
    if (id === undefined) {
      id = vertices.length;
      vertexIds.set(key, id);
      vertices.push(p);
    }
    return id;
  };
  for (const triangle of triangles) faces.push(triangle.map(getId));
  const vertexXml = vertices.map((p) => `          <vertex x="${p.x.toFixed(4)}" y="${p.y.toFixed(4)}" z="${p.z.toFixed(4)}" />`).join('\n');
  const faceXml = faces.map(([a, b, c]) => `          <triangle v1="${a}" v2="${b}" v3="${c}" />`).join('\n');
  return `    <object id="${objectId}" name="${escapeXml(objectName)}" type="model">\n      <mesh>\n        <vertices>\n${vertexXml}\n        </vertices>\n        <triangles>\n${faceXml}\n        </triangles>\n      </mesh>\n    </object>`;
}
