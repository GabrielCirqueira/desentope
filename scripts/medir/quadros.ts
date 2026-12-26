// Mede o jogo andando 30 s por uma rota fixa, em cada nível, na placa de vídeo do computador.
// Uso: make medir [T=rótulo]. Roda num Chrome sem janela, para não atrapalhar quem está usando o
// computador; o resultado vai para docs/historico/progresso/relatorios/desempenho-lote-7.md.
// `SEMUI=1` esconde a interface com a tecla H; o botão fica segurado, com o contador caindo.
import { appendFileSync, existsSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';
import { comecarServidor, noWsl, rodarNoWindows } from '../comum/chrome-do-windows.ts';
import { PORTA_DO_JOGO } from '../comum/porta.ts';

// `TELA_DEV=PartidaParque` mede a feira ou o parque (as partidas prontas de `aplicacao/desenvolvimento/partidas-prontas.ts`).
const URL_DO_JOGO = `http://localhost:${PORTA_DO_JOGO}/?nolock&soak${process.env.TELA_DEV ? `&tela=${process.env.TELA_DEV}` : ''}`;
const NIVEIS = process.env.NIVEIS?.split(',') ?? ['ultra', 'normal', 'light'];
/** `LUZ=cartoon` mede com a outra iluminação. */
const LUZ = process.env.LUZ ?? 'realistic';
const ROTULO = process.argv[2] ?? 'sem rótulo';
const RELATORIO = 'docs/historico/progresso/relatorios/desempenho-lote-7.md';
/** Sem o teto do monitor: o número mostra a folga, e não só se chegou a 60. */
const UNCAPPED = ['--disable-gpu-vsync', '--disable-frame-rate-limit'];
/** `TETO=1` mede como quem joga vê: no ritmo do monitor e sem esperar a placa a cada quadro. */
const CAPPED = process.env.TETO === '1';
const [LARGURA, ALTURA] = (process.env.TELA ?? '1600x900').split('x').map(Number);
/** Desenho por software não é a placa de ninguém: a medição não vale. */
const PROGRAMA = /llvmpipe|swiftshader/i;
const TENTATIVAS_DA_CARGA = 120;
const AQUECIMENTO_EM_MS = 8000;
const ROTA_EM_SEGUNDOS = 30;
/** Volta pela praça: cada ponto é x e z, em metros. A câmera olha para onde vai. */
const ROTA = [
  [0, 19],
  [-12, 12],
  [-12, -12],
  [12, -12],
  [12, 12],
  [0, 19],
];
const caminhada = `new Promise((done) => {
  const times = [];
  let last = 0;
  const route = ${JSON.stringify(ROTA)};
  const estado = window.__jogo.estado;
  const start = performance.now();
  window.__desempenho.zerar();
  // Limpando o caminho todo, para o contador e as barras mudarem.
  const g = window.__jogo;
  const passo = g.passo;
  g.passo = (dt) => { g.enviar({ type: 'usar' }); passo(dt); };
  if (${process.env.SEMUI === '1'}) window.dispatchEvent(new KeyboardEvent('keydown', { code: 'KeyH' }));
  const frame = () => {
    if (!${CAPPED}) window.__sync();
    const now = performance.now();
    if (last) times.push(now - last);
    last = now;
    const t = Math.max(0, Math.min((now - start) / ${ROTA_EM_SEGUNDOS * 1000}, 0.9999)) * (route.length - 1);
    const [ax, az] = route[Math.floor(t)];
    const [bx, bz] = route[Math.floor(t) + 1];
    const k = t % 1;
    const pose = { x: ax + (bx - ax) * k, z: az + (bz - az) * k,
      giro: Math.atan2(ax - bx, az - bz), inclinacao: -0.15 };
    Object.assign(estado.jogador, pose);
    Object.assign(estado.jogadorAnterior, pose);
    if (now - start < ${ROTA_EM_SEGUNDOS * 1000}) requestAnimationFrame(frame);
    else {
      times.sort((a, b) => a - b);
      const at = (share) => times[Math.floor((times.length - 1) * share)];
      done(JSON.stringify({ ...window.__desempenho.relatar(), medianaEmMs: at(0.5), p95EmMs: at(0.95),
        p99EmMs: at(0.99), programas: window.__programas?.() ?? 0 }));
    }
  };
  requestAnimationFrame(frame);
})`;

interface Desempenho {
  medianaEmMs: number;
  p95EmMs: number;
  p99EmMs: number;
  programas: number;
  chamadasDoDesenhoMaximo: number;
  triangulosMaximos: number;
}

async function medir(
  pagina: Awaited<ReturnType<typeof abrirNavegador>>,
  nivel: string,
): Promise<string> {
  const opcoes = JSON.stringify(`{"quality":"${nivel}","lighting":"${LUZ}"}`);
  await pagina.rodar(`localStorage.setItem('bueiro.settings', ${opcoes})`);
  // Sem isto, a página antiga ainda responde e a medição cai no meio da troca.
  await pagina.rodar('delete window.__jogo');
  await pagina.enviar('Page.navigate', { url: URL_DO_JOGO });
  for (let i = 0; i < TENTATIVAS_DA_CARGA && !(await pagina.rodar('!!window.__jogo')); i++)
    await sleep(500);
  await sleep(AQUECIMENTO_EM_MS);
  const carregado = await pagina.rodar('window.__programas()');
  const bruto = await pagina.rodar(caminhada);
  if (typeof bruto !== 'string')
    throw new Error(`Nível ${nivel}: a rota não terminou. ${pagina.erros[0] ?? ''}`);
  const desempenho = JSON.parse(bruto) as Desempenho;
  const placa = await pagina.rodar("window.__qualidade?.placa ?? '?'");
  const tamanho = await pagina.rodar(
    "(() => { const c = document.querySelector('canvas'); return c.width + '×' + c.height })()",
  );
  if (PROGRAMA.test(String(placa))) throw new Error(`Desenho por software (${placa}): não vale`);
  const ms = (valor: number) => valor.toFixed(1);
  const casas = [nivel, ms(desempenho.medianaEmMs), ms(desempenho.p95EmMs), ms(desempenho.p99EmMs)];
  casas.push(
    ms(1000 / desempenho.medianaEmMs),
    String(desempenho.triangulosMaximos),
    String(desempenho.chamadasDoDesenhoMaximo),
  );
  // Material compilado no meio do jogo é engasgo: os dois números têm de ser iguais.
  casas.push(`${carregado}→${desempenho.programas}`, String(tamanho));
  console.log(casas.join('  '));
  return `| ${casas.join(' | ')} |`;
}

async function rodarAqui(): Promise<void> {
  const pagina = await abrirNavegador(URL_DO_JOGO, CAPPED ? [] : UNCAPPED);
  try {
    await pagina.enviar('Page.enable');
    await pagina.enviar('Emulation.setDeviceMetricsOverride', {
      width: LARGURA,
      height: ALTURA,
      deviceScaleFactor: 1,
      mobile: false,
    });
    const linhas: string[] = [];
    for (const nivel of NIVEIS) linhas.push(await medir(pagina, nivel));
    const placa = await pagina.rodar("window.__qualidade?.placa ?? '?'");
    if (!existsSync(RELATORIO)) writeFileSync(RELATORIO, '# Desempenho\n');
    appendFileSync(
      RELATORIO,
      `\n## ${ROTULO} (${new Date().toLocaleDateString('pt-BR')})\n\nPlaca: ${placa}. Chrome sem janela, ${CAPPED ? 'no ritmo do monitor' : 'sem teto, esperando a placa a cada quadro'}, ${LARGURA} × ${ALTURA}, ${ROTA_EM_SEGUNDOS} s pela rota fixa.\n\n| Nível | Mediana ms | 5% ms | 1% ms | Quadros (mediana) | Triângulos | Chamadas | Programas | Imagem |\n|---|---|---|---|---|---|---|---|---|\n${linhas.join('\n')}\n`,
    );
    console.log(`erros no console: ${pagina.erros.length}`);
  } finally {
    pagina.fechar();
  }
}

const servidor = await comecarServidor();
try {
  const passou = ['NIVEIS', 'LUZ', 'TELA', 'TELA_DEV', 'TETO', 'SEMUI', 'DESLOCAR_PORTAS'];
  if (noWsl) process.exitCode = rodarNoWindows('scripts/medir/quadros.ts', ROTULO, passou);
  else await rodarAqui();
} finally {
  servidor?.kill();
}
