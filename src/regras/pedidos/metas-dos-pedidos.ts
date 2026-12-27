// O que cada chamado exige para poder ser oferecido, e o lugar ou o alvo que ele marca (
// só se pede o que dá para fazer agora, com a ferramenta que a pessoa tem e um lugar ainda sujo).

import type { IdDoMorador } from '#configuracao/moradores/moradores';
import { PEDIDO, type RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { capacidadeDoCarrinho } from '#regras/feira/carga-do-carrinho';
import { poseDoMorador } from '#regras/moradores/moradores';
import {
  arvoreDaSombra,
  deslizarPonto,
  lugarSujo,
  podeLavarLugares,
} from '#regras/parque/metas-dos-pedidos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ehLugarLimpo } from '#regras/pedidos/falta-no-pedido';
import {
  barracaParaMontagem,
  pecasDentroAlcance,
  podeLavar,
  podeLimpar,
  portaDaLoja,
  primeiroAlvo,
  zonaSuja,
} from '#regras/pedidos/lugares-dos-pedidos';
import { sujarDeNovo } from '#regras/pedidos/sujeira-fresca';
import { etapaDoConserto } from '#regras/reabertura/consertos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Quantas peças contam como "cheio": a mochila, ou o carrinho todo no chamado da feira. */
export function cargaCheia(estado: EstadoDoJogo, regras: RegrasDoPedido): number {
  return regras.id === 'jorge-cart'
    ? capacidadeDoCarrinho(estado)
    : pegarNumerosDe(estado).capacidade;
}

/** O trecho de "achar algo". */
function pontoDeAchar(regras: RegrasDoPedido): { x: number; z: number } {
  const [x, z] = PEDIDO.xzDoPonto[regras.id === 'cida-watch' ? 0 : 1];
  return { x, z };
}

/** Quem já está em cima do lugar acharia sem procurar. */
function longeDoPonto({ jogador }: EstadoDoJogo, regras: RegrasDoPedido): boolean {
  const { x, z } = pontoDeAchar(regras);
  return Math.hypot(jogador.x - x, jogador.z - z) > PEDIDO.trabalhoEmMetros;
}

/** A porta da loja citada, o trecho com lama mais perto ou, sem lama, onde está quem pede. */
function lugarParaLimpar(
  estado: EstadoDoJogo,
  regras: RegrasDoPedido,
  mandante: IdDoMorador,
): { x: number; z: number } | null {
  if (regras.loja) return portaDaLoja(estado, regras.loja, regras.quantia);
  const comLama = zonaSuja(estado, regras.quantia);
  if (comLama) return comLama;
  const pose = poseDoMorador(estado, mandante);
  return pose && podeLimpar(estado, pose.x, pose.z, regras.quantia) ? pose : null;
}

/** O conserto que a pessoa já pode fazer. */
const consertoPronto = (estado: EstadoDoJogo): number =>
  dadosDe(estado).consertos.findIndex((_, indice) => etapaDoConserto(estado, indice) === 'ready');

function temBastante(estado: EstadoDoJogo, regras: RegrasDoPedido, mandante: IdDoMorador): boolean {
  const lavavel = (x: number, z: number, raio: number) => podeLimpar(estado, x, z, raio);
  switch (regras.meta) {
    case 'plantTree':
      return arvoreDaSombra(estado, lavavel) !== null;
    case 'slide':
      return deslizarPonto(estado, lavavel) !== null;
    case 'cleanPlaces':
      return podeLavarLugares(estado, regras, lavavel);
    case 'bigPull':
      return primeiroAlvo(estado, 'big', regras.model) >= 0;
    case 'pileClear':
      return primeiroAlvo(estado, 'pile') >= 0;
    case 'repairAny':
      if (regras.primeiroLimpo) return barracaParaMontagem(estado) !== null;
      return consertoPronto(estado) >= 0;
    case 'cleanDoor':
    case 'cleanZone':
      return lugarParaLimpar(estado, regras, mandante) !== null;
    case 'findSpot':
      return longeDoPonto(estado, regras);
    case 'washStains':
      return podeLavar(estado, regras.quantia);
    case 'material':
      return pecasDentroAlcance(estado) >= regras.quantia;
    case 'sellFull':
      return pecasDentroAlcance(estado) >= cargaCheia(estado, regras);
    default:
      return true;
  }
}

/** O que o chamado pede existe agora na praça? */
export function ehPossivel(
  estado: EstadoDoJogo,
  regras: RegrasDoPedido,
  mandante: IdDoMorador,
): boolean {
  if ((regras.regiao ?? 'plaza') !== estado.regiao) return false;
  if (regras.mandante !== 'any' && regras.mandante !== mandante) return false;
  const areasProntas = estado.areas.filter((area) => area.done).length;
  if ((regras.areasMinimasProntas ?? 0) > areasProntas) return false;
  if (
    regras.umaVez &&
    (regras.osso ? estado.reabertura.ossoAchado : estado.reabertura.cachorroAchado)
  )
    return false;
  if (regras.precisaLoja && !estado.reabertura.shopOpen.some(Boolean)) return false;
  return temBastante(estado, regras, mandante);
}

function marcarPonto(estado: EstadoDoJogo, ponto: { x: number; z: number } | null): void {
  if (!ponto) return;
  estado.reabertura.pedido.xDoPonto = ponto.x;
  estado.reabertura.pedido.zDoPonto = ponto.z;
}

/** O lugar de limpar. Se está limpo, alguém acabou de passar por ali com o pé sujo. */
function marcarLimpeza(estado: EstadoDoJogo, regras: RegrasDoPedido, mandante: IdDoMorador): void {
  const lugar = lugarParaLimpar(estado, regras, mandante);
  marcarPonto(estado, lugar);
  if (lugar && ehLugarLimpo(estado, lugar.x, lugar.z, regras.quantia)) sujarDeNovo(estado);
}

function marcarConserto(estado: EstadoDoJogo, regras: RegrasDoPedido): void {
  const pronto = dadosDe(estado).consertos[consertoPronto(estado)] ?? null;
  marcarPonto(estado, regras.primeiroLimpo ? barracaParaMontagem(estado) : pronto);
}

/** Guarda o alvo ou o lugar que o chamado marca. */
export function comecarMeta(
  estado: EstadoDoJogo,
  regras: RegrasDoPedido,
  mandante: IdDoMorador,
): void {
  const pedido = estado.reabertura.pedido;
  pedido.progresso = 0;
  pedido.escolhido = 0;
  pedido.indiceDoAlvo = -1;
  // O ponto do pedido anterior não vale para este.
  pedido.xDoPonto = 0;
  pedido.zDoPonto = 0;
  const lavavel = (x: number, z: number, raio: number) => podeLimpar(estado, x, z, raio);
  switch (regras.meta) {
    case 'plantTree':
      marcarPonto(estado, arvoreDaSombra(estado, lavavel));
      break;
    case 'slide':
      marcarPonto(estado, deslizarPonto(estado, lavavel));
      break;
    case 'cleanPlaces':
      marcarPonto(estado, lugarSujo(estado, regras));
      break;
    case 'bigPull':
      pedido.indiceDoAlvo = primeiroAlvo(estado, 'big', regras.model);
      break;
    case 'pileClear':
      pedido.indiceDoAlvo = primeiroAlvo(estado, 'pile');
      break;
    case 'findSpot':
      marcarPonto(estado, pontoDeAchar(regras));
      break;
    case 'cleanDoor':
    case 'cleanZone':
      marcarLimpeza(estado, regras, mandante);
      break;
    case 'repairAny':
      marcarConserto(estado, regras);
      break;
    default:
      break;
  }
}
