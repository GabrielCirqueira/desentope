// Janela de desenvolvimento: abre o jogo servido pelo Vite, que atualiza a cada mudança.
// O programa de PC de verdade (Steam) é o tópico 22 do roadmap e ainda não existe.
const fs = require('node:fs');
const path = require('node:path');
const { app, BrowserWindow } = require('electron');

const URL = process.env.DEV_URL ?? 'http://localhost:5280/';
const RETRY_MS = 1000;
const TITLE_DELAY_MS = 3000;
const TITLE = 'Simulador de Gari';
// Sem nome de estúdio ainda, o Windows agrupa a janela por este. Ver docs/loja/METADADOS.md.
const APP_ID = 'simulador-de-gari';
const ICON = path.join(__dirname, 'icons', process.platform === 'win32' ? 'icon.ico' : 'icon.png');
// A pasta da partida é fixa: trocar o nome do programa nunca mais muda o lugar dela.
const SAVE_FOLDER = 'simulador-de-gari';

/** Na primeira vez, traz a partida da pasta antiga, que fica onde está. */
function useSaveFolder() {
  const old = app.getPath('userData');
  const folder = path.join(app.getPath('appData'), SAVE_FOLDER);
  if (old === folder) return;
  if (!fs.existsSync(folder) && fs.existsSync(old)) {
    try {
      // Os arquivos "Singleton" são travas de um programa aberto, não dados.
      const filter = (file) => !path.basename(file).startsWith('Singleton');
      fs.cpSync(old, folder, { recursive: true, filter });
    } catch (error) {
      // Cópia pela metade esconderia a partida: apaga e segue na pasta antiga.
      console.error('Não deu para copiar a partida para a pasta nova', error);
      fs.rmSync(folder, { recursive: true, force: true });
      return;
    }
  }
  app.setPath('userData', folder);
}

useSaveFolder();
app.setAppUserModelId(APP_ID);

function load(window) {
  window.loadURL(URL).catch(() => setTimeout(() => load(window), RETRY_MS));
}

function showGpuInTitle(window) {
  const read = "window.__quality?.gpuName ?? ''";
  window.webContents.once('did-finish-load', () => {
    setTimeout(async () => {
      if (window.isDestroyed()) return;
      const name = await window.webContents.executeJavaScript(read).catch(() => '');
      window.setTitle(name ? `${TITLE} · ${name}` : TITLE);
    }, TITLE_DELAY_MS);
  });
}

app.whenReady().then(() => {
  const window = new BrowserWindow({
    width: 1600,
    height: 900,
    useContentSize: true,
    title: TITLE,
    icon: ICON,
    backgroundColor: '#3B2413',
    show: false,
    autoHideMenuBar: true,
    webPreferences: { backgroundThrottling: false },
  });
  window.once('ready-to-show', () => window.show());
  window.webContents.on('page-title-updated', (event) => event.preventDefault());
  if (process.env.DEVTOOLS === '1') window.webContents.openDevTools({ mode: 'detach' });
  showGpuInTitle(window);
  load(window);
});

app.on('window-all-closed', () => app.quit());
