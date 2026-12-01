/**
 * Licence des modèles générés — Creative Commons
 * Attribution 4.0 International (CC BY 4.0).
 *
 * Source unique : la modale de l'interface, l'archive .ZIP, le .3MF et l'en-tête
 * .STL lisent tous ce module. Le code de l'application n'est pas couvert : voir
 * `LICENSE` à la racine du dépôt.
 *
 * Attention : ce texte est un résumé lisible, pas la licence elle-même. Les liens
 * vers le résumé et le texte juridique de Creative Commons sont joints partout.
 * La licence n'est pas exclusive : l'auteur garde le droit de commercialiser les
 * modèles et les impressions, comme n'importe quel utilisateur de la licence.
 */

export const MODEL_LICENSE = Object.freeze({
  id: 'CC-BY-4.0',
  label: 'CC BY 4.0',
  name: 'Creative Commons Attribution 4.0 International',
  url: 'https://creativecommons.org/licenses/by/4.0/',
  author: 'ErgoSculpt 3D',
  authorUrl: '',
});

const LANG = { fr: 'fr', en: 'en', es: 'es', de: 'de' };

export function licenseDeedUrl(locale = 'fr') {
  return `${MODEL_LICENSE.url}deed.${LANG[locale] || 'en'}`;
}

export function licenseLegalUrl(locale = 'fr') {
  return `${MODEL_LICENSE.url}legalcode.${LANG[locale] || 'en'}`;
}

const CREATED_BY = {
  fr: 'Créé par',
  en: 'Created by',
  es: 'Creado por',
  de: 'Erstellt von',
};

/** Ligne d'attribution normalisée (page, .ZIP, .3MF, en-tête .STL). */
export function attributionLine(locale = 'fr', title = '') {
  const lang = LANG[locale] ? locale : 'en';
  const model = String(title || '').trim();
  const head = model ? `${CREATED_BY[lang]}: ${model}` : CREATED_BY[lang];
  return `${head} — ${MODEL_LICENSE.author} — ${MODEL_LICENSE.label} — ${MODEL_LICENSE.url}`;
}

const BODY = {
  fr: (title, deed, legal) => [
    `Modèle : ${title}`,
    `Créateur : ${MODEL_LICENSE.author}`,
    `Licence : ${MODEL_LICENSE.name} (${MODEL_LICENSE.label})`,
    `Résumé de la licence : ${deed}`,
    `Texte juridique complet : ${legal}`,
    '',
    'Vous êtes libre de :',
    '- Partager — copier et redistribuer le modèle, y compris le donner ;',
    '- Adapter — le modifier, le transformer et créer à partir de lui ;',
    'pour toute utilisation, y compris commerciale.',
    '',
    'Selon la condition suivante :',
    '- Attribution — créditez « ErgoSculpt 3D », indiquez le titre du modèle et la licence CC BY 4.0 avec son lien, et signalez les modifications. Pour un objet imprimé, cette mention peut figurer dans la page de partage, la fiche produit ou le fichier distribué.',
    '- Pas de restrictions supplémentaires — vous ne pouvez pas appliquer de conditions juridiques ou de mesures techniques qui empêchent les autres de faire ce que la licence autorise.',
    '',
    'La licence n’est pas exclusive : l’auteur (ErgoSculpt 3D) peut continuer à commercialiser les modèles et les impressions, et les utilisateurs peuvent en faire autant.',
    'Sans garantie : le modèle est fourni « en l’état », sans garantie de résultat ni d’aptitude à un usage particulier. Ce n’est pas un dispositif médical. L’impression et l’usage des objets se font sous votre responsabilité.',
    'La licence ne confère aucun droit sur le nom, le logo ou les marques d’ErgoSculpt 3D.',
  ].join('\n'),
  en: (title, deed, legal) => [
    `Model: ${title}`,
    `Creator: ${MODEL_LICENSE.author}`,
    `License: Creative Commons Attribution 4.0 International (${MODEL_LICENSE.label})`,
    `License summary: ${deed}`,
    `Full legal code: ${legal}`,
    '',
    'You are free to:',
    '- Share — copy and redistribute the model, including giving it away;',
    '- Adapt — remix, transform and build upon it;',
    'for any purpose, including commercially.',
    '',
    'Under the following term:',
    '- Attribution — credit "ErgoSculpt 3D", give the model title and the CC BY 4.0 license with its link, and indicate changes. For a printed object, this notice may appear in the sharing page, product listing or distributed file.',
    '- No additional restrictions — you may not apply legal terms or technological measures that legally restrict others from doing anything the license permits.',
    '',
    'The license is non-exclusive: the author (ErgoSculpt 3D) may keep selling the models and prints, and users may do the same.',
    'No warranty: the model is provided "as is", without warranty of results or fitness for a particular purpose. It is not a medical device. Printing and use of objects are your responsibility.',
    'The license grants no rights to the ErgoSculpt 3D name, logo or trademarks.',
  ].join('\n'),
  es: (title, deed, legal) => [
    `Modelo: ${title}`,
    `Creador: ${MODEL_LICENSE.author}`,
    `Licencia: Creative Commons Atribución 4.0 Internacional (${MODEL_LICENSE.label})`,
    `Resumen de la licencia: ${deed}`,
    `Texto legal completo: ${legal}`,
    '',
    'Usted es libre de:',
    '- Compartir — copiar y redistribuir el modelo, incluso regalarlo;',
    '- Adaptar — modificarlo, transformarlo y crear a partir de él;',
    'para cualquier fin, incluido el comercial.',
    '',
    'Con la siguiente condición:',
    '- Atribución — acredite a «ErgoSculpt 3D», indique el título del modelo y la licencia CC BY 4.0 con su enlace, y señale los cambios. En un objeto impreso, esta mención puede figurar en la página de compartición, la ficha del producto o el archivo distribuido.',
    '- Sin restricciones adicionales — no puede aplicar condiciones jurídicas ni medidas tecnológicas que impidan a otros hacer lo que la licencia permite.',
    '',
    'La licencia no es exclusiva: el autor (ErgoSculpt 3D) puede seguir comercializando los modelos y las impresiones, y los usuarios también.',
    'Sin garantías: el modelo se ofrece «tal cual», sin garantía de resultado ni de idoneidad para un fin concreto. No es un producto sanitario. La impresión y el uso de los objetos son responsabilidad suya.',
    'La licencia no concede ningún derecho sobre el nombre, el logotipo ni las marcas de ErgoSculpt 3D.',
  ].join('\n'),
  de: (title, deed, legal) => [
    `Modell: ${title}`,
    `Urheber: ${MODEL_LICENSE.author}`,
    `Lizenz: Creative Commons Namensnennung 4.0 International (${MODEL_LICENSE.label})`,
    `Lizenzübersicht: ${deed}`,
    `Vollständiger Lizenztext: ${legal}`,
    '',
    'Sie dürfen:',
    '- Teilen — das Modell kopieren und weitergeben, auch verschenken;',
    '- Bearbeiten — es verändern, umgestalten und darauf aufbauen;',
    'für jeden Zweck, auch kommerziell.',
    '',
    'Unter folgender Bedingung:',
    '- Namensnennung — nennen Sie „ErgoSculpt 3D“, den Modelltitel und die Lizenz CC BY 4.0 mit Link und weisen Sie auf Änderungen hin. Bei einem gedruckten Objekt kann dieser Hinweis auf der Weitergabeseite, im Produkteintrag oder in der verteilten Datei stehen.',
    '- Keine zusätzlichen Beschränkungen — Sie dürfen keine rechtlichen Bedingungen oder technischen Maßnahmen anwenden, die andere rechtlich daran hindern, das zu tun, was die Lizenz erlaubt.',
    '',
    'Die Lizenz ist nicht exklusiv: Der Urheber (ErgoSculpt 3D) darf die Modelle und Ausdrucke weiterhin vermarkten, und Nutzer dürfen das ebenfalls.',
    'Ohne Gewähr: Das Modell wird „wie besehen“ bereitgestellt, ohne Zusicherung von Ergebnissen oder Eignung für einen bestimmten Zweck. Es ist kein Medizinprodukt. Druck und Nutzung der Objekte liegen in Ihrer Verantwortung.',
    'Die Lizenz gewährt keine Rechte am Namen, Logo oder an den Marken von ErgoSculpt 3D.',
  ].join('\n'),
};

/** Corps localisé de la licence (sans la ligne d'attribution). */
export function licenseBody(locale = 'fr', { title = 'ErgoSculpt 3D' } = {}) {
  const lang = BODY[locale] ? locale : 'en';
  return BODY[lang](String(title || 'ErgoSculpt 3D').trim(), licenseDeedUrl(lang), licenseLegalUrl(lang));
}

/** Texte complet : attribution puis conditions. */
export function modelLicenseText(locale = 'fr', { title = 'ErgoSculpt 3D' } = {}) {
  return `${attributionLine(locale, title)}\n\n${licenseBody(locale, { title })}`;
}

export function licenseFileName(locale = 'fr') {
  return {
    fr: 'LICENCE.txt',
    en: 'LICENSE.txt',
    es: 'LICENCIA.txt',
    de: 'LIZENZ.txt',
  }[locale] || 'LICENSE.txt';
}

/** Métadonnées 3MF normalisées (core spec : Designer, Copyright, License Terms). */
export function licenseMetadata() {
  return [
    { name: 'Designer', value: MODEL_LICENSE.author },
    { name: 'Copyright', value: `© ${MODEL_LICENSE.author} — ${MODEL_LICENSE.label}` },
    { name: 'License Terms', value: MODEL_LICENSE.url },
  ];
}

/**
 * En-tête STL binaire (80 octets, ASCII) : informatif seulement — beaucoup de
 * logiciels l'ignorent. Le préfixe étant le nom de l'auteur, il ne peut pas
 * commencer par « solid » (piège du lecteur STL ASCII).
 */
export function stlHeader(solidName) {
  const ascii = String(solidName || '')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^\x20-\x7E]/g, '-');
  return `${MODEL_LICENSE.author} - ${ascii} - ${MODEL_LICENSE.label}`.replace(/-+/g, '-').slice(0, 80);
}
