// Partida automática longa no jogo de verdade, anotando memória e quadros.
// Precisa do servidor de desenvolvimento (`make dev`).
// Uso: SOAK_MINUTES=180 SOAK_SPEED=1 SOAK_SAMPLE_MINUTES=10 npm run soak
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from './chrome-sem-janela.ts';

const minutos = Number(process.env.SOAK_MINUTES ?? 180);
const velocidade = Number(process.env.SOAK_SPEED ?? 1);
const amostraEmMinutos = Number(process.env.SOAK_SAMPLE_MINUTES ?? 10);
const url = process.env.SOAK_URL ?? 'http://localhost:5280/?nolock&soak';

const AQUECIMENTO_DA_SONDAGEM_EM_MS = 5000;
const SONDAGEM_EM_MS = 15_000;

const navegador = await abrirNavegador(url);
try {
  for (let i = 0; i < 200 && !(await navegador.rodar('!!window.__jogo')); i++) await sleep(300);
  await navegador.rodar(`import('/testes/horas/robo-na-pagina.ts').then((driver) => {
    window.__driver = driver;
  })`);
  /** Quadros na cena fixa, para saber se o jogo ficou mais lento com as horas. */
  const sondar = async (rotulo: string): Promise<void> => {
    await navegador.rodar('window.__driver.mostrarCenaDaSondagem(window.__jogo)');
    await sleep(AQUECIMENTO_DA_SONDAGEM_EM_MS);
    await navegador.rodar('window.__desempenho.zerar()');
    await sleep(SONDAGEM_EM_MS);
    const relatorio = (await navegador.rodar('window.__desempenho.relatar()')) as Record<
      string,
      number
    >;
    console.log(`cena fixa ${rotulo}: ${relatorio.quadrosDaMedia?.toFixed(1)} fps`);
    await navegador.rodar('window.__driver.retomar()');
  };
  await navegador.rodar(
    `window.__soak = window.__driver.comecarEncharcar(window.__jogo, ${velocidade})`,
  );
  await sondar('no começo');
  console.log(
    'min | partida | camada | tempo de jogo | fps | 1% piores | heap MB | nós | geom | tex | programas',
  );
  for (let lugar = amostraEmMinutos; lugar <= minutos; lugar += amostraEmMinutos) {
    await navegador.rodar('window.__desempenho.zerar()');
    await sleep(amostraEmMinutos * 60_000);
    await navegador.enviar('HeapProfiler.collectGarbage');
    const amontoado = await navegador.enviar('Runtime.getHeapUsage');
    const amostra =
      (await navegador.rodar(`({ jogo: window.__soak(), desempenho: window.__desempenho.relatar(),
      nodes: document.getElementsByTagName('*').length })`)) as {
        jogo: { partidas: number; area: number; segundosJogados: number };
        desempenho: {
          quadrosDaMedia: number;
          quadrosBaixos: number;
          geometrias: number;
          textures: number;
        };
        nodes: number;
      };
    const { jogo, desempenho, nodes } = amostra;
    const megabytes = (Number(amontoado.usedSize) / 1024 / 1024).toFixed(1);
    console.log(
      [
        lugar,
        jogo.partidas,
        jogo.area,
        jogo.segundosJogados,
        desempenho.quadrosDaMedia.toFixed(0),
        desempenho.quadrosBaixos.toFixed(0),
        megabytes,
        nodes,
        desempenho.geometrias,
        desempenho.textures,
        await navegador.rodar('window.__programas?.() ?? 0'),
      ].join(' | '),
    );
  }
  await sondar('no fim');
  console.log(`erros: ${navegador.erros.length}`);
  for (const erro of navegador.erros.slice(0, 5)) console.log(erro);
  process.exitCode = navegador.erros.length ? 1 : 0;
} finally {
  navegador.fechar();
}
