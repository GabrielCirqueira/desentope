// Na partida nova cada lixo fica na fase da ferramenta dele, sem mudar a conta de cada área.
import { expect, it } from 'vitest';
import { ADUBO } from '#configuracao/parque/rega';
import type { IdDaRegiao } from '#configuracao/regioes/regioes';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { pegarEsconderijoDoRaro, pegarRarosDaArea } from '#regras/raros/raros';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';
import { criarLugar } from '#regras/regioes/guardar-regioes';

const alvosDe = (regiao: IdDaRegiao) => criarLugar(regiao, 3, 2).alvos;

it('não há madeira, concreto nem mancha na praça, nem concreto na feira', () => {
  const praca = alvosDe('plaza');
  const proibidos = praca.filter(
    (alvo) => alvo.material === 'wood' || alvo.material === 'concrete' || alvo.tipo === 'dirt',
  );
  expect(proibidos).toEqual([]);
  expect(alvosDe('market').filter((alvo) => alvo.material === 'concrete')).toEqual([]);
  const estado = criarEstadoInicial(3);
  for (let area = 0; area < 8; area++) {
    const tocas = pegarRarosDaArea(area).map((id) => pegarEsconderijoDoRaro(estado, id)?.indice);
    expect(new Set(tocas.filter((indice) => indice !== undefined)).size).toBe(3);
  }
});

it.each(['plaza', 'market', 'park'] as const)('%s: cada área tem o total de antes', (regiao) => {
  expect(dadosDaRegiao(regiao, 2).totaisDaArea).toEqual(dadosDaRegiao(regiao, 1).totaisDaArea);
});

it('a folha e a lama do parque pagam o adubo de todas as plantas com folga', () => {
  const parque = dadosDaRegiao('park', 2);
  const materiais: readonly string[] = ADUBO.materials;
  const rende = parque.areas.reduce(
    (soma, area, i) => soma + (materiais.includes(area.id) ? (parque.totaisDaArea[i] ?? 0) : 0),
    0,
  );
  const preciso = parque.consertos
    .filter((conserto) => conserto.plant)
    .reduce((s, c) => s + Math.ceil(c.precoEmDinheiro / ADUBO.dinheiroPorUnidade), 0);
  expect(rende).toBeGreaterThanOrEqual(preciso * 1.3);
});
