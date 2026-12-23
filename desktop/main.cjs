// Janela de desenvolvimento: abre o jogo servido pelo Vite, que atualiza a cada mudança.
// O programa de PC de verdade (Steam) é o tópico 22 do roadmap e ainda não existe.
const { app, BrowserWindow } = require('electron');

const URL = process.env.DEV_URL ?? 'http://localhost:5280/';
const RETRY_MS = 1000;
const TITLE_DELAY_MS = 3000;

function load(window) {
  window.loadURL(URL).catch(() => setTimeout(() => load(window), RETRY_MS));
}

function showGpuInTitle(window) {
  const read = "window.__quality?.gpuName ?? ''";
  window.webContents.once('did-finish-load', () => {
    setTimeout(async () => {
      if (window.isDestroyed()) return;
      const name = await window.webContents.executeJavaScript(read).catch(() => '');
      window.setTitle(name ? `Bueiro (dev) · ${name}` : 'Bueiro (dev)');
    }, TITLE_DELAY_MS);
  });
}

app.whenReady().then(() => {
  const window = new BrowserWindow({
    width: 1600,
    height: 900,
    useContentSize: true,
    title: 'Bueiro (dev)',
    autoHideMenuBar: true,
    webPreferences: { backgroundThrottling: false },
  });
  window.webContents.on('page-title-updated', (event) => event.preventDefault());
  if (process.env.DEVTOOLS === '1') window.webContents.openDevTools({ mode: 'detach' });
  showGpuInTitle(window);
  load(window);
});

app.on('window-all-closed', () => app.quit());
