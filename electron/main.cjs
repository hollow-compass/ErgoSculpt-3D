const { app, BrowserWindow, Menu, ipcMain, session, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const pkg = require('../package.json');

// Sandbox global : chaque renderer tourne sans accès Node, même si une future
// fenêtre oubliait `sandbox: true`. À appeler avant `app.whenReady()`.
app.enableSandbox();

const VALID_ZONES = new Set(['neck', 'shoulders', 'lumbar', 'foot', 'forearm', 'legs']);
const VALID_SLICERS = new Set(['bambu', 'orca', 'prusa', 'cura', 'creality', 'generic']);
const INTENSITY_STEPS = [15, 55, 95];
const SCALE_STEPS = [80, 100, 120];
const TEXTURE_STEPS = [0, 50, 100];
const CLEARANCE_STEPS = [0.15, 0.25, 0.40];

function snapStep(steps, raw, fallback) {
  const num = Number(raw);
  if (!Number.isFinite(num)) return fallback;
  let best = steps[0];
  let bestDist = Math.abs(steps[0] - num);
  for (let i = 1; i < steps.length; i++) {
    const d = Math.abs(steps[i] - num);
    if (d < bestDist) {
      bestDist = d;
      best = steps[i];
    }
  }
  return best;
}

function getDefaultSettings() {
  return {
    version: pkg.version || '1.3.1',
    theme: 'light',
    zoneId: 'neck',
    mode: 'self',
    intensity: 55,
    scale: 100,
    texture: 0,
    assemblyMode: 'monobloc',
    // L'option « 1 pièce (direct) » a été retirée : les modèles sécables sont toujours
    // livrés en 2 moitiés à coller (getEffectiveSplitKind décide du type de coupe).
    splitMode: 'split',
    threadClearance: 0.25,
    color: '#517c6a',
    wireframe: false,
    autoRotate: true,
    selectedSlicer: 'bambu',
  };
}

function sanitizeSettings(raw) {
  const defaults = getDefaultSettings();
  if (!raw || typeof raw !== 'object') return defaults;
  return {
    version: pkg.version || defaults.version,
    theme: raw.theme === 'dark' ? 'dark' : 'light',
    zoneId: typeof raw.zoneId === 'string' && VALID_ZONES.has(raw.zoneId) ? raw.zoneId : defaults.zoneId,
    mode: raw.mode === 'partner' ? 'partner' : 'self',
    intensity: snapStep(INTENSITY_STEPS, raw.intensity, defaults.intensity),
    scale: snapStep(SCALE_STEPS, raw.scale, defaults.scale),
    texture: snapStep(TEXTURE_STEPS, raw.texture, defaults.texture),
    assemblyMode: raw.assemblyMode === 'screw' ? 'screw' : 'monobloc',
    splitMode: 'split',
    threadClearance: snapStep(CLEARANCE_STEPS, raw.threadClearance, defaults.threadClearance),
    color: typeof raw.color === 'string' && /^#[0-9a-fA-F]{6}$/.test(raw.color) ? raw.color : defaults.color,
    wireframe: Boolean(raw.wireframe),
    autoRotate: raw.autoRotate === undefined ? defaults.autoRotate : Boolean(raw.autoRotate),
    selectedSlicer: typeof raw.selectedSlicer === 'string' && VALID_SLICERS.has(raw.selectedSlicer)
      ? raw.selectedSlicer
      : defaults.selectedSlicer,
  };
}

function getPortableBaseDir() {
  if (process.env.PORTABLE_EXECUTABLE_DIR) {
    return process.env.PORTABLE_EXECUTABLE_DIR;
  }
  if (app.isPackaged) {
    return path.dirname(process.execPath);
  }
  return path.join(__dirname, '..', 'release');
}

function getPortableSettingsPath() {
  return path.join(getPortableBaseDir(), 'settings', 'settings.json');
}

function getFallbackSettingsPath() {
  return path.join(app.getPath('userData'), 'settings.json');
}

function readSettingsFile(filePath) {
  try {
    if (!fs.existsSync(filePath)) return null;
    const raw = JSON.parse(fs.readFileSync(filePath, 'utf8'));
    return sanitizeSettings(raw);
  } catch (_) {
    return null;
  }
}

function writeSettingsFile(filePath, settings) {
  const dir = path.dirname(filePath);
  fs.mkdirSync(dir, { recursive: true });
  const payload = {
    ...sanitizeSettings(settings),
    updatedAt: new Date().toISOString(),
  };
  const tmpPath = `${filePath}.tmp`;
  fs.writeFileSync(tmpPath, `${JSON.stringify(payload, null, 2)}\n`, 'utf8');
  fs.renameSync(tmpPath, filePath);
  return payload;
}

function setupSettingsHandlers() {
  ipcMain.handle('ergosculpt:load-settings', () => {
    const portablePath = getPortableSettingsPath();
    const loadedPortable = readSettingsFile(portablePath);
    if (loadedPortable) return loadedPortable;

    const fallbackPath = getFallbackSettingsPath();
    const loadedFallback = readSettingsFile(fallbackPath);
    if (loadedFallback) return loadedFallback;

    const defaults = getDefaultSettings();
    try {
      writeSettingsFile(portablePath, defaults);
    } catch (_) {}
    return defaults;
  });

  ipcMain.handle('ergosculpt:save-settings', (_event, rawSettings) => {
    const portablePath = getPortableSettingsPath();
    try {
      return writeSettingsFile(portablePath, rawSettings);
    } catch (_) {
      try {
        return writeSettingsFile(getFallbackSettingsPath(), rawSettings);
      } catch (err) {
        return { error: String(err) };
      }
    }
  });
}

function getDefaultExportDir() {
  if (process.env.PORTABLE_EXECUTABLE_DIR) {
    return process.env.PORTABLE_EXECUTABLE_DIR;
  }
  return app.getPath('downloads');
}

function setupDownloadHandler() {
  session.defaultSession.on('will-download', (_event, item) => {
    const filename = item.getFilename();
    const ext = path.extname(filename).toLowerCase();
    const defaultPath = path.join(getDefaultExportDir(), filename);

    if (ext === '.stl') {
      item.setSaveDialogOptions({
        title: 'Enregistrer le modèle 3D (.STL) — ErgoSculpt 3D',
        defaultPath,
        filters: [
          { name: 'Fichier 3D STL', extensions: ['stl'] },
          { name: 'Tous les fichiers', extensions: ['*'] },
        ],
      });
    } else if (ext === '.3mf') {
      item.setSaveDialogOptions({
        title: 'Enregistrer le projet 3D (.3MF) — ErgoSculpt 3D',
        defaultPath,
        filters: [
          { name: 'Archive 3D Manufacturing Format (.3MF)', extensions: ['3mf'] },
          { name: 'Tous les fichiers', extensions: ['*'] },
        ],
      });
    }
  });
}

function createMainWindow() {
  Menu.setApplicationMenu(null);

  const appVersion = pkg.version || app.getVersion();

  const win = new BrowserWindow({
    width: 1380,
    height: 880,
    minWidth: 1024,
    minHeight: 680,
    show: false,
    title: `ErgoSculpt 3D v${appVersion} — Générateur d’Accessoires de Bien-être & Massage 3D`,
    icon: path.join(__dirname, '..', 'dist', 'icon.png'),
    backgroundColor: '#f8fafc',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true,
      webSecurity: true,
      webviewTag: false,
      allowRunningInsecureContent: false,
      spellcheck: false,
    },
  });

  win.setMenuBarVisibility(false);

  win.once('ready-to-show', () => {
    win.maximize();
    win.show();
  });

  win.webContents.setWindowOpenHandler(({ url }) => {
    // Seuls les liens https sortent de l'application, vers le navigateur système
    // (bouton « Dons »). Tout le reste est refusé : http, file, javascript, data…
    if (/^https:\/\//i.test(url)) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  win.webContents.on('will-navigate', (event, url) => {
    if (!url.startsWith('file://')) {
      event.preventDefault();
      if (/^https:\/\//i.test(url)) {
        shell.openExternal(url);
      }
    }
  });

  win.loadFile(path.join(__dirname, '..', 'dist', 'app', 'index.html'));
}

app.whenReady().then(() => {
  setupSettingsHandlers();
  setupDownloadHandler();

  // L'application est 100 % hors-ligne : aucune permission navigateur n'est utile
  // (ni caméra, ni micro, ni géolocalisation, ni notifications).
  session.defaultSession.setPermissionRequestHandler((_webContents, _permission, callback) => callback(false));
  session.defaultSession.setPermissionCheckHandler(() => false);

  // Aucune requête réseau n'a de raison d'être : on la refuse au niveau session
  // plutôt que de compter sur l'absence de code réseau. Les ressources locales
  // (file://), les aperçus (blob:) et les images embarquées (data:) restent permis.
  session.defaultSession.webRequest.onBeforeRequest((details, callback) => {
    callback({ cancel: !/^(file|blob|data|devtools|chrome-extension):/i.test(details.url) });
  });

  createMainWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createMainWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
