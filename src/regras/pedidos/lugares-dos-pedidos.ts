// Onde há algo que um pedido pode pedir: monte, porta suja, chão com lodo.

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { LODO } from '#configuracao/lodo/lodo';
import { PEDIDO } from '#configuracao/pedidos/pedidos';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import {
  ferramentaNecessaria,
  materialDe,
  possuiFerramenta,
} from '#regras/ferramentas/comum/posse-e-troca';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { areasParaLiberar } from '#regras/lixo/areas/area-presa';
import { SEM_ZONA, xDaCelula, zDaCelula } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { ehLugarLimpo } from '#regras/pedidos/falta-no-pedido';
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
export function primeiroAlvo(
  estado: EstadoDoJogo,
  tipo: 'big' | 'pile',
  modelo?: NomeDoModelo,
): number {
  return estado.alvos.findIndex(
    (t) => t.tipo === tipo && (!modelo || t.model === modelo) && vivo(t) && pegavel(estado, t),
  );
}

/**
 * Dá para deixar este círculo limpo com o que a pessoa tem? Um monte de fora também conta, se o
 * tamanho dele cobre a beirada. O ralo depende da área, e fica fora.
 */
export function podeLimpar(estado: EstadoDoJogo, x: number, z: number, raio: number): boolean {
  return estado.alvos.every((alvo) => {
    if (!vivo(alvo) || alvo.tipo === 'loose') return true;
    if (Math.hypot(alvo.x - x, alvo.z - z) > raio + RAIO_DO_ALVO_EM_METROS.pile) return true;
    return alvo.tipo !== 'drain' && pegavel(estado, alvo);
  });
}

/**
 * A porta da loja citada, se dá para limpar em volta. Já limpa, alguém passa com o pé sujo: por
 * isso ela sempre serve.
 */
export function portaDaLoja(estado: EstadoDoJogo, loja: string, raio: number) {
  const indice = dadosDe(estado).lojas.findIndex(({ chaveDoNome }) => chaveDoNome === loja);
  if (indice < 0) return null;
  const porta = pontoDaPorta(dadosDe(estado), indice);
  return podeLimpar(estado, porta.x, porta.z, raio) ? porta : null;
}

/**
 * O pedaço de chão com lodo mais perto da pessoa, que ela consiga limpar. Olha só uma célula a cada
 * tantas: a grade tem 262 mil, e olhar todas travava a tela.
 */
export function zonaSuja(estado: EstadoDoJogo, raio: number): { x: number; z: number } | null {
  const { casas, zonas } = estado.lodo;
  let melhor: { x: number; z: number } | null = null;
  let melhorLonge = Number.POSITIVE_INFINITY;
  for (let linha = 0; linha < LODO.tamanhoDaGrade; linha += PEDIDO.casasDaAmostraDaZona) {
    for (let coluna = 0; coluna < LODO.tamanhoDaGrade; coluna += PEDIDO.casasDaAmostraDaZona) {
      const k = linha * LODO.tamanhoDaGrade + coluna;
      if ((casas[k] ?? 0) <= 0 || zonas[k] === SEM_ZONA) continue;
      const ponto = { x: xDaCelula(coluna), z: zDaCelula(linha) };
      const longe = Math.hypot(ponto.x - estado.jogador.x, ponto.z - estado.jogador.z);
      if (longe >= melhorLonge || !podeLimpar(estado, ponto.x, ponto.z, raio)) continue;
      melhor = ponto;
      melhorLonge = longe;
    }
  }
  return melhor && !ehLugarLimpo(estado, melhor.x, melhor.z, raio) ? melhor : null;
}

/** A primeira barraca por montar cujo lugar a pessoa consegue limpar. */
export function barracaParaMontagem(estado: EstadoDoJogo): { x: number; z: number } | null {
  const ponto = dadosDe(estado).consertos.find(
    (regras, indice) =>
      estado.reabertura.consertado[indice] !== true &&
      podeLimpar(estado, regras.x, regras.z, CONSERTO.raioLimpoEmMetros),
  );
  return ponto ?? null;
}

/** Quantas peças soltas e de monte a pessoa ainda consegue tirar. */
export function pecasDentroAlcance(estado: EstadoDoJogo): number {
  let soma = 0;
  for (const alvo of estado.alvos) {
    const enche = alvo.tipo === 'loose' || alvo.tipo === 'pile';
    if (enche && pegavel(estado, alvo)) soma += alvo.pecasRestantes;
  }
  return soma;
}

export function podeLavar(estado: EstadoDoJogo, quantia: number): boolean {
  const manchas = estado.alvos.filter(
    (t) => vivo(t) && materialDe(t) === 'stain' && pegavel(estado, t),
  );
  return manchas.length >= quantia;
}
