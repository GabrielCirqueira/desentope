// O que cada chamado exige para poder ser oferecido, e o lugar ou o alvo que ele marca (
// só se pede o que dá para fazer agora, com a ferramenta que a pessoa tem e um lugar ainda sujo).

import type { IdDoMorador } from '#configuracao/moradores/moradores';
import { PEDIDO, type RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { capacidadeDoCarrinho } from '#regras/feira/carga-do-carrinho';
import {
  arvoreDaSombra,
  deslizarPonto,
  lugarSujo,
  podeLavarLugares,
} from '#regras/parque/metas-dos-pedidos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import {
  barracaParaMontagem,
  pecasDentroAlcance,
  podeLavar,
  podeLimpar,
  portaSuja,
  primeiroAlvo,
  zonaSuja,
} from '#regras/pedidos/lugares-dos-pedidos';
import { etapaDoConserto } from '#regras/reabertura/consertos';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Quantas peças contam como "cheio": a mochila, ou o carrinho todo no chamado da feira. */
export function cargaCheia(estado: EstadoDoJogo, regras: RegrasDoPedido): number {
  return regras.id === 'jorge-cart'
    ? capacidadeDoCarrinho(estado)
    : pegarNumerosDe(estado).capacidade;
}

function temBastante(estado: EstadoDoJogo, regras: RegrasDoPedido): boolean {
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
      // Pela tabela da região: a lista de feitos tem buracos, e `some` os pularia.
      return dadosDe(estado).consertos.some(
        (_, indice) => etapaDoConserto(estado, indice) === 'ready',
      );
    case 'cleanDoor':
      return portaSuja(estado, regras.quantia) !== null;
    case 'cleanZone':
      return zonaSuja(estado, regras.quantia) !== null;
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
  return temBastante(estado, regras);
}

function marcarPonto(estado: EstadoDoJogo, ponto: { x: number; z: number } | null): void {
  if (!ponto) return;
  estado.reabertura.pedido.xDoPonto = ponto.x;
  estado.reabertura.pedido.zDoPonto = ponto.z;
}

/** Guarda o alvo ou o lugar que o chamado marca. */
export function comecarMeta(estado: EstadoDoJogo, regras: RegrasDoPedido, indice: number): void {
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
    case 'findSpot': {
      const [x, z] = PEDIDO.xzDoPonto[indice === 1 ? 0 : 1] ?? PEDIDO.xzDoPonto[0];
      marcarPonto(estado, { x, z });
      break;
    }
    case 'cleanDoor':
      marcarPonto(estado, portaSuja(estado, regras.quantia));
      break;
    case 'cleanZone':
      marcarPonto(estado, zonaSuja(estado, regras.quantia));
      break;
    case 'repairAny':
      if (regras.primeiroLimpo) marcarPonto(estado, barracaParaMontagem(estado));
      break;
    default:
      break;
  }
}
