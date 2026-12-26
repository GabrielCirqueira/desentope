// Vender o que está na mochila, segurando E na caçamba.
import type { NiveisDaMelhoria } from '#configuracao/comercio/melhorias';
import { VENDENDO } from '#configuracao/comercio/venda';
import { FATOR_DO_DINHEIRO_DA_FEIRA } from '#configuracao/feira/areas-da-feira';
import { CARRINHO } from '#configuracao/jogador/pontos-de-uso';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { FATOR_DO_DINHEIRO_DO_PARQUE } from '#configuracao/parque/areas-do-parque';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { venderFator } from '#regras/feira/barracas';
import {
  capacidadeDoCarrinho,
  jogadorPertoDoCarrinho,
  quantidadeDeCarrinhos,
} from '#regras/feira/carga-do-carrinho';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { pegarQuantidadeDeMochilas } from '#regras/lixo/mochila/mochila';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { ganharAdubo } from '#regras/reabertura/consertos';
import { fatoresDaVantagem } from '#regras/reabertura/vantagens-das-lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** O dinheiro, as melhorias e o que está na mochila. Parte do estado do jogo. */
export interface ParteDoBolso {
  dinheiro: number;
  niveis: NiveisDaMelhoria;
  /** Peças na mochila, por camada. */
  backpack: number[];
  /** A venda em andamento: segurar E na caçamba. */
  venda: EstadoDaVenda;
}

/**
 * O que uma peça da área paga aqui: o preço do material, mais caro na feira, com a vantagem das
 * barracas montadas. O preço de venda vem das camadas; o das áreas é o de quem paga sem mochila.
 */
export function valorDaPeca(estado: EstadoDoJogo, indice: number): number {
  const dados = dadosDe(estado);
  const area = dados.areas[indice];
  if (!area) return MATERIAIS[indice]?.dinheiroPorPeca ?? 0;
  const base = MATERIAIS.find((material) => material.id === area.id)?.dinheiroPorPeca ?? 0;
  const regiao = {
    plaza: 1,
    market: FATOR_DO_DINHEIRO_DA_FEIRA,
    park: FATOR_DO_DINHEIRO_DO_PARQUE,
  }[dados.id];
  return base * regiao * venderFator(estado, area.id);
}

export function pegarValorDaMochila(estado: EstadoDoJogo): number {
  let valor = 0;
  for (const [indice, quantidade] of estado.backpack.entries())
    valor += quantidade * valorDaPeca(estado, indice);
  // Arredonda uma vez por venda, nunca por peça.
  return Math.round(valor);
}

export function venderTudo(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const pecas = pegarQuantidadeDeMochilas(estado);
  if (pecas === 0) return;
  const dinheiro = pegarValorDaMochila(estado);
  estado.dinheiro += dinheiro;
  for (const [indice, quantidade] of estado.backpack.entries()) {
    for (let i = 0; i < quantidade; i++) ganharAdubo(estado, indice);
  }
  estado.backpack.fill(0);
  eventos.push({ type: 'vendido', dinheiro, pecas, bonus: 0, carga: 'part' });
}

/** Peças jogadas direto na caçamba: pagam o preço de sempre, sem o extra da carga cheia. */
export function venderPecas(
  estado: EstadoDoJogo,
  area: number,
  pecas: number,
  eventos: EventoDoJogo[],
): void {
  const dinheiro = Math.round(pecas * valorDaPeca(estado, area));
  estado.dinheiro += dinheiro;
  for (let i = 0; i < pecas; i++) ganharAdubo(estado, area);
  eventos.push({ type: 'vendido', dinheiro, pecas, bonus: 0, carga: 'part' });
}

/** O que já caiu na caçamba nesta venda. `seconds` > 0 enquanto segura. */
export interface EstadoDaVenda {
  segundos: number;
  /** Quantas peças havia para vender ao começar. */
  total: number;
  dinheiro: number;
  pecas: number;
  /** Mochila ou carrinho cheio ao começar: paga esta parte a mais. */
  bonus: number;
  carga: CargaDaVenda;
}

export type CargaDaVenda = 'part' | 'backpack' | 'cart';

export function criarVenda(): EstadoDaVenda {
  return { segundos: 0, total: 0, dinheiro: 0, pecas: 0, bonus: 0, carga: 'part' };
}

/** Quantas peças já teriam saído da mochila depois de `seconds`: devagar no começo, rápido no fim. */
export function pecasParaFora(venda: EstadoDaVenda, segundos: number): number {
  const { maisCurtoEmSegundos, segundosPorPeca, maisLongoEmSegundos, ritmoInicial } = VENDENDO;
  const vao = Math.min(maisLongoEmSegundos, maisCurtoEmSegundos + venda.total * segundosPorPeca);
  const tempo = Math.min(1, Math.max(0, segundos) / vao);
  if (tempo >= 1) return Number.POSITIVE_INFINITY;
  return venda.total * tempo * (ritmoInicial + (1 - ritmoInicial) * tempo);
}

/** De que área é a peça que está `ahead` lugares à frente na fila da venda; -1 se acabou. */
export function areaNaLinha(estado: EstadoDoJogo, adiante: number): number {
  let restante = adiante;
  for (const linha of [estado.backpack, estado.carrinho.carga]) {
    for (const [indice, quantidade] of linha.entries()) {
      if (restante < quantidade) return indice;
      restante -= quantidade;
    }
  }
  return -1;
}

/** Tira uma peça da mochila (a de menor área) e devolve o que ela paga; 0 se estiver vazia. */
function tirarPecaDoUm(estado: EstadoDoJogo): number {
  for (const [indice, quantidade] of estado.backpack.entries()) {
    if (quantidade <= 0) continue;
    estado.backpack[indice] = quantidade - 1;
    ganharAdubo(estado, indice);
    return valorDaPeca(estado, indice);
  }
  // O carrinho vira na caçamba depois da mochila.
  for (const [indice, quantidade] of estado.carrinho.carga.entries()) {
    if (quantidade <= 0) continue;
    estado.carrinho.carga[indice] = quantidade - 1;
    ganharAdubo(estado, indice);
    return valorDaPeca(estado, indice);
  }
  return 0;
}

function terminarVenda(estado: EstadoDoJogo, eventos: EventoDoJogo[]): void {
  const { dinheiro, pecas, bonus, carga } = estado.venda;
  if (pecas > 0)
    eventos.push({ type: 'vendido', dinheiro: Math.round(dinheiro), pecas, bonus, carga });
  Object.assign(estado.venda, criarVenda());
}

function comecarVenda(estado: EstadoDoJogo, pecas: number, carrinho: number): void {
  const venda = estado.venda;
  venda.total = pecas;
  if (carrinho > 0 && carrinho >= capacidadeDoCarrinho(estado)) {
    venda.carga = 'cart';
    venda.bonus = CARRINHO.bonusCheio + fatoresDaVantagem(estado).bonusDaCargaCheia;
  } else if (pegarQuantidadeDeMochilas(estado) >= pegarNumerosDe(estado).capacidade) {
    venda.carga = 'backpack';
    venda.bonus = VENDENDO.bonusCheio + fatoresDaVantagem(estado).bonusDaCargaCheia;
  }
}

/**
 * Segurar E diante da caçamba esvazia a mochila aos poucos, cada vez mais rápido. A peça só sai da
 * conta e paga quando cai: soltar no meio para, e o resto (o que estava no ar também) fica.
 */
export function atualizarVenda(
  estado: EstadoDoJogo,
  segurado: boolean,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  const venda = estado.venda;
  const carrinho = jogadorPertoDoCarrinho(estado) ? quantidadeDeCarrinhos(estado) : 0;
  const restante = pegarQuantidadeDeMochilas(estado) + carrinho;
  if (!segurado || restante === 0 || pegarInteracaoProximoDaqui(estado) !== 'dumpster') {
    if (venda.segundos > 0) terminarVenda(estado, eventos);
    return;
  }
  if (venda.segundos === 0) comecarVenda(estado, restante, carrinho);
  venda.segundos += dtEmSegundos;
  const pousou = pecasParaFora(venda, venda.segundos - VENDENDO.vooEmSegundos);
  const from = venda.pecas;
  let area = -1;
  while (venda.pecas + 1 <= pousou) {
    const daVez = areaNaLinha(estado, 0);
    const preco = tirarPecaDoUm(estado);
    if (preco === 0) break;
    area = daVez;
    const antes = Math.round(venda.dinheiro);
    venda.dinheiro += preco * (1 + venda.bonus);
    venda.pecas += 1;
    estado.dinheiro += Math.round(venda.dinheiro) - antes;
  }
  if (venda.pecas === from) return;
  const parte = Math.min(1, venda.pecas / Math.max(1, venda.total));
  const cheio = Math.min(1, venda.pecas / pegarNumerosDe(estado).capacidade);
  eventos.push({ type: 'vendaCaiu', pecas: venda.pecas - from, parte, area, cheio });
}
