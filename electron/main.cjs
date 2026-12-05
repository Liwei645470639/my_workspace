const {
  app,
  BrowserWindow,
  Menu,
  Notification,
  Tray,
  globalShortcut,
  ipcMain,
  nativeImage,
  screen,
  shell,
} = require('electron');
const {spawn} = require('child_process');
const fs = require('fs');
const http = require('http');
const https = require('https');
const path = require('path');
const zlib = require('zlib');

let mainWindow = null;
let tray = null;
let isQuitting = false;
let saveBoundsTimer = null;
let isCornerDocked = false;
let savedRestoreBounds = null;
let downloadedInstallerPath = null;
let activeDownloadRequest = null;

const ALLOWED_SHORTCUTS = new Set([
  '',
  'Alt+Shift+M',
  'CommandOrControl+Shift+M',
  'Alt+Shift+Z',
]);

const DEFAULT_PREFS = {
  openAtLogin: false,
  alwaysOnTop: false,
  startCornerDocked: false,
  globalShortcut: 'Alt+Shift+M',
  autoCheckUpdates: true,
  updateProvider: 'github',
  updateTarget: '',
};

let desktopPrefs = {...DEFAULT_PREFS};

let currentUpdateState = {
  status: 'idle',
  currentVersion: app.getVersion(),
};

function getWindowStatePath() {
  return path.join(app.getPath('userData'), 'window-state.json');
}

function getDesktopPrefsPath() {
  return path.join(app.getPath('userData'), 'desktop-prefs.json');
}

function sanitizePrefs(raw) {
  const merged = {...DEFAULT_PREFS, ...(raw && typeof raw === 'object' ? raw : {})};
  const shortcut =
    typeof merged.globalShortcut === 'string' &&
    ALLOWED_SHORTCUTS.has(merged.globalShortcut)
      ? merged.globalShortcut
      : 'Alt+Shift+M';
  const provider =
    merged.updateProvider === 'generic' ? 'generic' : 'github';
  return {
    openAtLogin: Boolean(merged.openAtLogin),
    alwaysOnTop: Boolean(merged.alwaysOnTop),
    startCornerDocked: Boolean(merged.startCornerDocked),
    globalShortcut: shortcut,
    autoCheckUpdates: Boolean(merged.autoCheckUpdates),
    updateProvider: provider,
    updateTarget:
      typeof merged.updateTarget === 'string'
        ? merged.updateTarget.trim().slice(0, 300)
        : '',
  };
}

function loadDesktopPrefs() {
  try {
    const raw = fs.readFileSync(getDesktopPrefsPath(), 'utf8');
    desktopPrefs = sanitizePrefs(JSON.parse(raw));
  } catch {
    desktopPrefs = {...DEFAULT_PREFS};
  }
}

function saveDesktopPrefs() {
  try {
    fs.writeFileSync(
      getDesktopPrefsPath(),
      JSON.stringify(desktopPrefs, null, 2),
      'utf8',
    );
  } catch {
    // 忽略写入异常
  }
}

function getDesktopStatus() {
  const isPortable = Boolean(process.env.PORTABLE_EXECUTABLE_FILE);
  return {
    isDesktop: true,
    isPackaged: app.isPackaged,
    isPortable,
    supportsInAppInstall: process.platform === 'win32',
    version: app.getVersion(),
    platform: process.platform,
    prefs: {...desktopPrefs},
  };
}

function broadcastDesktopStatus() {
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('desktop-status-change', getDesktopStatus());
  }
  refreshTrayMenu();
}

function broadcastUpdateState(nextState) {
  currentUpdateState = {
    ...nextState,
    currentVersion: app.getVersion(),
  };
  if (mainWindow && !mainWindow.isDestroyed()) {
    mainWindow.webContents.send('update-state', currentUpdateState);
  }
  return currentUpdateState;
}

function applyLoginItemSettings() {
  try {
    if (process.platform === 'win32' || process.platform === 'darwin') {
      const args = desktopPrefs.startCornerDocked ? ['--corner-dock'] : [];
      app.setLoginItemSettings({
        openAtLogin: desktopPrefs.openAtLogin,
        args,
      });
    }
  } catch {
    // 忽略部分系统限制
  }
}

function applyGlobalShortcut() {
  try {
    globalShortcut.unregisterAll();
    if (!desktopPrefs.globalShortcut) return;
    globalShortcut.register(desktopPrefs.globalShortcut, () => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      if (isCornerDocked || !mainWindow.isVisible()) {
        exitCornerDockMode();
      } else {
        enterCornerDockMode();
      }
    });
  } catch {
    // 忽略热键占用异常
  }
}

function applyAlwaysOnTop() {
  if (!mainWindow || mainWindow.isDestroyed() || isCornerDocked) return;
  mainWindow.setAlwaysOnTop(
    desktopPrefs.alwaysOnTop,
    desktopPrefs.alwaysOnTop ? 'floating' : 'normal',
  );
}

function isBoundsVisibleOnDisplays(bounds) {
  if (
    !bounds ||
    typeof bounds.x !== 'number' ||
    typeof bounds.y !== 'number' ||
    typeof bounds.width !== 'number' ||
    typeof bounds.height !== 'number'
  ) {
    return false;
  }
  const displays = screen.getAllDisplays();
  return displays.some((d) => {
    const wa = d.workArea;
    const overlapX = Math.min(bounds.x + bounds.width, wa.x + wa.width) - Math.max(bounds.x, wa.x);
    const overlapY = Math.min(bounds.y + bounds.height, wa.y + wa.height) - Math.max(bounds.y, wa.y);
    return overlapX >= 80 && overlapY >= 80;
  });
}

function loadWindowState() {
  const defaults = {width: 740, height: 740};
  try {
    const raw = fs.readFileSync(getWindowStatePath(), 'utf8');
    const parsed = JSON.parse(raw);
    if (
      typeof parsed.width === 'number' &&
      typeof parsed.height === 'number' &&
      parsed.width >= 360 &&
      parsed.height >= 360
    ) {
      const side = Math.max(360, Math.min(parsed.width, parsed.height));
      const candidate = {
        width: side,
        height: side,
        x: parsed.x,
        y: parsed.y,
      };
      if (isBoundsVisibleOnDisplays(candidate)) {
        return candidate;
      }
      return {width: side, height: side};
    }
  } catch {
    // 使用默认窗口大小
  }
  return defaults;
}

function saveWindowState() {
  if (!mainWindow || mainWindow.isDestroyed() || isCornerDocked) return;
  try {
    const bounds = mainWindow.getBounds();
    fs.writeFileSync(getWindowStatePath(), JSON.stringify(bounds), 'utf8');
  } catch {
    // 忽略写入异常
  }
}

function getCornerDockBounds(expanded) {
  const {workArea} = screen.getPrimaryDisplay();
  const width = 344;
  const height = expanded ? 436 : 52;
  return {
    width,
    height,
    x: workArea.x + workArea.width - width - 10,
    y: workArea.y + workArea.height - height - 10,
  };
}

function enterCornerDockMode() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  if (!isCornerDocked) {
    savedRestoreBounds = mainWindow.getBounds();
  }
  isCornerDocked = true;
  try {
    mainWindow.setAspectRatio(0);
  } catch {
    // 忽略部分桌面环境不支持 setAspectRatio 的情况
  }
  mainWindow.setMinimumSize(280, 48);
  mainWindow.setAlwaysOnTop(true, 'floating');
  mainWindow.setSkipTaskbar(true);
  mainWindow.setResizable(false);
  mainWindow.setBounds(getCornerDockBounds(false));
  if (!mainWindow.isVisible()) {
    mainWindow.show();
  }
  mainWindow.webContents.send('enter-corner-dock');
}

function setCornerDockHover(expanded) {
  if (!mainWindow || mainWindow.isDestroyed() || !isCornerDocked) return;
  mainWindow.setBounds(getCornerDockBounds(Boolean(expanded)));
}

function exitCornerDockMode() {
  if (!mainWindow || mainWindow.isDestroyed()) return;
  const wasDocked = isCornerDocked;
  isCornerDocked = false;
  mainWindow.setSkipTaskbar(false);
  mainWindow.setAlwaysOnTop(
    desktopPrefs.alwaysOnTop,
    desktopPrefs.alwaysOnTop ? 'floating' : 'normal',
  );
  mainWindow.setMinimumSize(360, 360);
  mainWindow.setResizable(true);
  if (wasDocked && savedRestoreBounds && isBoundsVisibleOnDisplays(savedRestoreBounds)) {
    mainWindow.setBounds(savedRestoreBounds);
  } else if (wasDocked) {
    mainWindow.setSize(740, 740);
    mainWindow.center();
  }
  try {
    mainWindow.setAspectRatio(1);
  } catch {
    // 忽略部分桌面环境不支持 setAspectRatio 的情况
  }
  if (!mainWindow.isVisible()) {
    mainWindow.show();
  }
  mainWindow.focus();
  mainWindow.webContents.send('restore-from-dock');
}

function createTrayIcon() {
  const size = 16;
  const raw = Buffer.alloc(size * (1 + size * 4));
  const cx = 7.5;
  const cy = 7.5;

  for (let y = 0; y < size; y++) {
    const rowStart = y * (1 + size * 4);
    raw[rowStart] = 0;
    for (let x = 0; x < size; x++) {
      const idx = rowStart + 1 + x * 4;
      const dist = Math.hypot(x - cx, y - cy);
      if (dist <= 7.2) {
        if (dist <= 2.2) {
          raw[idx] = 255;
          raw[idx + 1] = 255;
          raw[idx + 2] = 255;
          raw[idx + 3] = 255;
        } else {
          raw[idx] = 184;
          raw[idx + 1] = 59;
          raw[idx + 2] = 42;
          raw[idx + 3] = 255;
        }
      } else {
        raw[idx] = 0;
        raw[idx + 1] = 0;
        raw[idx + 2] = 0;
        raw[idx + 3] = 0;
      }
    }
  }

  function crc32(buf) {
    let c = 0xffffffff;
    for (let i = 0; i < buf.length; i++) {
      c ^= buf[i];
      for (let k = 0; k < 8; k++) {
        c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1;
      }
    }
    return (c ^ 0xffffffff) >>> 0;
  }

  function chunk(type, data) {
    const typeBuf = Buffer.from(type, 'ascii');
    const lenBuf = Buffer.alloc(4);
    lenBuf.writeUInt32BE(data.length, 0);
    const crcBuf = Buffer.alloc(4);
    crcBuf.writeUInt32BE(crc32(Buffer.concat([typeBuf, data])), 0);
    return Buffer.concat([lenBuf, typeBuf, data, crcBuf]);
  }

  const ihdr = Buffer.alloc(13);
  ihdr.writeUInt32BE(size, 0);
  ihdr.writeUInt32BE(size, 4);
  ihdr[8] = 8;
  ihdr[9] = 6;
  ihdr[10] = 0;
  ihdr[11] = 0;
  ihdr[12] = 0;

  const compressed = zlib.deflateSync(raw);
  const png = Buffer.concat([
    Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]),
    chunk('IHDR', ihdr),
    chunk('IDAT', compressed),
    chunk('IEND', Buffer.alloc(0)),
  ]);

  return nativeImage.createFromBuffer(png);
}

function compareSemver(remoteVer, localVer) {
  const clean = (v) =>
    String(v || '')
      .trim()
      .replace(/^v/i, '')
      .split('-')[0]
      .split('.')
      .map((n) => parseInt(n, 10) || 0);
  const a = clean(remoteVer);
  const b = clean(localVer);
  const len = Math.max(a.length, b.length, 3);
  for (let i = 0; i < len; i++) {
    const av = a[i] || 0;
    const bv = b[i] || 0;
    if (av > bv) return 1;
    if (av < bv) return -1;
  }
  return 0;
}

function isAllowedHttpUrl(rawUrl) {
  try {
    const u = new URL(rawUrl);
    return u.protocol === 'https:' || u.protocol === 'http:';
  } catch {
    return false;
  }
}

function fetchTextWithRedirects(rawUrl, redirectDepth = 0) {
  return new Promise((resolve, reject) => {
    if (redirectDepth > 5) {
      reject(new Error('重定向次数过多'));
      return;
    }
    if (!isAllowedHttpUrl(rawUrl)) {
      reject(new Error('更新地址协议无效，仅支持 https:// 或 http://'));
      return;
    }
    const parsed = new URL(rawUrl);
    const client = parsed.protocol === 'https:' ? https : http;
    const req = client.get(
      parsed,
      {
        headers: {
          'User-Agent': `MeridianCompassAlarm/${app.getVersion()}`,
          Accept: 'application/vnd.github+json, text/plain, */*',
        },
        timeout: 15000,
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          const nextUrl = new URL(res.headers.location, parsed).toString();
          resolve(fetchTextWithRedirects(nextUrl, redirectDepth + 1));
          return;
        }
        if (status < 200 || status >= 300) {
          res.resume();
          reject(new Error(`更新服务返回状态码 ${status}`));
          return;
        }
        const chunks = [];
        res.on('data', (chunk) => chunks.push(chunk));
        res.on('end', () => resolve(Buffer.concat(chunks).toString('utf8')));
      },
    );
    req.on('timeout', () => {
      req.destroy(new Error('检查更新超时'));
    });
    req.on('error', reject);
  });
}

function parseSimpleLatestYml(ymlText, baseFeedUrl) {
  const versionMatch = ymlText.match(/^version:\s*['"]?([^\s'"]+)['"]?/m);
  const pathMatch = ymlText.match(/^path:\s*['"]?([^\r\n'"]+)['"]?/m);
  const urlMatch = ymlText.match(/^\s*-\s*url:\s*['"]?([^\r\n'"]+)['"]?/m);
  const notesMatch = ymlText.match(/^releaseNotes:\s*['"]?([^\r\n'"]+)['"]?/m);
  const version = versionMatch ? versionMatch[1].trim() : '';
  const relPath = (urlMatch ? urlMatch[1] : pathMatch ? pathMatch[1] : '').trim();
  const base = baseFeedUrl.replace(/\/+$/, '') + '/';
  const downloadUrl = relPath ? new URL(relPath, base).toString() : '';
  return {
    version,
    downloadUrl,
    releaseNotes: notesMatch ? notesMatch[1].trim() : '',
  };
}

async function performUpdateCheck(override) {
  const provider =
    override && override.provider
      ? override.provider === 'generic'
        ? 'generic'
        : 'github'
      : desktopPrefs.updateProvider;
  const target =
    override && typeof override.target === 'string'
      ? override.target.trim()
      : desktopPrefs.updateTarget.trim();

  const currentVersion = app.getVersion();
  if (!target) {
    return broadcastUpdateState({
      status: 'unconfigured',
      currentVersion,
      checkedAt: Date.now(),
      message: '尚未配置更新源（填写 GitHub 仓库或自建更新地址后即可在线检查与升级）',
    });
  }

  broadcastUpdateState({
    status: 'checking',
    currentVersion,
    message: '正在连接更新服务器检查版本...',
  });

  try {
    let remoteVersion = '';
    let releaseNotes = '';
    let downloadUrl = '';
    let fallbackPageUrl = '';

    if (provider === 'github') {
      if (!/^[A-Za-z0-9_.-]+\/[A-Za-z0-9_.-]+$/.test(target)) {
        throw new Error('GitHub 仓库格式应为 用户名/仓库名（例如 owner/repo）');
      }
      const apiUrl = `https://api.github.com/repos/${target}/releases/latest`;
      const bodyText = await fetchTextWithRedirects(apiUrl);
      const release = JSON.parse(bodyText);
      remoteVersion = String(release.tag_name || release.name || '')
        .trim()
        .replace(/^v/i, '');
      releaseNotes = String(release.body || '').trim();
      fallbackPageUrl = String(release.html_url || '');

      const assets = Array.isArray(release.assets) ? release.assets : [];
      const isPortable = Boolean(process.env.PORTABLE_EXECUTABLE_FILE);
      const exeAssets = assets.filter(
        (a) =>
          typeof a?.name === 'string' &&
          a.name.toLowerCase().endsWith('.exe') &&
          typeof a?.browser_download_url === 'string',
      );
      const preferred =
        exeAssets.find((a) =>
          isPortable
            ? a.name.toLowerCase().includes('portable')
            : !a.name.toLowerCase().includes('portable'),
        ) || exeAssets[0];
      downloadUrl = preferred ? preferred.browser_download_url : fallbackPageUrl;
    } else {
      if (!isAllowedHttpUrl(target)) {
        throw new Error('自定义更新地址必须以 https:// 或 http:// 开头');
      }
      const base = target.replace(/\/+$/, '');
      const ymlUrl = base.endsWith('.yml') ? base : `${base}/latest.yml`;
      const ymlText = await fetchTextWithRedirects(ymlUrl);
      const parsed = parseSimpleLatestYml(ymlText, base.replace(/\/latest\.yml$/, ''));
      remoteVersion = parsed.version;
      releaseNotes = parsed.releaseNotes;
      downloadUrl = parsed.downloadUrl;
    }

    if (!remoteVersion) {
      throw new Error('未能在更新源中读取到版本号');
    }

    const hasUpdate = compareSemver(remoteVersion, currentVersion) > 0;
    if (hasUpdate) {
      return broadcastUpdateState({
        status: 'available',
        currentVersion,
        latestVersion: remoteVersion,
        releaseNotes: releaseNotes || '包含功能完善与细节优化',
        downloadUrl,
        checkedAt: Date.now(),
        message: `发现新版本 v${remoteVersion}`,
      });
    }

    return broadcastUpdateState({
      status: 'not-available',
      currentVersion,
      latestVersion: remoteVersion,
      checkedAt: Date.now(),
      message: `当前已是最新版本 (v${currentVersion})`,
    });
  } catch (err) {
    return broadcastUpdateState({
      status: 'error',
      currentVersion,
      checkedAt: Date.now(),
      message: err instanceof Error ? err.message : '检查更新失败，请稍后重试',
    });
  }
}

function downloadFileWithProgress(rawUrl, destPath, onProgress, redirectDepth = 0) {
  return new Promise((resolve, reject) => {
    if (redirectDepth > 5) {
      reject(new Error('下载重定向次数过多'));
      return;
    }
    if (!isAllowedHttpUrl(rawUrl)) {
      reject(new Error('下载地址无效'));
      return;
    }
    const parsed = new URL(rawUrl);
    const client = parsed.protocol === 'https:' ? https : http;
    let activeOutStream = null;
    const cleanupPartialFile = () => {
      if (activeOutStream) {
        try {
          activeOutStream.destroy();
        } catch {
          // 忽略
        }
        activeOutStream = null;
      }
      fs.unlink(destPath, () => {});
    };

    const req = client.get(
      parsed,
      {
        headers: {'User-Agent': `MeridianCompassAlarm/${app.getVersion()}`},
        timeout: 30000,
      },
      (res) => {
        const status = res.statusCode || 0;
        if (status >= 300 && status < 400 && res.headers.location) {
          res.resume();
          const nextUrl = new URL(res.headers.location, parsed).toString();
          resolve(
            downloadFileWithProgress(
              nextUrl,
              destPath,
              onProgress,
              redirectDepth + 1,
            ),
          );
          return;
        }
        if (status < 200 || status >= 300) {
          res.resume();
          reject(new Error(`下载失败（HTTP ${status}）`));
          return;
        }

        const totalBytes = parseInt(res.headers['content-length'] || '0', 10) || 0;
        let receivedBytes = 0;
        const out = fs.createWriteStream(destPath);
        activeOutStream = out;

        res.on('data', (chunk) => {
          receivedBytes += chunk.length;
          if (totalBytes > 0) {
            const pct = Math.min(99, Math.round((receivedBytes / totalBytes) * 100));
            onProgress(pct);
          }
        });

        res.pipe(out);
        out.on('finish', () => {
          activeOutStream = null;
          out.close(() => {
            onProgress(100);
            resolve(destPath);
          });
        });
        out.on('error', (err) => {
          cleanupPartialFile();
          reject(err);
        });
      },
    );
    activeDownloadRequest = req;
    req.on('timeout', () => {
      req.destroy(new Error('下载超时，请重试'));
    });
    req.on('error', (err) => {
      cleanupPartialFile();
      reject(err);
    });
  });
}

async function performDownloadUpdate() {
  const url = currentUpdateState.downloadUrl;
  if (!url || !isAllowedHttpUrl(url)) {
    return broadcastUpdateState({
      ...currentUpdateState,
      status: 'error',
      message: '未找到有效的安装包下载地址',
    });
  }

  // 如果地址并非直链 .exe（例如 GitHub Release 页面），则直接打开网页下载
  let isExeDirect = false;
  try {
    isExeDirect = new URL(url).pathname.toLowerCase().endsWith('.exe');
  } catch {
    isExeDirect = false;
  }
  if (!isExeDirect) {
    void shell.openExternal(url);
    return broadcastUpdateState({
      ...currentUpdateState,
      message: `已打开浏览器下载页面，下载 v${currentUpdateState.latestVersion || ''} 后运行即可升级`,
    });
  }

  if (activeDownloadRequest) {
    try {
      activeDownloadRequest.destroy();
    } catch {
      // 忽略
    }
    activeDownloadRequest = null;
  }

  const tempDir = path.resolve(app.getPath('temp'));
  const rawName = path.basename(new URL(url).pathname) || 'meridian-update.exe';
  const safeName = rawName.replace(/[^a-zA-Z0-9._-\u4e00-\u9fa5]/g, '_');
  const destPath = path.resolve(tempDir, safeName);
  if (!destPath.startsWith(tempDir + path.sep)) {
    return broadcastUpdateState({
      ...currentUpdateState,
      status: 'error',
      message: '更新包保存路径校验未通过',
    });
  }

  broadcastUpdateState({
    ...currentUpdateState,
    status: 'downloading',
    progressPercent: 0,
    message: '正在下载新版本安装包...',
  });

  try {
    let lastSentPct = -1;
    await downloadFileWithProgress(url, destPath, (pct) => {
      if (pct !== lastSentPct) {
        lastSentPct = pct;
        broadcastUpdateState({
          ...currentUpdateState,
          status: 'downloading',
          progressPercent: pct,
          message: `正在下载更新 (${pct}%)...`,
        });
      }
    });
    downloadedInstallerPath = destPath;
    activeDownloadRequest = null;
    return broadcastUpdateState({
      ...currentUpdateState,
      status: 'downloaded',
      progressPercent: 100,
      message: `新版本 v${currentUpdateState.latestVersion || ''} 已下载完成，点击即可安装升级`,
    });
  } catch (err) {
    activeDownloadRequest = null;
    return broadcastUpdateState({
      ...currentUpdateState,
      status: 'error',
      message: err instanceof Error ? err.message : '下载更新失败',
    });
  }
}

function quitAndInstallDownloadedUpdate() {
  const tempDir = path.resolve(app.getPath('temp'));
  if (
    !downloadedInstallerPath ||
    !path.resolve(downloadedInstallerPath).startsWith(tempDir + path.sep) ||
    !fs.existsSync(downloadedInstallerPath)
  ) {
    return;
  }
  const installer = path.resolve(downloadedInstallerPath);
  const isPortable = Boolean(process.env.PORTABLE_EXECUTABLE_FILE);

  try {
    if (process.platform === 'win32' && !isPortable) {
      // NSIS 安装版支持静默升级覆盖并保留用户数据
      const child = spawn(installer, ['/S'], {
        detached: true,
        stdio: 'ignore',
      });
      child.unref();
    } else {
      void shell.openPath(installer);
    }
    isQuitting = true;
    app.quit();
  } catch {
    void shell.openPath(installer);
  }
}

function createWindow() {
  const state = loadWindowState();

  mainWindow = new BrowserWindow({
    width: state.width,
    height: state.height,
    x: typeof state.x === 'number' ? state.x : undefined,
    y: typeof state.y === 'number' ? state.y : undefined,
    minWidth: 360,
    minHeight: 360,
    frame: false,
    transparent: true,
    hasShadow: false,
    resizable: true,
    alwaysOnTop: desktopPrefs.alwaysOnTop,
    title: '子午流注 · 十二时辰罗盘闹钟',
    backgroundColor: '#00000000',
    autoHideMenuBar: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
      backgroundThrottling: false,
    },
  });

  try {
    mainWindow.setAspectRatio(1);
  } catch {
    // 忽略部分桌面环境不支持 setAspectRatio 的情况
  }

  mainWindow.loadFile(path.join(__dirname, '..', 'dist', 'index.html'));

  mainWindow.webContents.once('did-finish-load', () => {
    if (
      desktopPrefs.startCornerDocked ||
      process.argv.includes('--corner-dock')
    ) {
      enterCornerDockMode();
    }
    broadcastDesktopStatus();
    broadcastUpdateState(currentUpdateState);
  });

  const scheduleSave = () => {
    if (isCornerDocked) return;
    if (saveBoundsTimer) clearTimeout(saveBoundsTimer);
    saveBoundsTimer = setTimeout(saveWindowState, 400);
  };

  mainWindow.on('resize', scheduleSave);
  mainWindow.on('move', scheduleSave);

  // 点击系统最小化时自动缩小并停靠到屏幕右下角（类似输入法位置）
  mainWindow.on('minimize', (event) => {
    event.preventDefault();
    enterCornerDockMode();
  });

  mainWindow.on('close', (event) => {
    saveWindowState();
    if (!isQuitting) {
      event.preventDefault();
      mainWindow.hide();
    }
  });
}

function refreshTrayMenu() {
  if (!tray) return;
  const menu = Menu.buildFromTemplate([
    {
      label: '展开主圆盘',
      click: () => {
        exitCornerDockMode();
      },
    },
    {
      label: '收起至右下角',
      click: () => {
        enterCornerDockMode();
      },
    },
    {type: 'separator'},
    {
      label: '始终置顶',
      type: 'checkbox',
      checked: desktopPrefs.alwaysOnTop,
      click: () => {
        desktopPrefs = sanitizePrefs({
          ...desktopPrefs,
          alwaysOnTop: !desktopPrefs.alwaysOnTop,
        });
        saveDesktopPrefs();
        applyAlwaysOnTop();
        broadcastDesktopStatus();
      },
    },
    {
      label: '开机自启动',
      type: 'checkbox',
      checked: desktopPrefs.openAtLogin,
      click: () => {
        desktopPrefs = sanitizePrefs({
          ...desktopPrefs,
          openAtLogin: !desktopPrefs.openAtLogin,
        });
        saveDesktopPrefs();
        applyLoginItemSettings();
        broadcastDesktopStatus();
      },
    },
    {
      label: '检查更新...',
      click: () => {
        exitCornerDockMode();
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.webContents.send('open-desktop-updates');
        }
        void performUpdateCheck();
      },
    },
    {type: 'separator'},
    {
      label: '退出程序',
      click: () => {
        isQuitting = true;
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(menu);
}

function createTray() {
  tray = new Tray(createTrayIcon());
  tray.setToolTip('子午流注 · 十二时辰罗盘闹钟');
  refreshTrayMenu();

  // 左键单击托盘图标可从右下角或隐藏状态还原主罗盘窗口
  tray.on('click', () => {
    exitCornerDockMode();
  });
}

ipcMain.on('update-tray-info', (_event, tooltip) => {
  if (tray && typeof tooltip === 'string') {
    tray.setToolTip(tooltip.slice(0, 127));
  }
});

ipcMain.on('show-native-notification', (_event, payload) => {
  if (payload && Notification.isSupported()) {
    new Notification({
      title: String(payload.title || '子午流注提醒'),
      body: String(payload.body || ''),
    }).show();
  }
});

ipcMain.on('minimize-to-tray', () => {
  enterCornerDockMode();
});

ipcMain.on('set-corner-dock-mode', (_event, enabled) => {
  if (enabled) {
    enterCornerDockMode();
  } else {
    exitCornerDockMode();
  }
});

ipcMain.on('set-corner-dock-hover', (_event, expanded) => {
  setCornerDockHover(expanded);
});

ipcMain.handle('get-desktop-status', () => {
  return getDesktopStatus();
});

ipcMain.handle('update-desktop-prefs', (_event, patch) => {
  desktopPrefs = sanitizePrefs({...desktopPrefs, ...(patch || {})});
  saveDesktopPrefs();
  applyLoginItemSettings();
  applyAlwaysOnTop();
  applyGlobalShortcut();
  broadcastDesktopStatus();
  return getDesktopStatus();
});

ipcMain.handle('check-for-updates', async (_event, override) => {
  return performUpdateCheck(override);
});

ipcMain.handle('download-update', async () => {
  return performDownloadUpdate();
});

ipcMain.on('quit-and-install-update', () => {
  quitAndInstallDownloadedUpdate();
});

ipcMain.on('open-external-url', (_event, url) => {
  if (typeof url === 'string' && isAllowedHttpUrl(url)) {
    void shell.openExternal(url);
  }
});

const gotTheLock = app.requestSingleInstanceLock();
if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (isCornerDocked) {
        exitCornerDockMode();
        return;
      }
      if (!mainWindow.isVisible()) mainWindow.show();
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    loadDesktopPrefs();
    applyLoginItemSettings();
    createWindow();
    createTray();
    applyGlobalShortcut();

    if (desktopPrefs.autoCheckUpdates && desktopPrefs.updateTarget) {
      setTimeout(() => {
        void performUpdateCheck();
      }, 6000);
    }
  });

  app.on('will-quit', () => {
    globalShortcut.unregisterAll();
  });

  app.on('before-quit', () => {
    isQuitting = true;
    saveWindowState();
  });
}
