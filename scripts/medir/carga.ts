// Quanto demora para abrir uma partida salva em cada região (F43). Uso: node scripts/medir/carga.ts
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';
import { comecarServidor, noWsl, rodarNoWindows } from '../comum/chrome-do-windows.ts';
import { PORTA_DO_JOGO } from '../comum/porta.ts';

const BASE = `http://localhost:${PORTA_DO_JOGO}/?nolock&soak`;
const REGIOES = ['plaza', 'market', 'park'] as const;
const TEMPOS = 5;
const CONSULTA_EM_MS = 100;

type Pagina = Awaited<ReturnType<typeof abrirNavegador>>;

async function abrir(pagina: Pagina, url: string, pronto: string): Promise<void> {
  await pagina.rodar('delete window.__game; delete window.__palco');
  await pagina.enviar('Page.navigate', { url });
  for (let i = 0; i < 1200 && !(await pagina.rodar(pronto)); i++) await sleep(CONSULTA_EM_MS);
}

async function medir(pagina: Pagina, regiao: string): Promise<number> {
  await abrir(pagina, `${BASE}&palco`, '!!window.__palco');
  await pagina.rodar(`window.__palco.montar({ regiao: '${regiao}', limpo: 50 })`);
  const segundos: number[] = [];
  for (let i = 0; i < TEMPOS; i++) {
    await abrir(pagina, BASE, '!!window.__game');
    segundos.push(Number(await pagina.rodar('performance.now()')) / 1000);
  }
  return segundos.sort((a, b) => a - b)[Math.floor(TEMPOS / 2)] ?? 0;
}

async function rodarAqui(): Promise<void> {
  const pagina = await abrirNavegador(BASE);
  try {
    await pagina.enviar('Page.enable');
    let praca = 0;
    for (const regiao of REGIOES) {
      const segundos = await medir(pagina, regiao);
      praca ||= segundos;
      console.log(
        `abrir em ${regiao}: ${segundos.toFixed(2)} s (${(segundos / praca).toFixed(2)}× a praça)`,
      );
    }
    console.log(`erros no console: ${pagina.erros.length}`);
  } finally {
    pagina.fechar();
  }
}

const server = await comecarServidor();
try {
  if (noWsl) process.exitCode = rodarNoWindows('scripts/medir/carga.ts', '', []);
  else await rodarAqui();
} finally {
  server?.kill();
}
