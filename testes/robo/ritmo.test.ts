// O ritmo da partida: tempo de cada região, esperas e quanto do tempo é limpando.

import { describe, expect, it } from 'vitest';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { METAS_DO_RITMO, ORDEM_DA_FERRAMENTA_DO_ROBO } from '#configuracao/partida/metas-de-ritmo';
import { type Corrida, pegarMaiorEspera, pegarMaiorPausa } from './corrida';
import { comprarBem, comprarNoSorteio, type Strategy } from './estrategias';
import { formatarRelatorio } from './relatorio';
import { jogarCidade, jogarPraca } from './robo';
import { ROTAS, type Rota } from './rotas';

const metas = METAS_DO_RITMO;
const tocar = (escolher: Strategy, rota: Rota): Corrida =>
  jogarPraca(escolher, 1, rota, false, undefined, ORDEM_DA_FERRAMENTA_DO_ROBO);

const runs: [string, Rota, Corrida][] = [
  ...ROTAS.map((rota): [string, Rota, Corrida] => [`rota ${rota}`, rota, tocar(comprarBem, rota)]),
  ['compra ao acaso', 'easy', tocar(comprarNoSorteio(1), 'easy')],
];

// `npm run balance` roda só este arquivo e mostra as tabelas.
if (import.meta.env.MODE === 'balance') {
  for (const [nome, , rodar] of runs) console.log(formatarRelatorio(nome, rodar));
}

const parte = (rodar: Corrida, ...activities: string[]): number =>
  activities.reduce((soma, atividade) => soma + (rodar.atividadeEmSegundos[atividade] ?? 0), 0) /
  rodar.totalEmSegundos;

describe.each(runs)('ritmo: %s', (_nome, rota, rodar) => {
  it('termina, com as 8 áreas, dentro da duração', () => {
    const minimo = rota === 'easy' ? metas.pracaMinimaEmSegundos : metas.minimoCaroEmSegundos;
    expect(rodar.estado.finale.etapa).toBe('done');
    expect(rodar.fimDaAreaEmSegundos).toHaveLength(AREAS.length);
    expect(rodar.totalEmSegundos).toBeGreaterThanOrEqual(minimo);
    expect(rodar.totalEmSegundos).toBeLessThanOrEqual(metas.pracaMaximaEmSegundos);
  });

  it('a primeira compra sai cedo', () => {
    expect(rodar.compraEmSegundos[0]).toBeLessThanOrEqual(metas.primeiraCompraMaximaEmSegundos);
  });

  it('nunca fica tempo demais sem comprar nem sem novidade', () => {
    expect(pegarMaiorEspera(rodar)).toBeLessThanOrEqual(metas.esperaMaximaEmSegundos);
    expect(pegarMaiorPausa(rodar)).toBeLessThanOrEqual(metas.paradoMaximoEmSegundos);
  });

  // Era "limpar é metade do jogo": hoje limpar lodo é uma ferramenta entre nove.
  it('o jogo é mexer na sujeira, e vender é pouco', () => {
    const trabalho = parte(rodar, 'clean', 'pass', 'pile', 'big', 'drain');
    expect(trabalho).toBeGreaterThanOrEqual(metas.parteDoTrabalhoMinimo);
    expect(parte(rodar, 'sell')).toBeLessThanOrEqual(metas.parteDaVendaMaxima);
  });

  // Até 4 minutos com a mesma ferramenta.
  it('nada dura tempo demais seguido', () => {
    expect(rodar.maiorSequenciaEmSegundos).toBeLessThanOrEqual(metas.sequenciaMaximaEmSegundos);
  });
});

describe.each([
  ['só limpando', false, metas.cidadeMinimaEmSegundos, metas.cidadeMaximaEmSegundos],
  ['fazendo tudo', true, metas.todaCidadeMinimaEmSegundos, metas.todaCidadeMaximaEmSegundos],
] as const)('ritmo: cidade %s', (_nome, reabre, minimo, maximo) => {
  const rodar = jogarCidade(comprarBem, 1, reabre, ORDEM_DA_FERRAMENTA_DO_ROBO);
  const praca = Number(rodar.marcas[0]?.split(' ').at(-1));

  it('as três regiões terminam dentro da duração', () => {
    expect(rodar.marcas.at(-1)).toBe('encerrou true');
    expect(rodar.totalEmSegundos).toBeGreaterThanOrEqual(minimo);
    expect(rodar.totalEmSegundos).toBeLessThanOrEqual(maximo);
  });

  it('a praça desta partida também', () => {
    expect(praca).toBeGreaterThanOrEqual(
      reabre ? metas.todaPracaMinimaEmSegundos : metas.pracaMinimaEmSegundos,
    );
    expect(praca).toBeLessThanOrEqual(
      reabre ? metas.todaPracaMaximaEmSegundos : metas.pracaMaximaEmSegundos,
    );
  });
});
