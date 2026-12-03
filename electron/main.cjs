const { app, BrowserWindow, Menu, ipcMain, session, shell } = require('electron');
const fs = require('fs');
const path = require('path');
const pkg = require('../package.json');
const { getDefaultSettings, sanitizeSettings } = require('./settings.cjs');

// Sandbox global : chaque renderer tourne sans accès Node, même si une future
// fenêtre oubliait `sandbox: true`. À appeler avant `app.whenReady()`.
app.enableSandbox();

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
