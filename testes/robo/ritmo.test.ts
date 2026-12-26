import { describe, expect, it } from 'vitest';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { METAS_DO_RITMO, ORDEM_DA_FERRAMENTA_DO_ROBO } from '#configuracao/partida/metas-de-ritmo';
import { comprarBem, comprarNoSorteio, type Strategy } from './estrategias';
import { formatarRelatorio } from './relatorio';
import {
  type Corrida,
  jogarCidade,
  jogarPraca,
  pegarMaisLongoEspera,
  pegarMaisLongoParado,
} from './robo';
import { ROUTES, type Route } from './rotas';

const metas = METAS_DO_RITMO;
const tocar = (escolher: Strategy, route: Route): Corrida =>
  jogarPraca(escolher, 1, route, false, undefined, ORDEM_DA_FERRAMENTA_DO_ROBO);

const runs: [string, Route, Corrida][] = [
  ...ROUTES.map((route): [string, Route, Corrida] => [
    `rota ${route}`,
    route,
    tocar(comprarBem, route),
  ]),
  ['compra ao acaso', 'easy', tocar(comprarNoSorteio(1), 'easy')],
];

// `npm run balance` roda só este arquivo e mostra as tabelas.
if (import.meta.env.MODE === 'balance') {
  for (const [nome, , rodar] of runs) console.log(formatarRelatorio(nome, rodar));
}

const parte = (rodar: Corrida, ...activities: string[]): number =>
  activities.reduce((soma, atividade) => soma + (rodar.atividadeEmSegundos[atividade] ?? 0), 0) /
  rodar.totalEmSegundos;

describe.each(runs)('ritmo: %s', (_nome, route, rodar) => {
  it('termina, com as 8 áreas, dentro da duração', () => {
    const minimo = route === 'easy' ? metas.pracaMinimaEmSegundos : metas.minimoCaroEmSegundos;
    expect(rodar.estado.finale.etapa).toBe('done');
    expect(rodar.fimDaAreaEmSegundos).toHaveLength(AREAS.length);
    expect(rodar.totalEmSegundos).toBeGreaterThanOrEqual(minimo);
    expect(rodar.totalEmSegundos).toBeLessThanOrEqual(metas.pracaMaximaEmSegundos);
  });

  it('a primeira compra sai cedo', () => {
    expect(rodar.compraEmSegundos[0]).toBeLessThanOrEqual(metas.primeiraCompraMaximaEmSegundos);
  });

  it('nunca fica tempo demais sem comprar nem sem novidade', () => {
    expect(pegarMaisLongoEspera(rodar)).toBeLessThanOrEqual(metas.esperaMaximaEmSegundos);
    expect(pegarMaisLongoParado(rodar)).toBeLessThanOrEqual(metas.paradoMaximoEmSegundos);
  });

  // Era "limpar é metade do jogo": hoje limpar lodo é uma ferramenta entre nove (lote 8).
  it('o jogo é mexer na sujeira, e vender é pouco', () => {
    const trabalho = parte(rodar, 'clean', 'pass', 'pile', 'big', 'drain');
    expect(trabalho).toBeGreaterThanOrEqual(metas.parteDoTrabalhoMinimo);
    expect(parte(rodar, 'sell')).toBeLessThanOrEqual(metas.parteDaVendaMaxima);
  });

  // Era de 3 minutos por ação; o lote 8 pede até 4 com a mesma ferramenta.
  it('nada dura tempo demais seguido', () => {
    expect(rodar.maisLongoSequenciaEmSegundos).toBeLessThanOrEqual(metas.sequenciaMaximaEmSegundos);
  });
});

describe.each([
  ['só limpando', false, metas.cidadeMinimaEmSegundos, metas.cidadeMaximaEmSegundos],
  ['fazendo tudo', true, metas.todaCidadeMinimaEmSegundos, metas.todaCidadeMaximaEmSegundos],
] as const)('ritmo: cidade %s', (_nome, revive, minimo, maximo) => {
  const rodar = jogarCidade(comprarBem, 1, revive, ORDEM_DA_FERRAMENTA_DO_ROBO);
  const praca = Number(rodar.marcas[0]?.split(' ').at(-1));

  it('as três regiões terminam dentro da duração', () => {
    expect(rodar.marcas.at(-1)).toBe('encerrou true');
    expect(rodar.totalEmSegundos).toBeGreaterThanOrEqual(minimo);
    expect(rodar.totalEmSegundos).toBeLessThanOrEqual(maximo);
  });

  it('a praça desta partida também', () => {
    expect(praca).toBeGreaterThanOrEqual(
      revive ? metas.todaPracaMinimaEmSegundos : metas.pracaMinimaEmSegundos,
    );
    expect(praca).toBeLessThanOrEqual(
      revive ? metas.todaPracaMaximaEmSegundos : metas.pracaMaximaEmSegundos,
    );
  });
});
