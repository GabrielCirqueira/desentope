// O último nível que cada ponto da cidade permite existe e cabe no bolso.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import type { IdDaFerramentaDeGari } from '#configuracao/ferramentas/comum/ferramentas';
import { TETOS_POR_FASE } from '#configuracao/ferramentas/comum/tetos';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { pegarCustoDaMelhoria } from '#regras/comercio/melhorias';
import { pegarNumeros } from '#regras/comercio/numeros-das-melhorias';
import { estaLiberada, pegarCustoDaFerramenta } from '#regras/ferramentas/comum/posse-e-troca';
import { limiteDoNivelDaFerramenta } from '#regras/ferramentas/comum/teto-do-nivel';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

/** Os seis pontos, com a mochila que se costuma ter em cada um. */
const PONTOS: readonly [IdDaRegiao, number, number][] = [
  ['plaza', 2, 4],
  ['plaza', 4, 7],
  ['market', 0, 10],
  ['market', 3, 13],
  ['park', 0, 15],
  ['park', 3, 18],
];
const FERRAMENTAS = Object.keys(TETOS_POR_FASE) as IdDaFerramentaDeGari[];

it.each(PONTOS.map((ponto, i) => [...ponto, i] as const))(
  '%s com %i áreas: o teto é o da tabela e cabe em 6 mochilas',
  (regiao, areas, mochila, coluna) => {
    const estado = montarEstado({ regiao, areas, niveis: { backpack: mochila } });
    const preco = dadosDe(estado).areas.find((_, i) => !estado.areas[i]?.done)?.dinheiroPorPeca;
    const bolso = 6 * pegarNumeros(estado.niveis).capacidade * (preco ?? 0);
    for (const id of FERRAMENTAS) {
      const teto = limiteDoNivelDaFerramenta(estado, id);
      expect(teto, id).toBe(TETOS_POR_FASE[id]?.[coluna]);
      if (!estaLiberada(estado, id)) continue;
      estado.ferramentas.niveis[id] = teto - 1;
      const custo =
        id === 'scrubber'
          ? pegarCustoDaMelhoria('size', teto - 2, estado.versaoDoMapa)
          : pegarCustoDaFerramenta(estado, id);
      expect(custo, `${id} ${teto}`).toBeLessThanOrEqual(bolso);
      delete estado.ferramentas.niveis[id];
    }
  },
);
