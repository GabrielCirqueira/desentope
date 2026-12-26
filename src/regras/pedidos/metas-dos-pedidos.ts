// O que cada chamado exige para poder ser oferecido, e o lugar ou o alvo que ele marca (tópico 172:
// só se pede o que dá para fazer agora, com a ferramenta que a pessoa tem e um lugar ainda sujo).

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { LODO } from '#configuracao/lodo/lodo';
import type { IdDoMorador } from '#configuracao/moradores/moradores';
import { PEDIDO, type RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { capacidadeDoCarrinho } from '#regras/feira/carrinho';
import {
  ferramentaNecessaria,
  materialDe,
  possuiFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import type { Alvo } from '#regras/lixo/alvos/alvos';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import {
  arvoreDaSombra,
  deslizarPonto,
  lugarSujo,
  podeLavarLugares,
} from '#regras/parque/metas-dos-pedidos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ehLimpoEmVolta, etapaDoConserto } from '#regras/reabertura/consertos';
import { pontoDaPorta } from '#regras/reabertura/lojas';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** A ferramenta é dela e o alvo não está travado (o concreto espera outras áreas). */
const pegavel = (estado: EstadoDoJogo, alvo: Alvo): boolean =>
  // Solto se cata com as mãos ou passando a ferramenta de chão, seja qual for o material.
  alvo.tipo === 'loose' ||
  (possuiFerramenta(estado.ferramentas, ferramentaNecessaria(alvo, estado.ferramentas)) &&
    areasParaLiberar(estado, alvo) === 0);

const vivo = (alvo: Alvo): boolean => alvo.pecasRestantes > 0;

/** O primeiro alvo vivo de um tipo que a ferramenta da pessoa tira. */
function primeiroAlvo(estado: EstadoDoJogo, tipo: 'big' | 'pile', modelo?: NomeDoModelo): number {
  return estado.alvos.findIndex(
    (t) => t.tipo === tipo && (!modelo || t.model === modelo) && vivo(t) && pegavel(estado, t),
  );
}

/**
 * Dá para deixar este círculo limpo com o que a pessoa tem? Um monte de fora também conta, se o
 * tamanho dele cobre a beirada. O ralo depende da área, e fica fora.
 */
function podeLimpar(estado: EstadoDoJogo, x: number, z: number, raio: number): boolean {
  return estado.alvos.every((alvo) => {
    if (!vivo(alvo) || alvo.tipo === 'loose') return true;
    if (Math.hypot(alvo.x - x, alvo.z - z) > raio + RAIO_DO_ALVO_EM_METROS.pile) return true;
    return alvo.tipo !== 'drain' && pegavel(estado, alvo);
  });
}

/** A primeira loja fechada com sujeira diante da porta: sem isso o pedido se cumpriria sozinho. */
function portaSuja(estado: EstadoDoJogo, raio: number): { x: number; z: number } | null {
  for (const [indice, aberto] of estado.reabertura.shopOpen.entries()) {
    if (aberto) continue;
    const porta = pontoDaPorta(dadosDe(estado), indice);
    if (ehLimpoEmVolta(estado, porta.x, porta.z, raio)) continue;
    if (podeLimpar(estado, porta.x, porta.z, raio)) return porta;
  }
  return null;
}

/**
 * O pedaço de chão com lodo mais perto da pessoa, que ela consiga limpar. Olha só uma célula a cada
 * tantas: a grade tem 262 mil, e olhar todas travava a tela (F31).
 */
function zonaSuja(estado: EstadoDoJogo, raio: number): { x: number; z: number } | null {
  const { casas } = estado.lodo;
  let melhor: { x: number; z: number } | null = null;
  let melhorLonge = Number.POSITIVE_INFINITY;
  for (let linha = 0; linha < LODO.tamanhoDaGrade; linha += PEDIDO.casasDaAmostraDaZona) {
    for (let coluna = 0; coluna < LODO.tamanhoDaGrade; coluna += PEDIDO.casasDaAmostraDaZona) {
      if ((casas[linha * LODO.tamanhoDaGrade + coluna] ?? 0) <= 0) continue;
      const ponto = { x: xDaCelula(coluna), z: zDaCelula(linha) };
      const longe = Math.hypot(ponto.x - estado.jogador.x, ponto.z - estado.jogador.z);
      if (longe >= melhorLonge || !podeLimpar(estado, ponto.x, ponto.z, raio)) continue;
      melhor = ponto;
      melhorLonge = longe;
    }
  }
  return melhor;
}

/** A primeira barraca por montar cujo lugar a pessoa consegue limpar. */
function barracaParaMontagem(estado: EstadoDoJogo): { x: number; z: number } | null {
  const ponto = dadosDe(estado).consertos.find(
    (regras, indice) =>
      estado.reabertura.consertado[indice] !== true &&
      podeLimpar(estado, regras.x, regras.z, CONSERTO.raioLimpoEmMetros),
  );
  return ponto ?? null;
}

/** Quantas peças soltas e de monte a pessoa ainda consegue tirar. */
function pecasDentroAlcance(estado: EstadoDoJogo): number {
  let soma = 0;
  for (const alvo of estado.alvos) {
    const enche = alvo.tipo === 'loose' || alvo.tipo === 'pile';
    if (enche && pegavel(estado, alvo)) soma += alvo.pecasRestantes;
  }
  return soma;
}

function podeLavar(estado: EstadoDoJogo, quantia: number): boolean {
  const manchas = estado.alvos.filter(
    (t) => vivo(t) && materialDe(t) === 'stain' && pegavel(estado, t),
  );
  return manchas.length >= quantia;
}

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
