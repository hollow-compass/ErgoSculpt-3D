const fs = require('fs');
const path = require('path');

const rootDir = path.join(__dirname, '..');
const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf8'));
const version = pkg.version || '1.0.0';
const rawName = pkg?.build?.portable?.artifactName || 'ErgoSculpt-3D-v${version}-Portable.exe';
const keepExe = rawName.replace('${version}', version);
const releaseDir = path.join(rootDir, 'release');

fs.mkdirSync(releaseDir, { recursive: true });

// 1. Clean temporary electron-builder artifacts & outdated executables (preserve settings/)
const keepEntries = new Set([
  keepExe,
  'ErgoSculpt-3D.ico',
  'README.md',
  'CHANGELOG.md',
  'LICENSE',
  'LICENSE-MODELS.md',
  'NOTICE.md',
  'THIRD_PARTY.md',
  'OFL.txt',
  'documentation',
  'settings',
]);

for (const entry of fs.readdirSync(releaseDir)) {
  if (keepEntries.has(entry)) continue;
  fs.rmSync(path.join(releaseDir, entry), { recursive: true, force: true });
}

// 2. Copy Windows .ico right next to the portable .exe
const iconSrc = path.join(rootDir, 'build', 'icon.ico');
const iconDst = path.join(releaseDir, 'ErgoSculpt-3D.ico');
if (fs.existsSync(iconSrc)) {
  fs.copyFileSync(iconSrc, iconDst);
}

// 3. Copy root documents into release/
for (const fileName of ['README.md', 'app-preview.png', 'CHANGELOG.md', 'RELEASE_NOTES.md', 'LICENSE', 'LICENSE-MODELS.md', 'NOTICE.md', 'THIRD_PARTY.md']) {
  const src = path.join(rootDir, fileName);
  const dst = path.join(releaseDir, fileName);
  if (fs.existsSync(src)) {
    fs.copyFileSync(src, dst);
  }
}

// 3bis. Texte OFL 1.1 de la police Inter, à côté de l'exécutable (obligation de l'OFL).
const oflSrc = path.join(rootDir, 'public', 'fonts', 'OFL.txt');
if (fs.existsSync(oflSrc)) {
  fs.copyFileSync(oflSrc, path.join(releaseDir, 'OFL.txt'));
}

// 3ter. Dans les copies distribuées, le texte OFL est à la racine de release/ :
// réécrire les liens du README et de THIRD_PARTY.md pour qu'ils y pointent.
for (const docName of ['README.md', 'THIRD_PARTY.md']) {
  const docPath = path.join(releaseDir, docName);
  if (!fs.existsSync(docPath)) continue;
  const rewritten = fs
    .readFileSync(docPath, 'utf8')
    .split('](./public/fonts/OFL.txt)')
    .join('](./OFL.txt)')
    .split('[public/fonts/OFL.txt]')
    .join('[OFL.txt]')
    .split('](./docs/')
    .join('](./documentation/');
  fs.writeFileSync(docPath, rewritten);
}

// 4. Populate release/documentation/ with docs/
// (CHANGELOG.md and RELEASE_NOTES.md live at the root of release/ only: no duplicate copy here)
const docDir = path.join(releaseDir, 'documentation');
fs.rmSync(docDir, { recursive: true, force: true });
fs.mkdirSync(docDir, { recursive: true });

const projectDocsDir = path.join(rootDir, 'docs');
if (fs.existsSync(projectDocsDir)) {
  for (const entry of fs.readdirSync(projectDocsDir)) {
    const src = path.join(projectDocsDir, entry);
    if (fs.statSync(src).isFile()) {
      fs.copyFileSync(src, path.join(docDir, entry));
    }
  }
}

// 4bis. Les guides de déploiement restent à leur chemin : le README livré y renvoie.
const deploySrc = path.join(rootDir, 'deploy');
const deployDst = path.join(releaseDir, 'deploy');
if (fs.existsSync(deploySrc)) {
  fs.rmSync(deployDst, { recursive: true, force: true });
  fs.cpSync(deploySrc, deployDst, { recursive: true });
}

// 5. Ensure release/settings/settings.json exists (without overwriting existing user settings)
const settingsDir = path.join(releaseDir, 'settings');
const settingsFile = path.join(settingsDir, 'settings.json');
fs.mkdirSync(settingsDir, { recursive: true });
if (!fs.existsSync(settingsFile)) {
  const defaultSettings = {
    version,
    theme: 'light',
    zoneId: 'neck',
    mode: 'self',
    intensity: 55,
    scale: 100,
    assemblyMode: 'monobloc',
    splitMode: 'split',
    threadClearance: 0.25,
    padPockets: false,
    color: '#517c6a',
    wireframe: false,
    autoRotate: true,
    selectedSlicer: 'bambu',
  };
  fs.writeFileSync(settingsFile, `${JSON.stringify(defaultSettings, null, 2)}\n`, 'utf8');
}

// 6. Empreinte SHA-256 de l'exécutable, à côté de celui-ci (vérification de l'intégrité)
const exePath = path.join(releaseDir, keepExe);
if (fs.existsSync(exePath)) {
  const crypto = require('crypto');
  const hash = crypto.createHash('sha256').update(fs.readFileSync(exePath)).digest('hex');
  fs.writeFileSync(path.join(releaseDir, 'SHA256SUMS.txt'), `${hash}  ${keepExe}\n`, 'utf8');
}

console.log('Release directory prepared:', releaseDir);
console.log('Executable:', path.join(releaseDir, keepExe));
