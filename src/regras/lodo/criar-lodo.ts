// O lodo de uma partida nova: tudo sujo.

import { LODO } from '#configuracao/lodo/lodo';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { type Lodo, recontar } from '#regras/lodo/grade-do-lodo';
import { pegarZonas } from '#regras/lodo/lodo-que-conta';
import { cobrirCasas } from '#regras/lodo/protecao-do-lodo';
import type { DadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export function criarLodo(dados: DadosDaRegiao, alvos: readonly Alvo[]): Lodo {
  const lodo: Lodo = {
    casas: new Uint8Array(LODO.tamanhoDaGrade * LODO.tamanhoDaGrade).fill(LODO.full),
    esquerda: new Array<number>(dados.zonasDoLodo).fill(0),
    total: new Array<number>(dados.zonasDoLodo).fill(0),
    cobertura: cobrirCasas(alvos),
    version: 1,
    zonas: pegarZonas(dados),
    espessura: dados.espessuraDoLodo,
  };
  recontar(lodo);
  return lodo;
}
