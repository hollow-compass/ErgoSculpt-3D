const CRC32_TABLE = (() => {
  const table = new Uint32Array(256);
  for (let i = 0; i < 256; i++) {
    let c = i;
    for (let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
    table[i] = c >>> 0;
  }
  return table;
})();

function crc32(bytes) {
  let crc = 0xffffffff;
  for (const byte of bytes) crc = CRC32_TABLE[(crc ^ byte) & 0xff] ^ (crc >>> 8);
  return (crc ^ 0xffffffff) >>> 0;
}

/** Builds a ZIP STORE archive into one contiguous buffer, avoiding chunk-array duplication. */
export function buildZip(entries, mimeType = 'application/zip') {
  if (entries.length > 0xffff) throw new RangeError('ZIP supports at most 65,535 entries');
  const encoder = new TextEncoder();
  const prepared = entries.map(({ path, content }) => {
    const name = encoder.encode(path);
    const data = typeof content === 'string' ? encoder.encode(content) : content;
    if (name.length > 0xffff || data.length > 0xffffffff) throw new RangeError('ZIP64 is not supported');
    return { name, data, crc: crc32(data) };
  });
  const localSize = prepared.reduce((n, e) => n + 30 + e.name.length + e.data.length, 0);
  const centralSize = prepared.reduce((n, e) => n + 46 + e.name.length, 0);
  if (localSize + centralSize + 22 > 0xffffffff) throw new RangeError('ZIP64 is not supported');
  const output = new Uint8Array(localSize + centralSize + 22);
  const view = new DataView(output.buffer);
  let offset = 0;
  const central = [];
  for (const entry of prepared) {
    const start = offset;
    view.setUint32(offset, 0x04034b50, true); view.setUint16(offset + 4, 20, true);
    view.setUint16(offset + 6, 0x0800, true); view.setUint16(offset + 8, 0, true);
    view.setUint32(offset + 14, entry.crc, true); view.setUint32(offset + 18, entry.data.length, true);
    view.setUint32(offset + 22, entry.data.length, true); view.setUint16(offset + 26, entry.name.length, true);
    offset += 30; output.set(entry.name, offset); offset += entry.name.length;
    output.set(entry.data, offset); offset += entry.data.length;
    central.push({ ...entry, start });
  }
  const centralStart = offset;
  for (const entry of central) {
    view.setUint32(offset, 0x02014b50, true); view.setUint16(offset + 4, 20, true); view.setUint16(offset + 6, 20, true);
    view.setUint16(offset + 8, 0x0800, true); view.setUint32(offset + 16, entry.crc, true);
    view.setUint32(offset + 20, entry.data.length, true); view.setUint32(offset + 24, entry.data.length, true);
    view.setUint16(offset + 28, entry.name.length, true); view.setUint32(offset + 42, entry.start, true);
    offset += 46; output.set(entry.name, offset); offset += entry.name.length;
  }
  const centralLength = offset - centralStart;
  view.setUint32(offset, 0x06054b50, true); view.setUint16(offset + 8, entries.length, true); view.setUint16(offset + 10, entries.length, true);
  view.setUint32(offset + 12, centralLength, true); view.setUint32(offset + 16, centralStart, true);
  return new Blob([output], { type: mimeType });
}
