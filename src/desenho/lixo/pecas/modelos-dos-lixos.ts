// Quais modelos cada área, ferramenta e raro usa.
import type { NomeDoModelo } from '#configuracao/cena/modelos';
import {
  MODELOS_DO_MONTE_DA_FEIRA,
  MODELOS_DO_SOLTO_DA_FEIRA,
} from '#configuracao/feira/areas-da-feira';
import { SENSACAO_DA_FERRAMENTA } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import {
  MODELO_DO_RALO,
  MODELOS_DA_SUJEIRA,
  MODELOS_DO_GRANDE,
  MODELOS_DO_GRANDE_DA_FEIRA,
  MODELOS_DO_GRANDE_DO_PARQUE,
  MODELOS_DO_MONTE,
  MODELOS_DO_SOLTO,
} from '#configuracao/lixo/espalhamento';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { RAROS } from '#configuracao/raros/raros';
import { BASE_DA_PRACA, pegarModelosDoMapa } from '#configuracao/regioes/mapa';

/** Os lixos de cada camada em jogo. Todos carregam na abertura, para a troca não engasgar. */
export function pegarModelosDaArea(quantidadeDeAreas: number): NomeDoModelo[] {
  return MATERIAIS.slice(0, quantidadeDeAreas).flatMap((area) => area.modelosDoLixo);
}

export function pegarModelosDaFerramenta(): NomeDoModelo[] {
  return Object.values(SENSACAO_DA_FERRAMENTA).map((sensacao) => sensacao.model);
}

export function pegarModelosDoRaro(): NomeDoModelo[] {
  // A prateleira entra junto: a praça precisa dela desde o começo.
  return ['final-plug', 'shelf', ...RAROS.map((raro) => raro.id)];
}

/** Tudo o que o mapa da praça pede: o kit, os enfeites e os pontos de uso. */
export function pegarModelosDaPraca(): NomeDoModelo[] {
  return pegarModelosDoMapa(BASE_DA_PRACA);
}

/** Todo modelo que um alvo pode usar, para carregar na abertura. */
export function pegarModelosDoAlvo(): NomeDoModelo[] {
  const listas = [
    MODELOS_DO_SOLTO,
    MODELOS_DO_SOLTO_DA_FEIRA,
    MODELOS_DO_MONTE,
    MODELOS_DO_MONTE_DA_FEIRA,
    MODELOS_DO_GRANDE,
    MODELOS_DO_GRANDE_DA_FEIRA,
    MODELOS_DO_GRANDE_DO_PARQUE,
    MODELOS_DA_SUJEIRA,
  ];
  return [
    ...new Set([...listas.flatMap((lista) => lista.flat()), MODELO_DO_RALO, 'mixed' as const]),
  ];
}

/** Os que têm versão leve e normal: soltos, montes e objetos grandes. */
export function pegarModelosDoAlvoDetalhado(): NomeDoModelo[] {
  const listas = [
    MODELOS_DO_SOLTO,
    MODELOS_DO_SOLTO_DA_FEIRA,
    MODELOS_DO_MONTE,
    MODELOS_DO_MONTE_DA_FEIRA,
    MODELOS_DO_GRANDE,
    MODELOS_DO_GRANDE_DA_FEIRA,
    MODELOS_DO_GRANDE_DO_PARQUE,
  ];
  return [...new Set([...listas.flatMap((lista) => lista.flat()), 'mixed' as const])];
}
