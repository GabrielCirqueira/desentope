// Quatro horas de jogo aceleradas: a memória da última hora tem de ficar perto da segunda.
// Uso: node scripts/medir/horas.ts
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';
import { comecarServidor, noWsl, rodarNoWindows } from '../comum/chrome-do-windows.ts';
import { PORTA_DO_JOGO } from '../comum/porta.ts';

const HORAS = 4;
const MINUTOS = 10;
const POR_HORA = 60 / MINUTOS;
const PARTE_DO_LIMITE = 0.05;
/** A mesma ordem em todas as horas pares: a segunda e a quarta passam pelos mesmos lugares. */
const ORDEM = ['market', 'plaza', 'park', 'plaza'] as const;
/** Partida nova no começo da primeira e da terceira hora: a segunda e a quarta se comparam. */
const INTERVALO_FRESCO = POR_HORA * 2;
const CORTINA_EM_MS = 1800;

const media = (lista: number[]): number => lista.reduce((soma, v) => soma + v, 0) / lista.length;

/** A memória da última hora contra a da segunda. */
function dizerSeCresceu(memorias: number[]): void {
  const segundo = media(memorias.slice(POR_HORA, POR_HORA * 2));
  const ultimo = media(memorias.slice(-POR_HORA));
  const crescido = ultimo / segundo - 1;
  console.log(
    `segunda hora: ${segundo.toFixed(1)} MB; última: ${ultimo.toFixed(1)} MB (${(crescido * 100).toFixed(1)}%, até ${PARTE_DO_LIMITE * 100}%)`,
  );
  console.log(crescido <= PARTE_DO_LIMITE ? 'DENTRO' : 'FORA');
}

async function rodarAqui(): Promise<void> {
  const pagina = await abrirNavegador(
    `http://localhost:${PORTA_DO_JOGO}/?nolock&soak&tela=PartidaPraca`,
  );
  const comecado = Date.now();
  try {
    for (let i = 0; i < 300 && !(await pagina.rodar('!!window.__irParaRegiao')); i++)
      await sleep(300);
    await sleep(2000);
    await pagina.rodar(
      "import('/testes/horas/horas-na-pagina.ts').then((m) => { window.__horas = m.criarHoras(window.__jogo); })",
    );
    const memorias: number[] = [];
    console.log('hora de jogo | região | alvos que faltam | memória MB | geometrias | texturas');
    for (let n = 0; n < HORAS * POR_HORA; n++) {
      if (n % INTERVALO_FRESCO === 0) await pagina.rodar('window.__horas.fresco()');
      const visto = (await pagina.rodar(`window.__horas.tocar(${MINUTOS * 60})`)) as {
        regiao: string;
        restante: number;
      };
      await pagina.rodar('window.__horas.reabrir()');
      for (let i = 0; i < 3; i++) await pagina.enviar('HeapProfiler.collectGarbage');
      const { usedSize: tamanhoUsado } = await pagina.enviar('Runtime.getHeapUsage');
      const desempenho = (await pagina.rodar('window.__desempenho.relatar()')) as Record<
        string,
        number
      >;
      await pagina.rodar('window.__desempenho.zerar()');
      const amontoado = Number(tamanhoUsado) / 1024 / 1024;
      memorias.push(amontoado);
      const relogio = `${Math.floor(((n + 1) * MINUTOS) / 60)}h${String(((n + 1) * MINUTOS) % 60).padStart(2, '0')}`;
      console.log(
        [
          relogio,
          visto.regiao,
          visto.restante,
          amontoado.toFixed(1),
          desempenho.geometrias,
          desempenho.textures,
        ].join(' | '),
      );
      await pagina.rodar(`window.__irParaRegiao('${ORDEM[n % ORDEM.length]}')`);
      await sleep(CORTINA_EM_MS);
    }
    dizerSeCresceu(memorias);
    console.log(
      `relógio: ${Math.round((Date.now() - comecado) / 60_000)} min; erros no console: ${pagina.erros.length}`,
    );
    for (const erro of pagina.erros.slice(0, 5)) console.log(erro);
  } finally {
    pagina.fechar();
  }
}

const servidor = await comecarServidor();
try {
  if (noWsl) process.exitCode = rodarNoWindows('scripts/medir/horas.ts', '', []);
  else await rodarAqui();
} finally {
  servidor?.kill();
}
