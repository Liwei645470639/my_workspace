const {contextBridge, ipcRenderer} = require('electron');

contextBridge.exposeInMainWorld('meridianDesktop', {
  updateTrayInfo: (tooltip) => ipcRenderer.send('update-tray-info', tooltip),
  showNativeNotification: (title, body) =>
    ipcRenderer.send('show-native-notification', {title, body}),
  minimizeToTray: () => ipcRenderer.send('minimize-to-tray'),
  setCornerDockMode: (enabled) =>
    ipcRenderer.send('set-corner-dock-mode', Boolean(enabled)),
  setCornerDockHover: (expanded) =>
    ipcRenderer.send('set-corner-dock-hover', Boolean(expanded)),
  onEnterCornerDock: (cb) => {
    const fn = () => cb();
    ipcRenderer.on('enter-corner-dock', fn);
    return () => ipcRenderer.removeListener('enter-corner-dock', fn);
  },
  onRestoreFromDock: (cb) => {
    const fn = () => cb();
    ipcRenderer.on('restore-from-dock', fn);
    return () => ipcRenderer.removeListener('restore-from-dock', fn);
  },
  getDesktopStatus: () => ipcRenderer.invoke('get-desktop-status'),
  updateDesktopPrefs: (patch) => ipcRenderer.invoke('update-desktop-prefs', patch),
  checkForUpdates: (override) => ipcRenderer.invoke('check-for-updates', override),
  downloadUpdate: () => ipcRenderer.invoke('download-update'),
  quitAndInstallUpdate: () => ipcRenderer.send('quit-and-install-update'),
  openExternalUrl: (url) => ipcRenderer.send('open-external-url', url),
  onUpdateState: (cb) => {
    const fn = (_event, state) => cb(state);
    ipcRenderer.on('update-state', fn);
    return () => ipcRenderer.removeListener('update-state', fn);
  },
  onDesktopStatusChange: (cb) => {
    const fn = (_event, status) => cb(status);
    ipcRenderer.on('desktop-status-change', fn);
    return () => ipcRenderer.removeListener('desktop-status-change', fn);
  },
  onOpenDesktopUpdates: (cb) => {
    const fn = () => cb();
    ipcRenderer.on('open-desktop-updates', fn);
    return () => ipcRenderer.removeListener('open-desktop-updates', fn);
  },
});
