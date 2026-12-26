// Troca de região 50 vezes: a cena e a memória no fim têm de ficar iguais às da 5ª troca.
// Uso: node scripts/medir/troca-de-regiao.ts
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';
import { comecarServidor, noWsl, rodarNoWindows } from '../comum/chrome-do-windows.ts';
import { PORTA_DO_JOGO } from '../comum/porta.ts';

const SWITCHES = 50;
const PRIMEIRO = 5;
const ORDEM = ['market', 'plaza', 'park', 'plaza'] as const;
const LIMITE_EM_SEGUNDOS = 1.5;
const MB_DO_LIMITE = 2;
const DESCANSO_EM_MS = 1200;

type Pagina = Awaited<ReturnType<typeof abrirNavegador>>;

/** Dispara a troca e conta até a região nova já ter sido desenhada. */
const TROCAR = (regiao: string): string => `new Promise((done) => {
  const start = performance.now();
  window.__irParaRegiao('${regiao}');
  const look = () => window.__jogo.estado.regiao === '${regiao}'
    ? requestAnimationFrame(() => requestAnimationFrame(() => done((performance.now() - start) / 1000)))
    : requestAnimationFrame(look);
  look();
})`;

async function weigh(pagina: Pagina) {
  for (let i = 0; i < 3; i++) await pagina.enviar('HeapProfiler.collectGarbage');
  const amontoado = await pagina.enviar('Runtime.getHeapUsage');
  const visto = (await pagina.rodar('window.__desempenho.relatar()')) as {
    geometrias: number;
    textures: number;
  };
  const megabytes = Number(amontoado.usedSize) / 1024 / 1024;
  return { megabytes, geometrias: visto.geometrias, textures: visto.textures };
}

type Peso = Awaited<ReturnType<typeof weigh>>;

function julgar(antes: Peso, depois: Peso, pior: number): void {
  const crescido = depois.megabytes - antes.megabytes;
  console.log('troca | geometrias | texturas | memória MB');
  for (const [nome, w] of [
    [`${PRIMEIRO}ª`, antes],
    [`${SWITCHES - 1}ª`, depois],
  ] as const)
    console.log(`${nome} | ${w.geometrias} | ${w.textures} | ${w.megabytes.toFixed(1)}`);
  const mesmo = antes.geometrias === depois.geometrias && antes.textures === depois.textures;
  console.log(`memória a mais: ${crescido.toFixed(2)} MB (até ${MB_DO_LIMITE})`);
  console.log(`troca mais lenta: ${pior.toFixed(2)} s (até ${LIMITE_EM_SEGUNDOS})`);
  console.log(mesmo && crescido <= MB_DO_LIMITE && pior <= LIMITE_EM_SEGUNDOS ? 'DENTRO' : 'FORA');
}

async function rodarAqui(): Promise<void> {
  const pagina = await abrirNavegador(
    `http://localhost:${PORTA_DO_JOGO}/?nolock&soak&tela=PartidaParque`,
  );
  try {
    for (let i = 0; i < 300 && !(await pagina.rodar('!!window.__irParaRegiao')); i++)
      await sleep(300);
    await sleep(3000);
    await pagina.rodar(TROCAR('plaza'));
    await sleep(DESCANSO_EM_MS);
    const segundos: number[] = [];
    const weights: Peso[] = [];
    // Pesa sempre na mesma região: a 5ª e a 49ª da ordem caem na feira.
    for (let n = 1; n <= SWITCHES; n++) {
      segundos.push(Number(await pagina.rodar(TROCAR(ORDEM[(n - 1) % ORDEM.length] ?? 'plaza'))));
      await sleep(DESCANSO_EM_MS);
      if (n === PRIMEIRO || n === SWITCHES - 1) weights.push(await weigh(pagina));
    }
    const [antes, depois] = weights;
    if (antes && depois) julgar(antes, depois, Math.max(...segundos));
    console.log(`trocas: ${segundos.length}; erros no console: ${pagina.erros.length}`);
  } finally {
    pagina.fechar();
  }
}

const servidor = await comecarServidor();
try {
  if (noWsl) process.exitCode = rodarNoWindows('scripts/medir/troca-de-regiao.ts', '', []);
  else await rodarAqui();
} finally {
  servidor?.kill();
}
