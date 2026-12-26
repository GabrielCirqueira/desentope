// Tira as fotos do menu, da ajuda e das capas da praça de verdade, no nível Alto, sem interface
// e sem ferramenta na mão. Uso: make fotos-ui [SO=menu,ajuda]
import { statSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { openBrowser } from '../../testes/horas/chrome-sem-janela.ts';
import { onWsl, runOnWindows, startServer } from '../comum/chrome-do-windows.ts';

const BASE = 'http://localhost:5280/?nolock&soak&camera=top&nivel=high';
const OUT = 'public/ui';
const DESIGN = 'art/design/telas/img';
const BOOT_ATTEMPTS = 120;
const SETTLE_MS = 7000;
/** As que enchem a tela pesam mais: comprimidas demais, mancham (M30). */
const MAX_BYTES = { full: 900_000, small: 200_000 };

type Vec = readonly [number, number, number];
interface View {
  from: Vec;
  to: Vec;
  fov: number;
}
interface Photo {
  name: string;
  width: number;
  height: number;
  view: View;
  /** Quanto da praça já foi limpo (lixo e áreas). */
  percent: number;
  /** `dirty`: todo o lodo; `clean`: nenhum; `lane`: uma faixa limpa; `as-is`: como a partida está. */
  sludge: 'dirty' | 'clean' | 'lane' | 'as-is';
  /** Só para os raros do design, que não vão para o jogo. */
  designOnly?: boolean;
}

/** Alto o bastante para o chão de perto, que é borrado, ficar fora do quadro. */
const MENU: View = { from: [-16, 5.6, 22.5], to: [-9.5, 0.6, -6], fov: 58 };
const HIGH: View = { from: [0, 34, 36], to: [0, 0, -4], fov: 52 };
const COVER: View = { from: [-13, 6, 23], to: [-3, 0, -3], fov: 60 };
const HELP = { width: 720, height: 430 };
/** Maior que a maioria das telas, para nunca esticar. */
const FULL = { width: 2560, height: 1440 };

const PHOTOS: Photo[] = [
  { name: 'menu-sujo', ...FULL, view: MENU, percent: 34, sludge: 'dirty' },
  { name: 'menu-limpo', ...FULL, view: MENU, percent: 34, sludge: 'clean' },
  { name: 'menu-pronto', ...FULL, view: MENU, percent: 100, sludge: 'clean' },
  { name: 'alto-sujo', ...FULL, view: HIGH, percent: 0, sludge: 'dirty' },
  { name: 'alto-limpo', ...FULL, view: HIGH, percent: 100, sludge: 'clean' },
  { name: 'capa-alta', ...FULL, view: COVER, percent: 20, sludge: 'lane' },
  {
    name: 'capa-larga',
    width: 1920,
    height: 1080,
    view: COVER,
    percent: 20,
    sludge: 'lane',
    designOnly: true,
  },
  {
    name: 'ajuda-1',
    ...HELP,
    view: { from: [-4.6, 3.2, 10.5], to: [-6, 0, 4], fov: 72 },
    percent: 10,
    sludge: 'lane',
  },
  {
    name: 'ajuda-2',
    ...HELP,
    view: { from: [0, 0, 0], to: [0, 0, 0], fov: 60 },
    percent: 10,
    sludge: 'as-is',
  },
  {
    name: 'ajuda-3',
    ...HELP,
    view: { from: [3.5, 2.4, 18.5], to: [0, 0.6, 13.5], fov: 62 },
    percent: 60,
    sludge: 'clean',
  },
  {
    name: 'ajuda-4',
    ...HELP,
    view: { from: [0, 0, 0], to: [0, 0, 0], fov: 60 },
    percent: 80,
    sludge: 'clean',
  },
];

/** Roda dentro da página: monta a partida, põe a câmera e devolve a foto em WebP. */
const shoot = (photo: Photo) => `(async () => {
  const photo = ${JSON.stringify(photo)};
  const g = window.__game;
  const view = window.__view;
  const { jumpTo } = await import('#regras/desenvolvimento/pular-para');
  const { createInitialState } = await import('#regras/partida/estado');
  const { recount } = await import('#regras/lodo/lodo');
  const state = createInitialState(1);
  jumpTo(state, { cleanPercent: photo.percent });
  // Uma faixa limpa do sul para o norte, levemente torta.
  if (photo.sludge === 'lane') {
    const { SLUDGE } = await import('#configuracao/lodo/lodo');
    const { cellX, cellZ } = await import('#regras/lodo/lodo-que-conta');
    for (let j = 0; j < SLUDGE.gridSize; j++) for (let i = 0; i < SLUDGE.gridSize; i++) {
      const middle = -6 - 0.12 * (cellZ(j) - 4);
      if (Math.abs(cellX(i) - middle) < 1.4 && cellZ(j) < 24 && cellZ(j) > -9) {
        state.sludge.cells[j * SLUDGE.gridSize + i] = 0;
      }
    }
    recount(state.sludge);
    state.sludge.version += 1000;
  }
  view.setToolVisible(false);
  view.setToolVisible = () => {};
  g.load(state);
  await new Promise((done) => setTimeout(done, 2500));
  // Sem alvo pedido, a câmera vai até o primeiro monte (ajuda 2) ou ralo (ajuda 4).
  let { from, to } = photo.view;
  const kind = { 'ajuda-2': 'pile', 'ajuda-4': 'drain' }[photo.name];
  if (kind) {
    const t = g.state.targets.find((x) => x.kind === kind && x.piecesLeft > 0);
    const back = kind === 'pile' ? 3 : 2.4;
    from = [t.x + 0.8, t.y + 2, t.z + back];
    to = [t.x, t.y + (kind === 'pile' ? 0.4 : 0), t.z];
  }
  const camera = view.camera;
  camera.position.set(...from);
  camera.lookAt(...to);
  camera.fov = photo.view.fov;
  camera.updateProjectionMatrix();
  // De alto, a névoa lavaria a foto.
  const fog = view.scene.fog;
  if (from[1] > 20 && fog) Object.assign(fog, { near: 1e4, far: 2e4 });
  if (photo.sludge === 'dirty' || photo.sludge === 'clean') {
    const { previewSludge } = await import('#desenho/lodo/lodo');
    previewSludge(photo.sludge === 'dirty');
  }
  // Nas de tela cheia, a sombra do prédio cortaria o chão sujo em dois, metade quase preta.
  if (photo.width > ${HELP.width}) {
    view.scene.traverse((item) => {
      if (item.isDirectionalLight) item.castShadow = false;
    });
  }
  await new Promise((done) => setTimeout(done, 1500));
  view.render();
  // Lido na mesma tarefa do desenho: depois dela a placa pode apagar a tela.
  const source = document.querySelector('#app canvas');
  const canvas = document.createElement('canvas');
  canvas.width = photo.width;
  canvas.height = photo.height;
  const scale = Math.max(photo.width / source.width, photo.height / source.height);
  const width = source.width * scale;
  const height = source.height * scale;
  canvas.getContext('2d').drawImage(
    source, (photo.width - width) / 2, (photo.height - height) / 2, width, height);
  let data = '';
  for (let quality = ${photo.width > HELP.width ? 0.94 : 0.86}; quality > 0.3; quality -= 0.06) {
    data = canvas.toDataURL('image/webp', quality);
    if (data.length * 0.75 < ${photo.width > HELP.width ? MAX_BYTES.full : MAX_BYTES.small}) break;
  }
  return data;
})()`;

type Page = Awaited<ReturnType<typeof openBrowser>>;

/** Uma página nova por foto: a câmera e o lodo não herdam nada da anterior. */
async function take(page: Page, photo: Photo): Promise<void> {
  await page.run('delete window.__view');
  await page.send('Page.navigate', { url: `${BASE}&foto=${photo.name}` });
  for (let i = 0; i < BOOT_ATTEMPTS && !(await page.run('!!window.__view')); i++) await sleep(300);
  await sleep(SETTLE_MS);
  const data = await page.run(shoot(photo));
  if (typeof data !== 'string') throw new Error(`${photo.name}: ${JSON.stringify(data)}`);
  const bytes = Buffer.from(data.split(',')[1] ?? '', 'base64');
  const files = [`${DESIGN}/${photo.name}.webp`];
  if (!photo.designOnly) files.push(`${OUT}/${photo.name}.webp`);
  for (const file of files) writeFileSync(file, bytes);
  console.log(photo.name, `${Math.round(statSync(files[0] ?? '').size / 1000)} KB`);
}

async function shootAll(): Promise<number> {
  const page = await openBrowser(BASE);
  const only = process.env.SO?.split(',');
  try {
    await page.send('Page.enable');
    await page.send('Emulation.setDeviceMetricsOverride', {
      ...{ width: 2560, height: 1440 },
      deviceScaleFactor: 1,
      mobile: false,
    });
    for (const photo of PHOTOS) {
      if (!only || only.some((name) => photo.name.startsWith(name))) await take(page, photo);
    }
    console.log(`erros no console: ${page.errors.length}`, page.errors.slice(0, 3));
  } finally {
    page.close();
  }
  return 0;
}

const server = await startServer();
const code = onWsl
  ? runOnWindows('scripts/fotos/fotos-das-telas.ts', '', ['SO'])
  : await shootAll();
server?.kill();
process.exit(code);
