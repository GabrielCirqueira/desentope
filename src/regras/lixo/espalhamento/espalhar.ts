// Sorteia onde cada lixo fica, pela semente da partida.

import type { NomeDoModelo } from '#configuracao/cena/modelos';
import { MODELO_DO_RALO } from '#configuracao/lixo/espalhamento';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { agruparPorTipo, criarContexto } from '#regras/lixo/espalhamento/contexto-da-area';
import { deitarManchas } from '#regras/lixo/espalhamento/deitar-manchas';
import { colocarPesados } from '#regras/lixo/espalhamento/espalhar-montes-e-grandes';
import { colocarSolto } from '#regras/lixo/espalhamento/espalhar-soltos';
import { colocarSujeira } from '#regras/lixo/espalhamento/espalhar-sujeira';
import { acharPontos, type Lugar } from '#regras/lixo/espalhamento/lugares';
import { definirAlvo } from '#regras/lixo/espalhamento/por-no-lugar';
import { acrescentarLatinhasAdormecidas } from '#regras/objetos-grandes/latinhas-da-maquina';
import { sorteioEm } from '#regras/partida/sorteio';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

function criarSorteio(semente: number): () => number {
  let indice = 0;
  return () => sorteioEm(semente, indice++);
}

function colocarArea(
  dados: DadosDaRegiao,
  alvos: readonly Alvo[],
  area: number,
  pontos: readonly Lugar[],
  sorteio: () => number,
  grandeUsado: Map<NomeDoModelo, number>,
): void {
  const contexto = criarContexto(dados, area, sorteio, grandeUsado);
  const grupo = agruparPorTipo(alvos, area);
  for (const ralo of grupo.drain) {
    definirAlvo(dados, ralo, contexto.center, MODELO_DO_RALO, sorteio, { rotationY: 0 });
  }
  colocarPesados(contexto, grupo, area);
  colocarSujeira(contexto, grupo, pontos);
  colocarSolto(contexto, grupo, area, pontos);
}

/** Espalha todos os alvos da região. A mesma semente dá sempre a mesma região. */
export function colocarAlvos(dados: DadosDaRegiao, alvos: Alvo[], semente: number): void {
  const sorteio = criarSorteio(semente);
  const pontos = acharPontos(dados);
  const grandeUsado = new Map<NomeDoModelo, number>();
  for (const area of dados.areas.keys()) {
    colocarArea(dados, alvos, area, pontos[area] ?? [], sorteio, grandeUsado);
  }
  deitarManchas(dados, alvos);
  acrescentarLatinhasAdormecidas(alvos);
}
