/**
 * Slug ASCII pour les noms de fichiers exportés.
 *
 * Les noms suivent la langue active (« Fourche Occipitale » → `Occipital_Fork`), mais
 * doivent rester sûrs pour tous les systèmes : ASCII, pas d'espace, pas d'accent,
 * longueur bornée, pas de séparateur en début ou en fin.
 */
const SPECIAL = [
  [/ß/g, 'ss'],
  [/[Øø]/g, 'O'],
  [/[Ææ]/g, 'AE'],
  [/[Œœ]/g, 'OE'],
  [/[Łł]/g, 'L'],
  [/[Đđ]/g, 'D'],
  [/[Þþ]/g, 'TH'],
];

export function slug(text, maxLength = 48) {
  let out = String(text == null ? '' : text);
  for (const [pattern, replacement] of SPECIAL) out = out.replace(pattern, replacement);
  out = out
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // accents / diacritiques
    .replace(/[^A-Za-z0-9]+/g, '_')  // tout le reste -> séparateur
    .replace(/_{2,}/g, '_')
    .replace(/^_+|_+$/g, '');

  if (!out) return 'piece';
  if (out.length > maxLength) {
    out = out.slice(0, maxLength).replace(/_+$/g, '');
  }
  return out || 'piece';
}

/** Étiquette lisible conservée dans l'interface (non utilisée pour les fichiers). */
export function fileSuffix(frText, index) {
  const base = slug(frText);
  return index ? `${base}_${index}` : base;
}
