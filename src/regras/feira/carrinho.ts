// O carrinho da feira: empurrado, vira com atraso de 0,15 s, desce rampa 15%
// mais rápido, não sobe escada nem mureta, puxa o lixo parado a 6 m e volta chamado com E a >20 m.

import { MOVER_DO_CARRINHO } from '#configuracao/feira/carrinho';
import { CARRINHO } from '#configuracao/jogador/pontos-de-uso';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import {
  carrinhoDisponivel,
  carrinhoTemEspaco,
  despejarParaOCarrinho,
  distanciaPara,
  estacionarCarrinhoNaPessoa,
} from '#regras/feira/carga-do-carrinho';
import { pegarInteracaoProximoDaqui } from '#regras/jogador/ponto-ao-alcance';
import { pegarEspacoLivre } from '#regras/lixo/mochila/mochila';
import { brinquedoProximoDaqui } from '#regras/parque/brinquedo-perto';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { pegarDicaDaReabertura } from '#regras/reabertura/o-que-mostrar-na-mira';
import { portalProximoDaqui } from '#regras/regioes/portoes';

/** O que o E faz com o carrinho agora: pegar, soltar, chamar de longe ou nada. */
export function conviteDoCarrinho(
  estado: EstadoDoJogo,
): 'grab' | 'drop' | 'recall' | 'call' | null {
  if (!carrinhoDisponivel(estado)) return null;
  if (estado.carrinho.chamadaEmSegundos > 0) return 'recall';
  const ocupado = pegarInteracaoProximoDaqui(estado) !== null;
  if (estado.carrinho.segurado)
    return ocupado || portalProximoDaqui(estado) !== null ? null : 'drop';
  if (ocupado) return null;
  if (distanciaPara(estado) <= CARRINHO.agarradaEmMetros) return 'grab';
  return ehParaChamar(estado) ? 'call' : null;
}

const mochilaCheia = (estado: EstadoDoJogo): boolean =>
  pegarEspacoLivre(estado, pegarNumerosDe(estado).capacidade) === 0;

/** Mochila cheia e o carrinho longe, com lugar: vale chamar. */
const ehParaChamar = (estado: EstadoDoJogo): boolean =>
  mochilaCheia(estado) &&
  carrinhoTemEspaco(estado) &&
  distanciaPara(estado) > CARRINHO.despejoEmMetros &&
  portalProximoDaqui(estado) === null;

function livreParaChamada(estado: EstadoDoJogo): boolean {
  // Com a mochila cheia não há o que usar no lixo mirado: o E é do carrinho.
  if (estado.alvoDaMira >= 0 && !mochilaCheia(estado)) return false;
  if (pegarInteracaoProximoDaqui(estado) !== null || portalProximoDaqui(estado) !== null)
    return false;
  if (brinquedoProximoDaqui(estado) !== null) return false;
  return pegarDicaDaReabertura(estado).tipo === 'none';
}

/** Pegar, soltar e chamar o carrinho com o E; e levar ele à frente com atraso de 0,15 s na curva. */
export function atualizarCarrinho(
  estado: EstadoDoJogo,
  segurarE: boolean,
  dtEmSegundos: number,
  eventos: EventoDoJogo[],
): void {
  despejarParaOCarrinho(estado, eventos);
  const { carrinho, jogador } = estado;
  const apertado =
    segurarE &&
    !carrinho.toqueUsado &&
    carrinho.chamadaEmSegundos === 0 &&
    !estado.reabertura.segurado;
  if (!segurarE) carrinho.toqueUsado = false;
  if (!carrinhoDisponivel(estado)) {
    carrinho.segurado = false;
    return;
  }
  const posto = pegarInteracaoProximoDaqui(estado) !== null;
  const portao = portalProximoDaqui(estado) !== null;
  const agarrada =
    !carrinho.segurado && !posto && distanciaPara(estado) <= CARRINHO.agarradaEmMetros;
  const queda = carrinho.segurado && !posto && !portao;
  if (apertado && (agarrada || queda)) {
    carrinho.segurado = !carrinho.segurado;
    if (carrinho.segurado) carrinho.giro = jogador.giro;
    carrinho.toqueUsado = true;
  }
  chamarDeVolta(
    estado,
    segurarE && !carrinho.toqueUsado && !carrinho.segurado && livreParaChamada(estado),
    dtEmSegundos,
  );
  if (!carrinho.segurado) return;
  const diferenca = Math.atan2(
    Math.sin(jogador.giro - carrinho.giro),
    Math.cos(jogador.giro - carrinho.giro),
  );
  const acompanhamento = 1 - Math.exp(-dtEmSegundos / MOVER_DO_CARRINHO.atrasoDaViradaEmSegundos);
  carrinho.giro += diferenca * acompanhamento;
  carrinho.x = jogador.x - Math.sin(carrinho.giro) * CARRINHO.adianteEmMetros;
  carrinho.z = jogador.z - Math.cos(carrinho.giro) * CARRINHO.adianteEmMetros;
}

/** E segurado por 1 s, sem alvo e a mais de 20 m (12 com a mochila cheia), traz o carrinho. */
function chamarDeVolta(estado: EstadoDoJogo, segurando: boolean, dtEmSegundos: number): void {
  const { carrinho } = estado;
  const longe = mochilaCheia(estado) ? CARRINHO.despejoEmMetros : CARRINHO.chamadaEmMetros;
  if (!segurando || distanciaPara(estado) <= longe) {
    carrinho.chamadaEmSegundos = 0;
    return;
  }
  carrinho.chamadaEmSegundos += dtEmSegundos;
  if (carrinho.chamadaEmSegundos < CARRINHO.chamadaEmSegundos) return;
  carrinho.chamadaEmSegundos = 0;
  carrinho.toqueUsado = true;
  estacionarCarrinhoNaPessoa(estado);
}
