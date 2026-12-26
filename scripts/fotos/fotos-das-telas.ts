// Tira as fotos do menu, da ajuda e das capas da praça de verdade, no nível Alto, sem interface
// e sem ferramenta na mão. Uso: make fotos-ui [SO=menu,ajuda]
import { statSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';
import { comecarServidor, noWsl, rodarNoWindows } from '../comum/chrome-do-windows.ts';

const BASE = 'http://localhost:5280/?nolock&soak&camera=top&nivel=high';
const PARA_FORA = 'public/ui';
const DESIGN = 'art/design/telas/img';
const TENTATIVAS_DA_ABERTURA = 120;
const ASSENTAMENTO_EM_MS = 7000;
/** As que enchem a tela pesam mais: comprimidas demais, mancham. */
const BYTES_MAXIMOS = { full: 900_000, pequeno: 200_000 };

type Vetor = readonly [number, number, number];
interface Desenho {
  from: Vetor;
  to: Vetor;
  fov: number;
}
interface Foto {
  nome: string;
  largura: number;
  altura: number;
  desenho: Desenho;
  /** Quanto da praça já foi limpo (lixo e áreas). */
  porcentagem: number;
  /** `dirty`: todo o lodo; `clean`: nenhum; `lane`: uma faixa limpa; `as-is`: como a partida está. */
  lodo: 'dirty' | 'clean' | 'lane' | 'as-is';
  /** Só para os raros do design, que não vão para o jogo. */
  desenhoSo?: boolean;
}

/** Alto o bastante para o chão de perto, que é borrado, ficar fora do quadro. */
const MENU: Desenho = { from: [-16, 5.6, 22.5], to: [-9.5, 0.6, -6], fov: 58 };
const ALTO: Desenho = { from: [0, 34, 36], to: [0, 0, -4], fov: 52 };
const COBERTURA: Desenho = { from: [-13, 6, 23], to: [-3, 0, -3], fov: 60 };
const AJUDA = { largura: 720, altura: 430 };
/** Maior que a maioria das telas, para nunca esticar. */
const CHEIO = { largura: 2560, altura: 1440 };

const FOTOS: Foto[] = [
  { nome: 'menu-sujo', ...CHEIO, desenho: MENU, porcentagem: 34, lodo: 'dirty' },
  { nome: 'menu-limpo', ...CHEIO, desenho: MENU, porcentagem: 34, lodo: 'clean' },
  { nome: 'menu-pronto', ...CHEIO, desenho: MENU, porcentagem: 100, lodo: 'clean' },
  { nome: 'alto-sujo', ...CHEIO, desenho: ALTO, porcentagem: 0, lodo: 'dirty' },
  { nome: 'alto-limpo', ...CHEIO, desenho: ALTO, porcentagem: 100, lodo: 'clean' },
  { nome: 'capa-alta', ...CHEIO, desenho: COBERTURA, porcentagem: 20, lodo: 'lane' },
  {
    nome: 'capa-larga',
    largura: 1920,
    altura: 1080,
    desenho: COBERTURA,
    porcentagem: 20,
    lodo: 'lane',
    desenhoSo: true,
  },
  {
    nome: 'ajuda-1',
    ...AJUDA,
    desenho: { from: [-4.6, 3.2, 10.5], to: [-6, 0, 4], fov: 72 },
    porcentagem: 10,
    lodo: 'lane',
  },
  {
    nome: 'ajuda-2',
    ...AJUDA,
    desenho: { from: [0, 0, 0], to: [0, 0, 0], fov: 60 },
    porcentagem: 10,
    lodo: 'as-is',
  },
  {
    nome: 'ajuda-3',
    ...AJUDA,
    desenho: { from: [3.5, 2.4, 18.5], to: [0, 0.6, 13.5], fov: 62 },
    porcentagem: 60,
    lodo: 'clean',
  },
  {
    nome: 'ajuda-4',
    ...AJUDA,
    desenho: { from: [0, 0, 0], to: [0, 0, 0], fov: 60 },
    porcentagem: 80,
    lodo: 'clean',
  },
];

/** Roda dentro da página: monta a partida, põe a câmera e devolve a foto em WebP. */
const lancar = (foto: Foto) => `(async () => {
  const photo = ${JSON.stringify(foto)};
  const g = window.__jogo;
  const view = window.__desenho;
  const { pularPara } = await import('#regras/desenvolvimento/pular-para');
  const { criarEstadoInicial } = await import('#regras/partida/estado-inicial');
  const { recontar } = await import('#regras/lodo/grade-do-lodo');
  const state = criarEstadoInicial(1);
  pularPara(state, { limpoEmPorcentagem: photo.percent });
  // Uma faixa limpa do sul para o norte, levemente torta.
  if (photo.sludge === 'lane') {
    const { LODO } = await import('#configuracao/lodo/lodo');
    const { xDaCelula, zDaCelula } = await import('#regras/lodo/lodo-que-conta');
    for (let j = 0; j < LODO.gridSize; j++) for (let i = 0; i < LODO.gridSize; i++) {
      const middle = -6 - 0.12 * (zDaCelula(j) - 4);
      if (Math.abs(xDaCelula(i) - middle) < 1.4 && zDaCelula(j) < 24 && zDaCelula(j) > -9) {
        state.sludge.cells[j * LODO.gridSize + i] = 0;
      }
    }
    recontar(state.sludge);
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
    const { lodoDaPrevia } = await import('#desenho/lodo/lodo');
    lodoDaPrevia(photo.sludge === 'dirty');
  }
  // Nas de tela cheia, a sombra do prédio cortaria o chão sujo em dois, metade quase preta.
  if (photo.width > ${AJUDA.largura}) {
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
  for (let quality = ${foto.largura > AJUDA.largura ? 0.94 : 0.86}; quality > 0.3; quality -= 0.06) {
    data = canvas.toDataURL('image/webp', quality);
    if (data.length * 0.75 < ${foto.largura > AJUDA.largura ? BYTES_MAXIMOS.full : BYTES_MAXIMOS.pequeno}) break;
  }
  return data;
})()`;

type Pagina = Awaited<ReturnType<typeof abrirNavegador>>;

/** Uma página nova por foto: a câmera e o lodo não herdam nada da anterior. */
async function tirar(pagina: Pagina, foto: Foto): Promise<void> {
  await pagina.rodar('delete window.__desenho');
  await pagina.enviar('Page.navigate', { url: `${BASE}&foto=${foto.nome}` });
  for (let i = 0; i < TENTATIVAS_DA_ABERTURA && !(await pagina.rodar('!!window.__desenho')); i++)
    await sleep(300);
  await sleep(ASSENTAMENTO_EM_MS);
  const dados = await pagina.rodar(lancar(foto));
  if (typeof dados !== 'string') throw new Error(`${foto.nome}: ${JSON.stringify(dados)}`);
  const bytes = Buffer.from(dados.split(',')[1] ?? '', 'base64');
  const arquivos = [`${DESIGN}/${foto.nome}.webp`];
  if (!foto.desenhoSo) arquivos.push(`${PARA_FORA}/${foto.nome}.webp`);
  for (const arquivo of arquivos) writeFileSync(arquivo, bytes);
  console.log(foto.nome, `${Math.round(statSync(arquivos[0] ?? '').size / 1000)} KB`);
}

async function lancarTudo(): Promise<number> {
  const pagina = await abrirNavegador(BASE);
  const so = process.env.SO?.split(',');
  try {
    await pagina.enviar('Page.enable');
    await pagina.enviar('Emulation.setDeviceMetricsOverride', {
      width: 2560,
      height: 1440,
      deviceScaleFactor: 1,
      mobile: false,
    });
    for (const foto of FOTOS) {
      if (!so || so.some((nome) => foto.nome.startsWith(nome))) await tirar(pagina, foto);
    }
    console.log(`erros no console: ${pagina.erros.length}`, pagina.erros.slice(0, 3));
  } finally {
    pagina.fechar();
  }
  return 0;
}

const server = await comecarServidor();
const codigo = noWsl
  ? rodarNoWindows('scripts/fotos/fotos-das-telas.ts', '', ['SO'])
  : await lancarTudo();
server?.kill();
process.exit(codigo);
