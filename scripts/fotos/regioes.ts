// Entra na feira e no parque, tira uma foto de cada e mede 50 idas e voltas (tópico 184).
// Uso: node scripts/fotos/regioes.ts   (o jogo precisa estar rodando em modo de desenvolvimento)
// O Chrome abre com --js-flags=--expose-gc: o coletor de lixo é forçado antes de cada medida.
import { mkdirSync, writeFileSync } from 'node:fs';
import { setTimeout as sleep } from 'node:timers/promises';
import { abrirNavegador } from '../../testes/horas/chrome-sem-janela.ts';

const URL = process.env.GAME_URL ?? 'http://localhost:5280/?nolock&soak';
const PARA_FORA = process.env.FOTOS_OUT ?? 'docs/historico/progresso/fotos/lote10-184';
const VIAGENS = 50;
const CORTINA_EM_MS = 1400;
const ASSENTAMENTO_EM_MS = 1200;
const EM = 6;
const pagina = await abrirNavegador(URL, ['--js-flags=--expose-gc']);
for (let i = 0; i < 100 && !(await pagina.rodar('!!window.__game')); i++) await sleep(300);
await sleep(1500);
await pagina.rodar(
  "[...document.querySelectorAll('button')].find((b) => /novo|jogar/i.test(b.textContent ?? ''))?.click()",
);
await sleep(2500);
// Abre as duas regiões (só para a conferência).
await pagina.rodar(`(() => { const s = window.__game.estado; s.dinheiro = 1e6;
  for (const a of s.areas) a.done = true; s.progressoDaRegiao.market = 3; })()`);
await pagina.rodar('window.__plazaAreas = structuredClone(window.__game.estado.areas)');
mkdirSync(PARA_FORA, { recursive: true });

const foto = async (nome: string): Promise<void> => {
  const reply = (await pagina.enviar('Page.captureScreenshot', {
    format: 'jpeg',
    quality: 86,
  })) as {
    data: string;
  };
  writeFileSync(`${PARA_FORA}/${nome}.jpg`, Buffer.from(reply.data, 'base64'));
};
const entrar = async (regiao: string): Promise<number> => {
  const t0 = Date.now();
  await pagina.rodar(`window.__enterRegion('${regiao}')`);
  for (let i = 0; i < 80 && (await pagina.rodar('window.__game.estado.regiao')) !== regiao; i++)
    await sleep(50);
  return Date.now() - t0;
};
const memoria = async (): Promise<string> => {
  await pagina.rodar('window.gc?.()');
  const amontoado = Number(await pagina.rodar('performance.memory.usedJSHeapSize')) / 1e6;
  const m = (await pagina.rodar('JSON.stringify(window.__memory())')) as string;
  return `${m} heap ${amontoado.toFixed(1)} MB`;
};

await foto('0-praca');
console.log(`feira entrou em ${await entrar('market')} ms (até o estado mudar)`);
await sleep(CORTINA_EM_MS + ASSENTAMENTO_EM_MS);
console.log(`região: ${await pagina.rodar('window.__game.estado.regiao')}`);
await foto('1-feira');
// O parque abre com 3 áreas prontas da feira: como a feira ainda não tem áreas, faltam de mentira.
await pagina.rodar(
  'window.__game.estado.areas = window.__plazaAreas.slice(0, 3); window.__game.estado.dinheiro = 1e6; window.__game.estado.regioesAbertas = ["market", "park"]',
);
console.log(`parque entrou em ${await entrar('park')} ms`);
await sleep(CORTINA_EM_MS + ASSENTAMENTO_EM_MS);
await foto('2-parque');

let emCinco = '';
const ordem: string[] = [];
for (let n = 1; n <= VIAGENS; n++) {
  const alvo = n % 2 === 1 ? 'plaza' : 'market';
  // Número par = na feira: a 6ª e a 50ª troca são comparáveis.
  await entrar(alvo);
  await sleep(CORTINA_EM_MS);
  ordem.push(String(await pagina.rodar('window.__game.estado.regiao')));
  if (n === EM) emCinco = await memoria();
  if (n % 10 === 0) console.log(`troca ${n}: ${await memoria()}`);
}
console.log(`6ª troca : ${emCinco}`);
console.log(`50ª troca: ${await memoria()}`);
console.log(`ordem certa: ${ordem.every((r, i) => r === (i % 2 === 0 ? 'plaza' : 'market'))}`);
console.log(`erros: ${pagina.erros.length} ${pagina.erros.slice(0, 3).join(' | ')}`);
pagina.fechar();
