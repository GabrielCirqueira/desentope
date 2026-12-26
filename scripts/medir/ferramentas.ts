// Mede cada ferramenta pelas regras: peças por segundo nos montes e segundos para arrancar um
// objeto grande. A partida é a da gravação do lote 17 (praça perto de 72%).
// Uso: npx vite-node scripts/medir/ferramentas.ts
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import type { Acao } from '#regras/partida/acoes';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { passo } from '#regras/partida/passo';
import { ficarNoAlvo } from '../../testes/apoio/parar-diante.ts';
import { ehHoraDeSoltar } from '../../testes/apoio/soltar-na-faixa.ts';

const PASSO = 1 / 60;
const SEGUNDOS_DE_MONTE = 30;
const LIMITE_DO_GRANDE = 90;
const NIVEIS = [1, 3, 7, 10];
type Jeito = 'segurando' | 'faixa' | 'recuando';

function preparar(ferramenta: IdDaFerramentaDeGari, nivel: number): EstadoDoJogo {
  const estado = montarEstado({
    areas: 4,
    niveis: { size: 8, strength: 11, speed: 5, backpack: 9 },
    ferramentas: { scrubber: 1, [ferramenta]: nivel },
    mao: ferramenta,
  });
  estado.travaErguida = true;
  return estado;
}

/** Um passo diante do alvo, do jeito pedido. */
function usar(estado: EstadoDoJogo, alvo: Alvo, jeito: Jeito): void {
  ficarNoAlvo(estado, alvo);
  const acoes: Acao[] = [];
  if (jeito !== 'faixa' || !ehHoraDeSoltar(estado)) acoes.push({ type: 'usar' });
  if (jeito === 'recuando') acoes.push({ type: 'andar', x: 0, y: -1 });
  passo(estado, acoes, PASSO);
}

/** Peças por segundo num monte que nunca acaba, com a mochila sempre vazia. */
function medirMonte(
  ferramenta: IdDaFerramentaDeGari,
  nivel: number,
  material: IdDoMaterial,
  jeito: Jeito,
): number {
  const estado = preparar(ferramenta, nivel);
  const alvo = estado.alvos.find(
    (item) => item.tipo === 'pile' && item.material === material && item.pecasRestantes > 0,
  );
  if (!alvo) return Number.NaN;
  const cheio = alvo.pecas;
  let pecas = 0;
  for (let t = 0; t < SEGUNDOS_DE_MONTE; t += PASSO) {
    usar(estado, alvo, jeito);
    pecas += cheio - alvo.pecasRestantes;
    alvo.pecasRestantes = cheio;
    estado.backpack.fill(0);
  }
  return pecas / SEGUNDOS_DE_MONTE;
}

/** Segundos do clique até o objeto grande sair. */
function medirGrande(area: number, nivel: number, jeito: Jeito): number {
  const estado = preparar('hook', nivel);
  const alvo = estado.alvos.find(
    (item) => item.tipo === 'big' && item.area === area && item.pecasRestantes > 0,
  );
  if (!alvo) return Number.NaN;
  let t = 0;
  for (; t < LIMITE_DO_GRANDE && alvo.pecasRestantes > 0; t += PASSO) usar(estado, alvo, jeito);
  return t;
}

const JEITOS = ['segurando', 'recuando', 'faixa'] as const;
console.log('| objeto grande, gancho | segurando | recuando | na faixa |\n|---|---|---|---|');
for (const [nome, area, nivel] of [
  ['pneu de trator, nível 7', 5, 7],
  ['geladeira (metal), nível 7', 6, 7],
  ['armário (concreto), nível 8', 7, 8],
] as const) {
  const tempos = JEITOS.map((jeito) => `${medirGrande(area, nivel, jeito).toFixed(1)} s`);
  console.log(`| ${nome} | ${tempos.join(' | ')} |`);
}

console.log(`\n| peças por segundo | ${NIVEIS.map((n) => `nível ${n}`).join(' | ')} |`);
console.log('|---|---|---|---|---|');
for (const [nome, ferramenta, material, jeito] of [
  ['pá no concreto, segurando', 'shovel', 'concrete', 'segurando'],
  ['pá no concreto, na faixa', 'shovel', 'concrete', 'faixa'],
  ['marreta no concreto', 'sledgehammer', 'concrete', 'faixa'],
  ['gancho na madeira, recuando', 'hook', 'wood', 'recuando'],
  ['machado na madeira', 'axe', 'wood', 'segurando'],
] as const) {
  const pecas = NIVEIS.map((nivel) => medirMonte(ferramenta, nivel, material, jeito).toFixed(2));
  console.log(`| ${nome} | ${pecas.join(' | ')} |`);
}
