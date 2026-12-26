// Fotografa o jogo num Chrome sem janela e põe cada tela ao lado da foto do desejado.
// Uso: make comparar [T=HudMonte,Pausa] [O=121]   (jogo à esquerda, desejado à direita)
import { type ChildProcess, execFileSync, spawn } from 'node:child_process';
import { existsSync, mkdirSync, readdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';

const BASE = 'http://localhost:5280/?nolock&soak';
const PASTA_DAS_TELAS_DESENHADAS = 'art/design/fotos';
const PARA_FORA = `docs/historico/progresso/fotos/lote-7/${process.env.O || 'comparar'}`;
const TENTATIVAS_DA_ABERTURA = 120;
const ASSENTAMENTO_EM_MS = 3000;
/** Folhas de referência: não são telas do jogo. */
const PULAR = /^(Capa|Compartilhar|Heroi|Logo|Pecas|Textos|HudMapa|HudPecas|HudTextos)/;

const nomes = process.env.T
  ? process.env.T.split(',')
  : readdirSync(PASTA_DAS_TELAS_DESENHADAS)
      .map((arquivo) => arquivo.replace('.jpg', ''))
      .filter((nome) => !PULAR.test(nome));

const servidorEstaDePe = (): Promise<boolean> =>
  fetch(BASE).then(
    () => true,
    () => false,
  );

mkdirSync(PARA_FORA, { recursive: true });
// O Vite direto, sem o npm no meio: assim encerrar o processo encerra o servidor.
const servidor: ChildProcess | null = (await servidorEstaDePe())
  ? null
  : spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { stdio: 'ignore' });
for (let i = 0; i < TENTATIVAS_DA_ABERTURA && !(await servidorEstaDePe()); i++) await sleep(500);
const pagina = await abrirNavegador(BASE);
try {
  await pagina.enviar('Page.enable');
  const tamanho = { width: 1600, height: 900, deviceScaleFactor: 1, mobile: false };
  await pagina.enviar('Emulation.setDeviceMetricsOverride', tamanho);
  for (const nome of nomes) {
    await pagina.rodar('delete window.__pronto');
    await pagina.enviar('Page.navigate', { url: `${BASE}&tela=${nome}` });
    for (let i = 0; i < TENTATIVAS_DA_ABERTURA && !(await pagina.rodar('!!window.__pronto')); i++)
      await sleep(300);
    await sleep(ASSENTAMENTO_EM_MS);
    const reply = (await pagina.enviar('Page.captureScreenshot', { format: 'png' })) as {
      data: string;
    };
    const foto = `/tmp/comparar-${process.pid}.png`;
    writeFileSync(foto, Buffer.from(reply.data, 'base64'));
    // Sem foto no desejado, sai só o jogo, no mesmo tamanho.
    const desejado = `${PASTA_DAS_TELAS_DESENHADAS}/${nome}.jpg`;
    const paired = existsSync(desejado);
    const filtro = paired
      ? '[0]scale=800:450,pad=806:450:0:0:red[a];[1]scale=800:450[b];[a][b]hstack,format=yuvj420p'
      : 'scale=800:450,format=yuvj420p';
    const entradas = paired ? ['-i', foto, '-i', desejado] : ['-i', foto];
    const saida = ['-filter_complex', filtro, '-q:v', '4', `${PARA_FORA}/${nome}.jpg`];
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', ...entradas, ...saida]);
    console.log(nome);
  }
  const images = readdirSync(PARA_FORA)
    .filter((arquivo) => arquivo.endsWith('.jpg'))
    .map((arquivo) => `<figure><img src="${arquivo}"><figcaption>${arquivo}</figcaption></figure>`);
  const estilo =
    'body{background:#111;color:#ddd;font:14px sans-serif}figure{margin:0 0 18px}img{max-width:100%}';
  writeFileSync(
    `${PARA_FORA}/index.html`,
    `<meta charset="utf-8"><style>${estilo}</style><p>Esquerda: jogo. Direita: desejado.</p>${images.join('\n')}`,
  );
  console.log(`erros no console: ${pagina.erros.length}`, pagina.erros.slice(0, 3));
} finally {
  pagina.fechar();
  servidor?.kill();
}
