// A janela do jogo no PC. Em desenvolvimento abre o que o Vite serve, que atualiza a cada mudança;
// no pacote pronto (`make pacote-linux`) abre os arquivos que vêm junto, em `dist/`.
const fs = require('node:fs');
const path = require('node:path');
const { pathToFileURL } = require('node:url');
const { app, BrowserWindow, net, protocol } = require('electron');

// Endereço próprio em vez de `file://`: com ele o jogo lê os arquivos e salva como num site.
const SCHEME = 'jogo';
const GAME_FOLDER = path.join(__dirname, '..', 'dist');
const START_URL = app.isPackaged
  ? `${SCHEME}://app/index.html`
  : (process.env.DEV_URL ?? 'http://localhost:5280/');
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
protocol.registerSchemesAsPrivileged([
  { scheme: SCHEME, privileges: { standard: true, secure: true, supportFetchAPI: true } },
]);

/** Entrega um arquivo do jogo, e nada de fora da pasta dele. */
function serveGame() {
  protocol.handle(SCHEME, (request) => {
    const file = path.normalize(
      path.join(GAME_FOLDER, decodeURIComponent(new URL(request.url).pathname)),
    );
    if (!file.startsWith(GAME_FOLDER + path.sep) || !fs.existsSync(file)) {
      console.error('Arquivo não encontrado no pacote:', request.url);
      return new Response(null, { status: 404 });
    }
    return net.fetch(pathToFileURL(file).toString());
  });
}
app.setAppUserModelId(APP_ID);

function load(window) {
  window.loadURL(START_URL).catch(() => setTimeout(() => load(window), RETRY_MS));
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
  if (app.isPackaged) serveGame();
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
  if (!app.isPackaged) showGpuInTitle(window);
  load(window);
});

app.on('window-all-closed', () => app.quit());
