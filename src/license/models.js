/**
 * Licence des modèles générés — Creative Commons
 * Attribution - Pas d'Utilisation Commerciale - Partage dans les mêmes conditions
 * 4.0 International (CC BY-NC-SA 4.0).
 *
 * Source unique : la modale de l'interface, l'archive .ZIP, le .3MF et l'en-tête
 * .STL lisent tous ce module. Le code de l'application n'est pas couvert : voir
 * `LICENSE` à la racine du dépôt.
 *
 * Attention : ce texte est un résumé lisible, pas la licence elle-même. Les liens
 * vers le résumé et le texte juridique de Creative Commons sont joints partout.
 * L'auteur reste titulaire des droits commerciaux (vente et licences séparées).
 */

export const MODEL_LICENSE = Object.freeze({
  id: 'CC-BY-NC-SA-4.0',
  label: 'CC BY-NC-SA 4.0',
  name: 'Creative Commons Attribution - Pas d’Utilisation Commerciale - Partage dans les mêmes conditions 4.0 International',
  url: 'https://creativecommons.org/licenses/by-nc-sa/4.0/',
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
    'uniquement à des fins non commerciales.',
    '',
    'Selon les conditions suivantes :',
    '- Attribution — créditez « ErgoSculpt 3D », indiquez le titre du modèle et la licence CC BY-NC-SA 4.0 avec son lien, et signalez les modifications. Pour un objet imprimé, cette mention peut figurer dans la page de partage, la fiche produit ou le fichier distribué.',
    '- Pas d’utilisation commerciale — vous ne pouvez pas vendre le modèle, les fichiers exportés ni les objets imprimés, ni les utiliser principalement pour un avantage commercial. Toute utilisation commerciale nécessite une autorisation écrite d’ErgoSculpt 3D.',
    '- Partage dans les mêmes conditions — si vous modifiez le modèle, vous devez diffuser votre version sous la même licence CC BY-NC-SA 4.0.',
    '- Pas de restrictions supplémentaires — vous ne pouvez pas appliquer de conditions juridiques ou de mesures techniques qui empêchent les autres de faire ce que la licence autorise.',
    '',
    'L’auteur (ErgoSculpt 3D) conserve le droit de commercialiser les modèles et peut accorder des autorisations commerciales séparées.',
    'Sans garantie : le modèle est fourni « en l’état », sans garantie de résultat ni d’aptitude à un usage particulier. Ce n’est pas un dispositif médical. L’impression et l’usage des objets se font sous votre responsabilité.',
    'La licence ne confère aucun droit sur le nom, le logo ou les marques d’ErgoSculpt 3D.',
  ].join('\n'),
  en: (title, deed, legal) => [
    `Model: ${title}`,
    `Creator: ${MODEL_LICENSE.author}`,
    `License: Creative Commons Attribution-NonCommercial-ShareAlike 4.0 International (${MODEL_LICENSE.label})`,
    `License summary: ${deed}`,
    `Full legal code: ${legal}`,
    '',
    'You are free to:',
    '- Share — copy and redistribute the model, including giving it away;',
    '- Adapt — remix, transform and build upon it;',
    'for non-commercial purposes only.',
    '',
    'Under the following terms:',
    '- Attribution — credit "ErgoSculpt 3D", give the model title and the CC BY-NC-SA 4.0 license with its link, and indicate changes. For a printed object, this notice may appear in the sharing page, product listing or distributed file.',
    '- NonCommercial — you may not sell the model, exported files or printed objects, or use them primarily for commercial advantage. Any commercial use requires written permission from ErgoSculpt 3D.',
    '- ShareAlike — if you modify the model, you must distribute your version under the same CC BY-NC-SA 4.0 license.',
    '- No additional restrictions — you may not apply legal terms or technological measures that legally restrict others from doing anything the license permits.',
    '',
    'The author (ErgoSculpt 3D) retains the right to commercialize the models and may grant separate commercial permissions.',
    'No warranty: the model is provided "as is", without warranty of results or fitness for a particular purpose. It is not a medical device. Printing and use of objects are your responsibility.',
    'The license grants no rights to the ErgoSculpt 3D name, logo or trademarks.',
  ].join('\n'),
  es: (title, deed, legal) => [
    `Modelo: ${title}`,
    `Creador: ${MODEL_LICENSE.author}`,
    `Licencia: Creative Commons Atribución-NoComercial-CompartirIgual 4.0 Internacional (${MODEL_LICENSE.label})`,
    `Resumen de la licencia: ${deed}`,
    `Texto legal completo: ${legal}`,
    '',
    'Usted es libre de:',
    '- Compartir — copiar y redistribuir el modelo, incluso regalarlo;',
    '- Adaptar — modificarlo, transformarlo y crear a partir de él;',
    'solo con fines no comerciales.',
    '',
    'Con las siguientes condiciones:',
    '- Atribución — acredite a «ErgoSculpt 3D», indique el título del modelo y la licencia CC BY-NC-SA 4.0 con su enlace, y señale los cambios. En un objeto impreso, esta mención puede figurar en la página de compartición, la ficha del producto o el archivo distribuido.',
    '- NoComercial — no puede vender el modelo, los archivos exportados ni los objetos impresos, ni usarlos principalmente para obtener una ventaja comercial. Cualquier uso comercial requiere autorización escrita de ErgoSculpt 3D.',
    '- CompartirIgual — si modifica el modelo, debe distribuir su versión con la misma licencia CC BY-NC-SA 4.0.',
    '- Sin restricciones adicionales — no puede aplicar condiciones jurídicas ni medidas tecnológicas que impidan a otros hacer lo que la licencia permite.',
    '',
    'El autor (ErgoSculpt 3D) conserva el derecho de comercializar los modelos y puede conceder autorizaciones comerciales separadas.',
    'Sin garantías: el modelo se ofrece «tal cual», sin garantía de resultado ni de idoneidad para un fin concreto. No es un producto sanitario. La impresión y el uso de los objetos son responsabilidad suya.',
    'La licencia no concede ningún derecho sobre el nombre, el logotipo ni las marcas de ErgoSculpt 3D.',
  ].join('\n'),
  de: (title, deed, legal) => [
    `Modell: ${title}`,
    `Urheber: ${MODEL_LICENSE.author}`,
    `Lizenz: Creative Commons Namensnennung - Nicht-kommerziell - Weitergabe unter gleichen Bedingungen 4.0 International (${MODEL_LICENSE.label})`,
    `Lizenzübersicht: ${deed}`,
    `Vollständiger Lizenztext: ${legal}`,
    '',
    'Sie dürfen:',
    '- Teilen — das Modell kopieren und weitergeben, auch verschenken;',
    '- Bearbeiten — es verändern, umgestalten und darauf aufbauen;',
    'nur für nicht-kommerzielle Zwecke.',
    '',
    'Unter folgenden Bedingungen:',
    '- Namensnennung — nennen Sie „ErgoSculpt 3D“, den Modelltitel und die Lizenz CC BY-NC-SA 4.0 mit Link und weisen Sie auf Änderungen hin. Bei einem gedruckten Objekt kann dieser Hinweis auf der Weitergabeseite, im Produkteintrag oder in der verteilten Datei stehen.',
    '- Nicht-kommerziell — Sie dürfen das Modell, exportierte Dateien und gedruckte Objekte nicht verkaufen und nicht überwiegend zum kommerziellen Vorteil nutzen. Jede kommerzielle Nutzung bedarf der schriftlichen Erlaubnis von ErgoSculpt 3D.',
    '- Weitergabe unter gleichen Bedingungen — wenn Sie das Modell verändern, müssen Sie Ihre Version unter derselben Lizenz CC BY-NC-SA 4.0 verbreiten.',
    '- Keine zusätzlichen Beschränkungen — Sie dürfen keine rechtlichen Bedingungen oder technischen Maßnahmen anwenden, die andere rechtlich daran hindern, das zu tun, was die Lizenz erlaubt.',
    '',
    'Der Urheber (ErgoSculpt 3D) behält das Recht, die Modelle zu vermarkten, und kann separate kommerzielle Genehmigungen erteilen.',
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
