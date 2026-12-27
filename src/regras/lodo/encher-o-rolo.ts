// A onda de lama na frente do Escovão: enche com o que sai e se desfaz ao virar ou soltar. Não paga nada.
import { LODO } from '#configuracao/lodo/lodo';
import { ROLO_DE_LODO as ROLO } from '#configuracao/lodo/sensacao-de-limpar';
import { CELULA_EM_METROS } from '#regras/lodo/lodo-que-conta';
import type { EstadoDoJogo } from '#regras/partida/estado';

export interface Onda {
  /** De 0 a 1. */
  cheia: number;
  /** Quantas vezes já se desfez em torrões, e de que tamanho estava na última. */
  desfeitas: number;
  tamanhoDesfeito: number;
  /** Para onde a pessoa vinha olhando, com atraso: virar de repente desfaz a onda. */
  giroGuardado: number;
}

export const criarOnda = (): Onda => ({
  cheia: 0,
  desfeitas: 0,
  tamanhoDesfeito: 0,
  giroGuardado: 0,
});

const virar = (radianos: number) => Math.atan2(Math.sin(radianos), Math.cos(radianos));

/** Verdadeiro quando a pessoa virou demais de uma vez. */
function virouDemais(onda: Onda, giro: number, dtEmSegundos: number): boolean {
  const diferenca = virar(giro - onda.giroGuardado);
  if (Math.abs(diferenca) > (ROLO.viradaQueDesfazEmGraus * Math.PI) / 180) {
    onda.giroGuardado = giro;
    return true;
  }
  onda.giroGuardado += diferenca * Math.min(1, ROLO.acompanhamentoPorSegundo * dtEmSegundos);
  return false;
}

function desfazer(onda: Onda): void {
  if (onda.cheia >= ROLO.parteMinimaParaTorroes) {
    onda.desfeitas += 1;
    onda.tamanhoDesfeito = onda.cheia;
  }
  onda.cheia = 0;
}

/** Chamada depois de limpar: `tirado` já é o deste passo. */
export function atualizarOnda(
  estado: EstadoDoJogo,
  larguraEmMetros: number,
  dtEmSegundos: number,
): void {
  const { onda, limpando, tirado } = estado.ferramentaDoChao;
  const virou = virouDemais(onda, estado.jogador.giro, dtEmSegundos);
  if (!limpando || virou) {
    desfazer(onda);
    return;
  }
  if (tirado <= 0) {
    onda.cheia = Math.max(0, onda.cheia - ROLO.minguaPorSegundo * dtEmSegundos);
    return;
  }
  const areaEmMetros = (tirado / LODO.full) * CELULA_EM_METROS * CELULA_EM_METROS;
  onda.cheia = Math.min(1, onda.cheia + areaEmMetros / (larguraEmMetros * ROLO.metrosAteEncher));
}
