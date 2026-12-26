// Fotografa os momentos do jogo num Chrome sem janela e monta uma página com tudo.
// Uso: make momentos [T=101] [SO=monte,ralo]   (sobe o servidor se ele não estiver no ar)
import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
import { mkdirSync, mkdtempSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';

const BASE = 'http://localhost:5280/?nolock&soak';
const PARA_FORA = `docs/historico/progresso/fotos/lote-6/${process.argv[2] || '101'}`;
const SO = process.env.SO ? process.env.SO.split(',') : undefined;
const TENTATIVAS_DA_ABERTURA = 120;
const ASSENTAMENTO_EM_MS = 6000;
type Pagina = Awaited<ReturnType<typeof abrirNavegador>>;

/**
 * Segura o botão em todo passo das regras. Mandar de fora não serve: com o desenho lento cada
 * quadro roda vários passos, e só um receberia o comando.
 */
const segurarBotao = (cada = '') => `const step = g.passo;
  g.passo = (dt) => { ${cada} g.enviar({ type: 'usar' }); step(dt); };`;

/** Põe a pessoa a `back` metros do alvo, mirando o centro dele, e segura o botão. */
const seguradaEm = (tipo: string, fundo: number, centroEmMetros: number) => `(() => {
  const g = window.__jogo;
  const t = g.estado.alvos.find((x) => x.tipo === '${tipo}' && x.area === 0 && x.pecasRestantes > 0);
  const p = { x: t.x, y: t.y, z: t.z + ${fundo}, giro: 0,
    inclinacao: Math.atan2(${centroEmMetros} - 1.6, ${fundo}) };
  Object.assign(g.estado.jogador, p); Object.assign(g.estado.jogadorAnterior, p);
  ${segurarBotao()}
  return t.indice;
})()`;

interface Momento {
  nome: string;
  consulta: string;
  /** Roda uma vez, antes da primeira foto. */
  script?: string;
  /** Roda antes de cada foto, a partir da segunda. */
  entre?: string;
  fotos?: number;
  intervaloEmMs?: number;
  /** Grava um vídeo com estes segundos, em vez de fotos soltas. */
  videoEmSegundos?: number;
}

/** Anda para o norte limpando e vira de um lado para o outro, para se ver o peso da ferramenta. */
const caminhadaELimpeza = `(() => {
  const g = window.__jogo;
  let t = 0;
  // Em volta do ralo da primeira área, onde o lodo é fino.
  const d = g.state.targets.find((x) => x.kind === 'drain' && x.area === 0);
  ${segurarBotao(`t += dt;
    const p = { x: d.x + 4 + Math.sin(t * 0.9) * 1.5, z: d.z + 6 - t * 1.1,
      giro: Math.sin(t * 1.9) * 0.4, inclinacao: -0.6 };
    Object.assign(g.estado.jogador, p); Object.assign(g.estado.jogadorAnterior, p);`)}
})()`;

const gestos: Momento[] = [0, 1, 3, 5, 7, 9].map((nivel) => ({
  nome: `gesto-${nivel}`,
  consulta: `tamanho=${nivel}&forca=5`,
  script: caminhadaELimpeza,
  videoEmSegundos: 10,
}));

const limpo = [0, 25, 50, 75, 100].flatMap((porcentagem): Momento[] => [
  { nome: `limpo-${porcentagem}-partida`, consulta: `limpo=${porcentagem}` },
  { nome: `limpo-${porcentagem}-alto`, consulta: `limpo=${porcentagem}&camera=top` },
]);

const MOMENTOS: Momento[] = [
  ...limpo,
  ...gestos,
  {
    nome: 'monte',
    consulta: 'forca=5',
    script: seguradaEm('pile', 2.2, 0.6),
    fotos: 8,
    intervaloEmMs: 450,
  },
  {
    nome: 'grande',
    consulta: 'forca=7',
    script: seguradaEm('big', 2.2, 0.6),
    fotos: 6,
    intervaloEmMs: 700,
  },
  {
    nome: 'ralo',
    consulta: 'areas=0.99&forca=4',
    script: seguradaEm('drain', 2.2, 0.05),
    fotos: 8,
    intervaloEmMs: 300,
  },
  {
    nome: 'ferramenta',
    consulta: 'dinheiro=900000',
    entre: "window.__jogo.fazer({ type: 'comprarMelhoria', melhoria: 'size' })",
    fotos: 10,
    intervaloEmMs: 1500,
  },
];

async function screenshot(pagina: Pagina, arquivo: string): Promise<void> {
  const reply = (await pagina.enviar('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 80,
  })) as {
    data: string;
  };
  writeFileSync(arquivo, Buffer.from(reply.data, 'base64'));
}

/** Fotos em sequência, no ritmo que der, juntadas pelo ffmpeg no mesmo tempo real. */
async function registrar(pagina: Pagina, nome: string, segundos: number): Promise<void> {
  const pasta = mkdtempSync(join(tmpdir(), 'video-'));
  const comeco = Date.now();
  let quadros = 0;
  while (Date.now() - comeco < segundos * 1000) {
    await screenshot(pagina, join(pasta, `${String(quadros++).padStart(4, '0')}.jpg`));
  }
  const taxa = String((quadros / (Date.now() - comeco)) * 1000);
  const entrada = ['-y', '-loglevel', 'error', '-framerate', taxa, '-i', join(pasta, '%04d.jpg')];
  execFileSync('ffmpeg', [...entrada, '-pix_fmt', 'yuv420p', `${PARA_FORA}/${nome}.mp4`]);
  // A foto do meio fica ao lado, para olhar sem abrir o vídeo.
  execFileSync('cp', [
    join(pasta, `${String(quadros >> 1).padStart(4, '0')}.jpg`),
    `${PARA_FORA}/${nome}.jpg`,
  ]);
  rmSync(pasta, { recursive: true, force: true });
}

async function fotografar(pagina: Pagina, momento: Momento): Promise<void> {
  await pagina.rodar('delete window.__jogo');
  await pagina.enviar('Page.navigate', { url: `${BASE}&${momento.consulta}` });
  for (let i = 0; i < TENTATIVAS_DA_ABERTURA && !(await pagina.rodar('!!window.__jogo')); i++)
    await sleep(300);
  await sleep(ASSENTAMENTO_EM_MS);
  if (momento.script) await pagina.rodar(momento.script);
  if (momento.videoEmSegundos) return registrar(pagina, momento.nome, momento.videoEmSegundos);
  const fotos = momento.fotos ?? 1;
  for (let i = 0; i < fotos; i++) {
    if (i > 0 && momento.entre) await pagina.rodar(momento.entre);
    if (i > 0 || momento.script) await sleep(momento.intervaloEmMs ?? 0);
    const suffix = fotos > 1 ? `-${String(i + 1).padStart(2, '0')}` : '';
    await screenshot(pagina, `${PARA_FORA}/${momento.nome}${suffix}.jpg`);
  }
}

function escreverGaleria(): void {
  const images = readdirSync(PARA_FORA)
    .filter((arquivo) => arquivo.endsWith('.jpg') || arquivo.endsWith('.mp4'))
    .sort((a, b) => a.localeCompare(b, 'pt-BR', { numeric: true }))
    .map(
      (arquivo) =>
        `<figure><img src="${arquivo}" loading="lazy"><figcaption>${arquivo}</figcaption></figure>`,
    );
  const estilo =
    'body{background:#111;color:#ddd;font:14px sans-serif;display:flex;flex-wrap:wrap;gap:8px}figure{margin:0;width:420px}img,video{width:100%}';
  writeFileSync(
    `${PARA_FORA}/index.html`,
    `<meta charset="utf-8"><style>${estilo}</style>${images.join('\n')}`,
  );
}

const servidorEstaDePe = (): Promise<boolean> =>
  fetch(BASE).then(
    () => true,
    () => false,
  );

mkdirSync(PARA_FORA, { recursive: true });
const servidor: ChildProcess | null = (await servidorEstaDePe())
  ? null
  : spawn('npm', ['run', 'dev'], { stdio: 'ignore', detached: true });
for (let i = 0; i < TENTATIVAS_DA_ABERTURA && !(await servidorEstaDePe()); i++) await sleep(500);
const pagina = await abrirNavegador(BASE);
try {
  await pagina.enviar('Page.enable');
  await pagina.enviar('Emulation.setDeviceMetricsOverride', {
    width: 1280,
    height: 720,
    deviceScaleFactor: 1,
    mobile: false,
  });
  for (const momento of MOMENTOS) {
    if (SO && !SO.some((nome) => momento.nome.startsWith(nome))) continue;
    await fotografar(pagina, momento);
    console.log(momento.nome);
  }
  escreverGaleria();
  console.log(`erros no console: ${pagina.erros.length}`, pagina.erros.slice(0, 3));
} finally {
  pagina.fechar();
  if (servidor?.pid) process.kill(-servidor.pid);
}
