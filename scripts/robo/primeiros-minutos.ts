// O minuto de cada novidade dos primeiros 15 minutos, em 10 sementes.
// Uso: npx vite-node scripts/robo/primeiros-minutos.ts

import { CUSTO_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import { type IdDaNovidade, NOVIDADES } from '#configuracao/pedidos/novidades';
import { CONSERTO, CONSERTOS } from '#configuracao/reabertura/consertos';
import { LOJAS } from '#configuracao/reabertura/lojas';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { passo } from '#regras/partida/passo';
import { etapaDoConserto, podePagar } from '#regras/reabertura/consertos';
import { pontoDaPorta } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { colocarEm } from '../../testes/apoio/parar-diante';
import { limparCirculo } from '../../testes/robo/atender/limpar-para-o-pedido';
import { comprarBem } from '../../testes/robo/estrategias';
import { jogarPraca } from '../../testes/robo/robo';

const SEEDS = 10;
const PARADA_EM_SEGUNDOS = 19 * 60;

/** O minuto previsto de cada novidade, na ordem da tabela. */
const PLANO: Record<IdDaNovidade, [string, number]> = {
  wipe: ['faixa limpa', 0],
  sell: ['primeira venda', 1],
  rake: ['rastelo', 3],
  cida: ['Dona Cida', 4],
  request: ['primeiro pedido', 5],
  repair: ['primeiro conserto', 7],
  hook: ['gancho', 9],
  area: ['área 1 limpa', 12],
  grabber: ['pegador liberado', 9],
  shovel: ['pá liberada', 14],
  shop: ['padaria reaberta', 14],
};

class Pronto extends Error {}

/** O que o robô faz de fato, seguindo as dicas. */
const DEEDS = ['rastelo comprado', 'banco consertado', 'gancho comprado', 'padaria reaberta'];

interface Semente {
  tempos: (number | undefined)[];
  deeds: (number | undefined)[];
  perguntaEmMetros: number;
}

const anunciado = (estado: EstadoDoJogo, id: IdDaNovidade): boolean =>
  estado.novidade.quantidade > NOVIDADES.findIndex((item) => item.id === id);

/** Segura o E num ponto até acontecer, e volta para onde estava. */
function seguradaEm(estado: EstadoDoJogo, x: number, z: number, pronto: () => boolean): void {
  const from = { x: estado.jogador.x, z: estado.jogador.z };
  colocarEm(estado, x, z, 1);
  passo(estado, [], 0.1);
  for (let t = 0; t < 8 && !pronto(); t += 0.1) passo(estado, [{ type: 'segurarE' }], 0.1);
  passo(estado, [], 0.1);
  Object.assign(estado.jogador, from);
}

/** Paga a ferramenta anunciada quando o dinheiro dá; até lá, junta. */
function comprarFerramenta(
  estado: EstadoDoJogo,
  semente: Semente,
  ferramenta: 'rake' | 'hook',
  lugar: number,
): boolean {
  if (semente.deeds[lugar] !== undefined || !anunciado(estado, ferramenta)) return true;
  const preco = CUSTO_DAS_FERRAMENTAS_DE_GARI[ferramenta]?.custoDaBase ?? 0;
  if (estado.dinheiro < preco) return false;
  estado.dinheiro -= preco;
  semente.deeds[lugar] = estado.segundosJogados;
  return true;
}

function arrumarBanco(estado: EstadoDoJogo, semente: Semente): void {
  const banco = CONSERTOS[0];
  if (!banco || semente.deeds[1] !== undefined || !anunciado(estado, 'repair')) return;
  const from = { x: estado.jogador.x, z: estado.jogador.z };
  if (etapaDoConserto(estado, 0) === 'dirty') {
    // O banco conta só o que é da área dele, sem as manchas.
    const quantidades = (t: Alvo) => t.area === 0 && t.tipo !== 'dirt';
    limparCirculo(estado, banco.x, banco.z, CONSERTO.raioLimpoEmMetros, () => true, quantidades);
  }
  Object.assign(estado.jogador, from);
  if (etapaDoConserto(estado, 0) !== 'ready' || !podePagar(estado, 0)) return;
  seguradaEm(estado, banco.x, banco.z - 1, () => estado.reabertura.consertado[0] === true);
  if (estado.reabertura.consertado[0]) semente.deeds[1] = estado.segundosJogados;
}

function abrirPadaria(estado: EstadoDoJogo, semente: Semente): void {
  if (semente.deeds[3] !== undefined || !anunciado(estado, 'shop')) return;
  // Só vai até a porta com o dinheiro na mão.
  if (estado.dinheiro < (LOJAS[0]?.precoEmDinheiro ?? 0)) return;
  const porta = pontoDaPorta(dadosDe(estado), 0);
  seguradaEm(estado, porta.x, porta.z, () => estado.reabertura.shopOpen[0] === true);
  if (estado.reabertura.shopOpen[0]) semente.deeds[3] = estado.segundosJogados;
}

function bilhete(estado: EstadoDoJogo, semente: Semente): void {
  const { quantidade, instanteEmSegundos } = estado.novidade;
  if (quantidade === 0 || semente.tempos[quantidade - 1] !== undefined) return;
  semente.tempos[quantidade - 1] = instanteEmSegundos;
  const mandante = estado.reabertura.pedido.mandante;
  if (NOVIDADES[quantidade - 1]?.id !== 'request' || !mandante) return;
  const lugar = poseDoMorador(estado, mandante);
  if (lugar)
    semente.perguntaEmMetros = Math.hypot(lugar.x - estado.jogador.x, lugar.z - estado.jogador.z);
}

function tocar(number: number): Semente {
  const semente: Semente = {
    tempos: NOVIDADES.map(() => undefined),
    deeds: DEEDS.map(() => undefined),
    perguntaEmMetros: Number.NaN,
  };
  const seguir = (estado: EstadoDoJogo) => {
    bilhete(estado, semente);
    // Depois de agir, volta para a ferramenta que estava na mão, no meio da faixa.
    const { segurado } = estado.ferramentas;
    arrumarBanco(estado, semente);
    abrirPadaria(estado, semente);
    estado.ferramentas.segurado = segurado;
    const rastelo = comprarFerramenta(estado, semente, 'rake', 0);
    const gancho = comprarFerramenta(estado, semente, 'hook', 2);
    const sobre = semente.deeds.every((t) => t !== undefined);
    if (estado.segundosJogados > PARADA_EM_SEGUNDOS || sobre) throw new Pronto();
    // E junta para o conserto e a loja anunciados, em vez de gastar tudo em melhoria.
    const banco = anunciado(estado, 'repair') && semente.deeds[1] === undefined;
    const padaria = anunciado(estado, 'shop') && semente.deeds[3] === undefined;
    return rastelo && gancho && !banco && !padaria ? comprarBem(estado) : null;
  };
  try {
    jogarPraca(seguir, number);
  } catch (erro) {
    if (!(erro instanceof Pronto)) throw erro;
  }
  return semente;
}

const relogio = (segundos: number | undefined): string =>
  segundos === undefined
    ? '  —  '
    : `${Math.floor(segundos / 60)}:${String(Math.floor(segundos % 60)).padStart(2, '0')}`;

const runs = Array.from({ length: SEEDS }, (_, i) => tocar(i + 1));
console.log(
  `novidade            previsto  ${runs.map((_, i) => `s${i + 1}`.padStart(6)).join('')}`,
);
for (const [i, { id }] of NOVIDADES.entries()) {
  const [nome, minuto] = PLANO[id];
  const casas = runs.map((rodar) => relogio(rodar.tempos[i]).padStart(6)).join('');
  console.log(`${nome.padEnd(20)}${`${minuto}:00`.padStart(8)}  ${casas}`);
}
let pior = 0;
let maisPerto = Number.POSITIVE_INFINITY;
let faltando = 0;
for (const rodar of runs) {
  for (const [i, { id }] of NOVIDADES.entries()) {
    const t = rodar.tempos[i];
    if (t === undefined) faltando += 1;
    else pior = Math.max(pior, Math.abs(t / 60 - PLANO[id][1]));
    const antes = rodar.tempos[i - 1];
    if (t !== undefined && antes !== undefined) maisPerto = Math.min(maisPerto, t - antes);
  }
}
console.log('\no que o robô fez:');
for (const [i, nome] of DEEDS.entries()) {
  console.log(
    `${nome.padEnd(28)}  ${runs.map((rodar) => relogio(rodar.deeds[i]).padStart(6)).join('')}`,
  );
}
console.log(`\nnovidades que faltaram: ${faltando}`);
console.log(`maior diferença do previsto: ${pior.toFixed(1)} min`);
console.log(`menor intervalo entre duas novidades: ${Math.floor(maisPerto)} s`);
console.log(
  `distância de quem faz o primeiro pedido: ${runs.map((r) => r.perguntaEmMetros.toFixed(0)).join(', ')} m`,
);
