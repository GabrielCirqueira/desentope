// Os modelos que o jogo carrega, num lugar só: a abertura os pede daqui, e a montagem da versão
// final leva só estes.

import { MODELOS, type NomeDoModelo } from '#configuracao/cena/modelos';
import { MATERIAIS } from '#configuracao/lixo/resistencia';
import { MODELOS_DO_CHAO } from '#configuracao/lodo/escovoes';
import { AJUSTES_DA_QUALIDADE } from '#configuracao/qualidade/niveis';
import { type DirecaoDosModelos, pastaDoModelo } from '#configuracao/qualidade/pastas-dos-modelos';
import { IDS_DA_REGIAO } from '#configuracao/regioes/regioes';
import { FAIXAS } from '#configuracao/som/musicas';
import { SONS } from '#configuracao/som/sons';
import {
  pegarModelosDaArea,
  pegarModelosDaFerramenta,
  pegarModelosDaPraca,
  pegarModelosDoAlvo,
  pegarModelosDoAlvoDetalhado,
  pegarModelosDoRaro,
} from '#desenho/lixo/pecas/modelos-dos-lixos';
import { pegarModelosDaReabertura } from '#desenho/reabertura/itens-da-reabertura';
import { pegarModelosDaRegiao } from '#desenho/regioes/regiao';

/** As ferramentas de chão e o placar. */
const pegarModelosDoChao = (): NomeDoModelo[] => [
  ...Object.values(MODELOS_DO_CHAO).map((entrada) => entrada.model),
  'scoreboard',
  'fountain',
];

/** Os que vêm da pasta do nível de qualidade. */
export const modelosPrincipais = (): NomeDoModelo[] => [
  ...pegarModelosDaArea(MATERIAIS.length),
  ...pegarModelosDaFerramenta(),
  ...pegarModelosDoRaro(),
  ...pegarModelosDoAlvo(),
  ...pegarModelosDoChao(),
];

/**
 * Os que vêm sempre da pasta leve: o mapa da praça só existe nela (a versão normal dele nunca é
 * desenhada), e os alvos a usam de longe.
 */
export const modelosDaLuz = (): NomeDoModelo[] => [
  ...pegarModelosDoAlvoDetalhado(),
  ...pegarModelosDaPraca(),
  ...pegarModelosDaReabertura(),
];

/** Todo modelo e todo som da versão final, pelo caminho dentro de `public/`. */
export function arquivosUsados(): string[] {
  const caminhos = (pasta: DirecaoDosModelos, nomes: readonly NomeDoModelo[]): string[] =>
    MODELOS.filter(({ nome }) => nomes.includes(nome)).map(
      ({ caminho }) => `${pastaDoModelo(pasta, caminho)}/${caminho}`,
    );
  const regioes = IDS_DA_REGIAO.flatMap((id) => (id === 'plaza' ? [] : pegarModelosDaRegiao(id)));
  const cenario = [...modelosDaLuz(), ...regioes];
  const arquivos = [
    ...Object.values(AJUSTES_DA_QUALIDADE).flatMap((ajuste) => [
      ...caminhos(ajuste.direcaoDosModelos, modelosPrincipais()),
      ...caminhos(ajuste.direcaoDeLonge, cenario),
      ...(ajuste.cenarioDePertoEmMetros > 0 ? caminhos(ajuste.direcaoDosModelos, cenario) : []),
    ]),
    ...Object.values(SONS).flatMap((som) => som.arquivos),
    ...Object.values(FAIXAS).map((faixa) => faixa.arquivo),
  ];
  return [...new Set(arquivos)].sort();
}
