// Abre cada tela em 6 tamanhos e 4 escalas num Chrome sem janela e procura corte e sobreposição.
// Uso: make tamanhos [T=HudMonte,Pausa] [FOTOS=1]
import { type ChildProcess, spawn } from 'node:child_process';
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';

const BASE = 'http://localhost:5280/?nolock&soak';
const PARA_FORA = 'docs/historico/progresso/fotos/lote-7/133';
const TENTATIVAS_DA_ABERTURA = 120;
const ASSENTAMENTO_EM_MS = 2000;
const TAMANHOS = [
  [1280, 720],
  [1280, 800],
  [1600, 900],
  [1920, 1080],
  [2560, 1440],
  [2560, 1080],
] as const;
/** As escalas são conferidas no menor tamanho. */
const SCALES = [0.5, 1.2, 1.4];
const TELAS = [
  'Main',
  'MenuPrimeira',
  'NovaFaxina',
  'Pausa',
  'Progresso',
  'Progresso-raros',
  'Progresso-conquistas',
  'Opcoes',
  'Opcoes-imagem',
  'Opcoes-jogo',
  'Opcoes-acessibilidade',
  'Ajuda',
  'Ajuda-controle',
  'Creditos',
  'Final',
  'Avisos',
  'Melhorias',
  'Abertura',
  'Clique',
  'HudInicio',
  'HudMonte',
  'HudCheia',
  'HudCartoes',
  'HudRaro',
  'HudArea',
  'HudVenda',
];

/** Roda dentro da página. */
const CONFERIR = `(() => {
  const found = [];
  const shown = (el) => {
    for (let node = el; node; node = node.parentElement) {
      const style = getComputedStyle(node);
      if (style.display === 'none' || style.visibility === 'hidden' || style.opacity === '0') return false;
    }
    return el.getBoundingClientRect().width > 0;
  };
  const name = (el) => (el.className || el.tagName) + ' "' + el.textContent.trim().slice(0, 24) + '"';
  for (const el of document.querySelectorAll('#app button, #app h1, #app h2, #app p, #app span, #app dt, #app dd, #app b')) {
    if (!shown(el) || !el.textContent.trim() || el.closest('.lama')) continue;
    const r = el.getBoundingClientRect();
    if (r.left < -1 || r.top < -1 || r.right > innerWidth + 1 || r.bottom > innerHeight + 1) found.push('cortado: ' + name(el));
  }
  for (const el of document.querySelectorAll('.progresso-body, .opcoes-corpo, .ajuda-corpo, .quadro')) {
    if (shown(el) && !el.classList.contains('progress-body') && el.scrollHeight > el.clientHeight + 2) found.push('rola: ' + el.className);
  }
  const blocks = ['.contador', '.achados', '.dica', '.vagas', '.mochila', '.acao', '.bolsa', '.compra-rapida-cartoes', '.faixa']
    .flatMap((selector) => [...document.querySelectorAll('.hud ' + selector)])
    .filter((el) => shown(el) && el.textContent.trim());
  for (let i = 0; i < blocks.length; i++) {
    for (let j = i + 1; j < blocks.length; j++) {
      const a = blocks[i].getBoundingClientRect();
      const b = blocks[j].getBoundingClientRect();
      const x = Math.min(a.right, b.right) - Math.max(a.left, b.left);
      const y = Math.min(a.bottom, b.bottom) - Math.max(a.top, b.top);
      if (x > 2 && y > 2) found.push('sobrepõe: ' + blocks[i].className + ' x ' + blocks[j].className);
    }
  }
  return [...new Set(found)];
})()`;

const servidorEstaDePe = (): Promise<boolean> =>
  fetch(BASE).then(
    () => true,
    () => false,
  );

mkdirSync(PARA_FORA, { recursive: true });
const servidor: ChildProcess | null = (await servidorEstaDePe())
  ? null
  : spawn(process.execPath, ['node_modules/vite/bin/vite.js'], { stdio: 'ignore' });
for (let i = 0; i < TENTATIVAS_DA_ABERTURA && !(await servidorEstaDePe()); i++) await sleep(500);
const pagina = await abrirNavegador(BASE);
const problems: string[] = [];

const mudarTamanho = (largura: number, altura: number) =>
  pagina.enviar('Emulation.setDeviceMetricsOverride', {
    width: largura,
    height: altura,
    deviceScaleFactor: 1,
    mobile: false,
  });

const conferir = async (rotulo: string): Promise<void> => {
  const achado = (await pagina.rodar(CONFERIR)) as string[];
  for (const item of achado) problems.push(`${rotulo}: ${item}`);
};

try {
  await pagina.enviar('Page.enable');
  const nomes = process.env.T ? process.env.T.split(',') : TELAS;
  for (const nome of nomes) {
    await mudarTamanho(...TAMANHOS[0]);
    await pagina.rodar('delete window.__pronto');
    await pagina.enviar('Page.navigate', { url: `${BASE}&tela=${nome}` });
    for (let i = 0; i < TENTATIVAS_DA_ABERTURA && !(await pagina.rodar('!!window.__pronto')); i++)
      await sleep(300);
    await sleep(ASSENTAMENTO_EM_MS);
    for (const [largura, altura] of TAMANHOS) {
      await mudarTamanho(largura, altura);
      await sleep(400);
      await conferir(`${nome} ${largura}x${altura}`);
    }
    await mudarTamanho(...TAMANHOS[0]);
    for (const escala of SCALES) {
      await pagina.rodar(`document.documentElement.style.setProperty('--escala', '${escala}');
        document.documentElement.toggleAttribute('data-big', ${escala > 1.3});`);
      await sleep(400);
      await conferir(`${nome} escala ${escala}`);
      if (process.env.FOTOS && escala === 1.4) {
        const reply = (await pagina.enviar('Page.captureScreenshot', { format: 'jpeg' })) as {
          data: string;
        };
        writeFileSync(`${PARA_FORA}/${nome}-140.jpg`, Buffer.from(reply.data, 'base64'));
      }
    }
    console.log(nome);
  }
  writeFileSync(`${PARA_FORA}/conferencia.txt`, `${problems.join('\n') || 'nada'}\n`);
  console.log(`${problems.length} problemas`);
  console.log(problems.slice(0, 80).join('\n'));
  console.log(`erros no console: ${pagina.erros.length}`, pagina.erros.slice(0, 3));
} finally {
  pagina.fechar();
  servidor?.kill();
}
