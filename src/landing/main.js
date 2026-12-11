import '../fonts.css';
import '../landing.css';

/*
 * Page de présentation : quatre langues, un dictionnaire par langue.
 * Les textes français restent dans le HTML (page lisible sans JavaScript) ;
 * les autres langues remplacent les nœuds portant `data-i18n`.
 */

const UI_URL = './app/';
const WINDOWS_URL = 'https://github.com/hollow-compass/ErgoSculpt-3D/releases/latest';
const DONATION_URL = 'https://ko-fi.com/hollowcompassdev'; // même convention que DONATION_URL dans l'application

const LANGS = {
  fr: {},
  en: {
    skip: 'Skip to content',
    'nav.versions': 'Apps',
    'nav.how': 'How it works',
    'nav.zones': 'Body areas',
    'nav.safety': 'Safety',
    'nav.lang': 'Language',
    'nav.launch': 'Open the app',
    'hero.badge': 'Wellness use — not medical',
    'hero.title': 'Comfort accessories, shaped for your body and printed at home.',
    'hero.lead':
      'Pick a body area, adjust fit and contact, then export a file ready for your slicer. Five areas, two usage modes, no account, no data sent anywhere.',
    'hero.cta': 'Use it in the browser',
    'hero.compare': 'Compare the two versions',
    'versions.title': 'Two ways to use it',
    'versions.lead':
      'The same tool, two distributions: nothing to install in the browser, or a portable app that works offline.',
    'versions.web.badge': 'No install',
    'versions.web.title': 'In the browser',
    'versions.web.desc': 'Open the app directly: no installation, no download.',
    'versions.web.p1': 'Always the latest version',
    'versions.web.p2': 'Nothing to install or update',
    'versions.web.p3': 'Settings kept in your browser',
    'versions.web.cta': 'Use it in the browser',
    'versions.download.badge': 'Offline',
    'versions.download.title': 'Windows app',
    'versions.download.desc': 'Portable executable: the same tool without a browser or an internet connection.',
    'versions.download.p1': 'Works offline, no account',
    'versions.download.p2': 'Settings stored next to the executable',
    'versions.download.p3': '.STL / .3MF files generated on your machine',
    'versions.download.cta': 'Download for Windows',
    'versions.download.soon': 'Download from the project\'s Releases page. Linux version planned next.',
    'hero.point.free': 'Free, no ads',
    'hero.point.offline': 'Works offline',
    'hero.point.export': '.STL and .3MF ready to print',
    'hero.preview.label': 'Model preview',
    'hero.preview.model': 'Occipital cradle',
    'hero.preview.desc': 'Stable base on the floor, twin cervical domes, soft screwed tips.',
    'hero.stat.zones': 'Areas',
    'hero.stat.modes': 'Modes',
    'hero.stat.langs': 'Languages',
    'how.title': 'Three steps, no CAD skills',
    'how.lead':
      'The app builds the geometry from your choices: no modelling software, no technical setup to learn.',
    'how.1.title': 'Choose the area',
    'how.1.desc': 'Neck, shoulders, lower back, arch of the foot or legs: the shape changes with the area.',
    'how.2.title': 'Adjust',
    'how.2.desc': 'Size, contact roundness, colour, assembly mode: the model updates live.',
    'how.3.title': 'Export',
    'how.3.desc': 'Download a .STL or .3MF with the recommended print settings, then open it in your slicer.',
    'zones.title': 'Five body areas, two ways to use them',
    'zones.lead':
      'Every area exists in self-massage and in “by someone else” mode: the shape, contact points and instructions change.',
    'zones.neck': 'Neck and cervicals',
    'zones.neck.desc': 'Floor cradle, soft contact mandatory.',
    'zones.shoulders': 'Trapezius and shoulders',
    'zones.shoulders.desc': 'Hook cane, no pressure on the shoulder blade.',
    'zones.lumbar': 'Lower back and lumbar',
    'zones.lumbar.desc': 'Sculpted roller, pressure either side of the spine.',
    'zones.foot': 'Arch of the foot',
    'zones.foot.desc': 'Double-tip stylus, gentle pressure.',
    'zones.legs': 'Legs (thighs and calves)',
    'zones.legs.desc': 'Pistol-grip roller, free drum.',
    'print.title': 'Made for a home printer',
    'print.lead':
      'Models fit a common build plate; some variants may need supports, and slicing settings are recalled in the export rather than applied automatically.',
    'print.pla.label': 'Rigid body',
    'print.tpu.label': 'Soft contact',
    'print.walls.label': 'Perimeters',
    'print.walls.value': '4 minimum',
    'print.infill.label': 'Infill',
    'print.infill.value': '30% gyroid',
    'safety.title': 'Wellness, not medicine',
    'safety.medical':
      'Non-medical comfort objects. Therapeutic manipulation belongs to qualified health professionals.',
    'safety.avoid':
      'Never press directly on the spine, bones, front of the neck, an inflamed area or a wound.',
    'safety.stop': 'Stop immediately on dizziness, nausea or pain — and get up slowly.',
    'safety.license': 'Models are licensed CC BY 4.0: sharing and modification allowed, including commercially, with attribution.',
    'footer.medical': 'non-medical wellness accessories',
    'footer.app': 'Open the app',
    'footer.donate': 'Support the project',
    title: 'ErgoSculpt 3D — 3D-printable muscle-relaxation accessories',
    meta: 'Five body areas, two usage modes, wellness accessories you can 3D print and export as .STL / .3MF. Free web app, no account.',
  },
  es: {
    skip: 'Ir al contenido',
    'nav.versions': 'Aplicaciones',
    'nav.how': 'Cómo funciona',
    'nav.zones': 'Zonas',
    'nav.safety': 'Seguridad',
    'nav.lang': 'Idioma',
    'nav.launch': 'Abrir la aplicación',
    'hero.badge': 'Uso de bienestar — no médico',
    'hero.title': 'Accesorios de descanso, adaptados a tu cuerpo e impresos en casa.',
    'hero.lead':
      'Elige una zona, ajusta la morfología y el contacto, y exporta un archivo listo para laminar. Cinco zonas, dos modos de uso, sin cuenta y sin enviar datos.',
    'hero.cta': 'Usar en el navegador',
    'hero.compare': 'Comparar las dos versiones',
    'versions.title': 'Dos formas de usarlo',
    'versions.lead':
      'La misma herramienta, dos distribuciones: nada que instalar en el navegador, o una aplicación portable que funciona sin conexión.',
    'versions.web.badge': 'Sin instalación',
    'versions.web.title': 'En el navegador',
    'versions.web.desc': 'Abre la aplicación directamente: sin instalación ni descarga.',
    'versions.web.p1': 'Siempre la última versión',
    'versions.web.p2': 'Nada que instalar ni actualizar',
    'versions.web.p3': 'Ajustes guardados en el navegador',
    'versions.web.cta': 'Usar en el navegador',
    'versions.download.badge': 'Sin conexión',
    'versions.download.title': 'Aplicación para Windows',
    'versions.download.desc': 'Ejecutable portable: la misma herramienta sin navegador ni conexión a Internet.',
    'versions.download.p1': 'Funciona sin conexión, sin cuenta',
    'versions.download.p2': 'Ajustes guardados junto al ejecutable',
    'versions.download.p3': 'Archivos .STL / .3MF generados en tu equipo',
    'versions.download.cta': 'Descargar para Windows',
    'versions.download.soon': 'Descarga disponible en la página de Releases del proyecto. Versión Linux prevista después.',
    'hero.point.free': 'Gratis y sin publicidad',
    'hero.point.offline': 'Funciona sin conexión',
    'hero.point.export': '.STL y .3MF listos para imprimir',
    'hero.preview.label': 'Vista de un modelo',
    'hero.preview.model': 'Cuna suboccipital',
    'hero.preview.desc': 'Base estable en el suelo, dobles cúpulas cervicales, puntas blandas atornilladas.',
    'hero.stat.zones': 'Zonas',
    'hero.stat.modes': 'Modos',
    'hero.stat.langs': 'Idiomas',
    'how.title': 'Tres pasos, sin conocimientos de CAD',
    'how.lead':
      'La aplicación construye la geometría a partir de tus elecciones: ni software de modelado ni ajustes técnicos que aprender.',
    'how.1.title': 'Elegir la zona',
    'how.1.desc': 'Nuca, hombros, lumbares, planta del pie o piernas: la forma cambia con la zona.',
    'how.2.title': 'Ajustar',
    'how.2.desc': 'Tamaño, redondeo de los puntos de contacto, color, montaje: el modelo se actualiza en directo.',
    'how.3.title': 'Exportar',
    'how.3.desc': 'Descarga un .STL o .3MF con los ajustes de impresión recomendados y ábrelo en tu laminador.',
    'zones.title': 'Cinco zonas, dos formas de usarlas',
    'zones.lead':
      'Cada zona existe en automasaje y en modo «por otra persona»: cambian la forma, los puntos de apoyo y las instrucciones.',
    'zones.neck': 'Nuca y cervicales',
    'zones.neck.desc': 'Cuna en el suelo, contacto blando obligatorio.',
    'zones.shoulders': 'Trapecios y hombros',
    'zones.shoulders.desc': 'Bastón con gancho, sin presión sobre la escápula.',
    'zones.lumbar': 'Zona lumbar',
    'zones.lumbar.desc': 'Rodillo esculpido, apoyo a ambos lados de la columna.',
    'zones.foot': 'Planta del pie',
    'zones.foot.desc': 'Estilete de doble punta, presiones suaves.',
    'zones.legs': 'Piernas (muslos y pantorrillas)',
    'zones.legs.desc': 'Rodillo con empuñadura de pistola, tambor libre.',
    'print.title': 'Pensado para una impresora doméstica',
    'print.lead':
      'Los modelos caben en una cama habitual; algunas variantes pueden necesitar soportes, y los ajustes de laminado se recuerdan en la exportación, pero no se aplican automáticamente.',
    'print.pla.label': 'Cuerpo rígido',
    'print.tpu.label': 'Contacto blando',
    'print.walls.label': 'Perímetros',
    'print.walls.value': '4 mínimo',
    'print.infill.label': 'Relleno',
    'print.infill.value': '30 % giroide',
    'safety.title': 'Bienestar, no medicina',
    'safety.medical':
      'Objetos de confort no médicos. La manipulación terapéutica corresponde a profesionales sanitarios.',
    'safety.avoid':
      'Nunca presiones directamente sobre la columna, los huesos, la parte delantera del cuello, una zona inflamada o una herida.',
    'safety.stop': 'Detente de inmediato ante mareo, náuseas o dolor, y levántate despacio.',
    'safety.license': 'Modelos con licencia CC BY 4.0: compartir y modificar permitido, incluso con uso comercial, con atribución.',
    'footer.medical': 'accesorios de bienestar no médicos',
    'footer.app': 'Abrir la aplicación',
    'footer.donate': 'Apoyar el proyecto',
    title: 'ErgoSculpt 3D — Accesorios de relajación muscular imprimibles en 3D',
    meta: 'Cinco zonas del cuerpo, dos modos de uso y accesorios de bienestar imprimibles en 3D, exportables en .STL / .3MF. Aplicación web gratuita, sin cuenta.',
  },
  de: {
    skip: 'Zum Inhalt',
    'nav.versions': 'Apps',
    'nav.how': 'So funktioniert es',
    'nav.zones': 'Körperzonen',
    'nav.safety': 'Sicherheit',
    'nav.lang': 'Sprache',
    'nav.launch': 'App öffnen',
    'hero.badge': 'Wellness-Nutzung — nicht medizinisch',
    'hero.title': 'Komfort-Accessoires, auf deinen Körper abgestimmt und zu Hause gedruckt.',
    'hero.lead':
      'Zone wählen, Form und Kontakt anpassen, dann eine slicerfertige Datei exportieren. Fünf Zonen, zwei Nutzungsmodi, kein Konto, keine Datenübertragung.',
    'hero.cta': 'Im Browser nutzen',
    'hero.compare': 'Beide Versionen vergleichen',
    'versions.title': 'Zwei Arten der Nutzung',
    'versions.lead':
      'Dasselbe Werkzeug, zwei Varianten: nichts im Browser zu installieren oder eine portable App, die offline läuft.',
    'versions.web.badge': 'Ohne Installation',
    'versions.web.title': 'Im Browser',
    'versions.web.desc': 'App direkt öffnen: keine Installation, kein Download.',
    'versions.web.p1': 'Immer die neueste Version',
    'versions.web.p2': 'Nichts zu installieren oder zu aktualisieren',
    'versions.web.p3': 'Einstellungen im Browser gespeichert',
    'versions.web.cta': 'Im Browser nutzen',
    'versions.download.badge': 'Offline',
    'versions.download.title': 'Windows-App',
    'versions.download.desc': 'Portable Anwendung: dasselbe Werkzeug ohne Browser und ohne Internetverbindung.',
    'versions.download.p1': 'Läuft offline, ohne Konto',
    'versions.download.p2': 'Einstellungen liegen neben der Anwendung',
    'versions.download.p3': '.STL- / .3MF-Dateien entstehen auf deinem Rechner',
    'versions.download.cta': 'Für Windows herunterladen',
    'versions.download.soon': 'Download auf der Releases-Seite des Projekts. Linux-Version folgt.',
    'hero.point.free': 'Kostenlos, keine Werbung',
    'hero.point.offline': 'Läuft offline',
    'hero.point.export': '.STL und .3MF druckfertig',
    'hero.preview.label': 'Modellvorschau',
    'hero.preview.model': 'Okzipitalgabel',
    'hero.preview.desc': 'Stabile Basis am Boden, doppelte Nackenkuppeln, weiche geschraubte Spitzen.',
    'hero.stat.zones': 'Zonen',
    'hero.stat.modes': 'Modi',
    'hero.stat.langs': 'Sprachen',
    'how.title': 'Drei Schritte, kein CAD-Wissen',
    'how.lead':
      'Die App baut die Geometrie aus deinen Angaben: keine Modellierungssoftware, keine technischen Einstellungen zu lernen.',
    'how.1.title': 'Zone wählen',
    'how.1.desc': 'Nacken, Schultern, Lendenwirbel, Fußgewölbe oder Beine: die Form folgt der Zone.',
    'how.2.title': 'Anpassen',
    'how.2.desc': 'Größe, Rundung der Kontaktpunkte, Farbe, Montage: das Modell aktualisiert sich live.',
    'how.3.title': 'Exportieren',
    'how.3.desc': 'Lade eine .STL- oder .3MF-Datei mit den empfohlenen Druckeinstellungen und öffne sie im Slicer.',
    'zones.title': 'Fünf Körperzonen, zwei Nutzungsarten',
    'zones.lead':
      'Jede Zone gibt es zur Selbstmassage und im Modus „durch eine andere Person“: Form, Kontaktpunkte und Anleitung ändern sich.',
    'zones.neck': 'Nacken und Halswirbel',
    'zones.neck.desc': 'Bodenwiege, weicher Kontakt zwingend.',
    'zones.shoulders': 'Trapez und Schultern',
    'zones.shoulders.desc': 'Hakenstab, kein Druck auf das Schulterblatt.',
    'zones.lumbar': 'Unterer Rücken',
    'zones.lumbar.desc': 'Modellierte Rolle, Druck beiderseits der Wirbelsäule.',
    'zones.foot': 'Fußgewölbe',
    'zones.foot.desc': 'Stift mit zwei Spitzen, sanfter Druck.',
    'zones.legs': 'Beine (Oberschenkel und Waden)',
    'zones.legs.desc': 'Rolle mit Pistolengriff, freie Trommel.',
    'print.title': 'Für einen Heimdrucker gemacht',
    'print.lead':
      'Die Modelle passen auf ein übliches Druckbett; manche Varianten brauchen Stützstrukturen, und die Slicer-Einstellungen werden im Export aufgeführt, aber nicht automatisch angewendet.',
    'print.pla.label': 'Steifer Körper',
    'print.tpu.label': 'Weicher Kontakt',
    'print.walls.label': 'Wände',
    'print.walls.value': 'mindestens 4',
    'print.infill.label': 'Füllung',
    'print.infill.value': '30 % Gyroid',
    'safety.title': 'Wellness, keine Medizin',
    'safety.medical':
      'Nicht medizinische Komfortobjekte. Therapeutische Anwendungen gehören zu qualifiziertem Fachpersonal.',
    'safety.avoid':
      'Nie direkt auf Wirbelsäule, Knochen, die Vorderseite des Halses, entzündete Stellen oder Wunden drücken.',
    'safety.stop': 'Bei Schwindel, Übelkeit oder Schmerz sofort aufhören — und langsam aufstehen.',
    'safety.license': 'Modelle unter CC BY 4.0: Teilen und Bearbeiten erlaubt, auch kommerziell, mit Namensnennung.',
    'footer.medical': 'nicht medizinische Wellness-Accessoires',
    'footer.app': 'App öffnen',
    'footer.donate': 'Projekt unterstützen',
    title: 'ErgoSculpt 3D — 3D-druckbare Accessoires zur Muskelentspannung',
    meta: 'Fünf Körperzonen, zwei Nutzungsmodi und 3D-druckbare Wellness-Accessoires als .STL / .3MF. Kostenlose Web-App, kein Konto.',
  },
};

// Langue partagée avec l'application : même clé que `LOCALE_STORAGE_KEY`
// (`src/i18n/index.js`), pour que le choix fait ici soit repris dans `/app/`.
const STORAGE_KEY = 'ergosculpt.locale';

function detectLanguage() {
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (stored && Object.hasOwn(LANGS, stored)) return stored;
  } catch {
    // Storage may be unavailable; continue with the browser language.
  }
  const fromBrowser = (navigator.language || 'fr').slice(0, 2).toLowerCase();
  return Object.hasOwn(LANGS, fromBrowser) ? fromBrowser : 'fr';
}

function applyLanguage(lang) {
  const dict = LANGS[lang] || {};
  document.documentElement.lang = lang;
  for (const node of document.querySelectorAll('[data-i18n]')) {
    const key = node.dataset.i18n;
    const value = dict[key];
    if (typeof value === 'string' && value) node.textContent = value;
  }
  if (dict.title) document.title = dict.title;
  const meta = document.querySelector('meta[name="description"]');
  if (meta && dict.meta) meta.setAttribute('content', dict.meta);
  const select = document.getElementById('lang');
  if (select) select.value = lang;
  const year = document.getElementById('year');
  if (year) year.textContent = String(new Date().getFullYear());
}

function wireLinks() {
  const windowsCta = document.getElementById('cta-windows');
  const windowsNote = document.getElementById('cta-windows-note');
  if (WINDOWS_URL && windowsCta) {
    windowsCta.href = WINDOWS_URL;
    windowsCta.hidden = false;
    if (windowsNote) windowsNote.hidden = true;
  }
  const donate = document.getElementById('donate-link');
  if (DONATION_URL && donate) {
    donate.hidden = false;
    donate.addEventListener('click', () => {
      window.open(DONATION_URL, '_blank', 'noopener,noreferrer');
    });
  }
  for (const link of document.querySelectorAll('a[href="./app/"]')) {
    link.setAttribute('href', UI_URL);
  }
}

const select = document.getElementById('lang');
if (select) {
  select.addEventListener('change', () => {
    const lang = Object.hasOwn(LANGS, select.value) ? select.value : 'fr';
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Apply the selected language even when the preference cannot be saved.
    }
    applyLanguage(lang);
  });
}

applyLanguage(detectLanguage());
wireLinks();
