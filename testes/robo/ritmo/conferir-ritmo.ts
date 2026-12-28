// O que se cobra do ritmo de uma partida: tempo, esperas e quanto do tempo é limpando.
// Cada partida tem o próprio arquivo de teste, para rodarem ao mesmo tempo.

import { describe, expect, it } from 'vitest';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { METAS_DO_RITMO, ORDEM_DA_FERRAMENTA_DO_ROBO } from '#configuracao/partida/metas-de-ritmo';
import { type Corrida, pegarMaiorEspera, pegarMaiorPausa } from '../corrida';
import { comprarBem, type Strategy } from '../estrategias';
import { formatarRelatorio } from '../relatorio';
import { jogarCidade, jogarPraca } from '../robo';
import type { Rota } from '../rotas';

const metas = METAS_DO_RITMO;
const tocar = (escolher: Strategy, rota: Rota): Corrida =>
  jogarPraca(escolher, 1, rota, false, undefined, ORDEM_DA_FERRAMENTA_DO_ROBO);

const parte = (rodar: Corrida, ...activities: string[]): number =>
  activities.reduce((soma, atividade) => soma + (rodar.atividadeEmSegundos[atividade] ?? 0), 0) /
  rodar.totalEmSegundos;

/** Cada rota tem o seu mínimo: começar pelo difícil encurta a praça. */
const MINIMO_DA_ROTA: Record<Rota, number> = {
  easy: metas.pracaMinimaEmSegundos,
  random: metas.minimoSorteadoEmSegundos,
  expensive: metas.minimoCaroEmSegundos,
};

/** Joga a praça numa rota e cobra as metas dela. */
export function conferirPraca(nome: string, rota: Rota, escolher: Strategy = comprarBem): void {
  const rodar = tocar(escolher, rota);
  // `make balance` mostra as tabelas.
  if (import.meta.env.MODE === 'balance') console.log(formatarRelatorio(nome, rodar));
  describe(`ritmo: ${nome}`, () => {
    it('termina, com as 8 áreas, dentro da duração', () => {
      expect(rodar.estado.finale.etapa).toBe('done');
      expect(rodar.fimDaAreaEmSegundos).toHaveLength(AREAS.length);
      expect(rodar.totalEmSegundos).toBeGreaterThanOrEqual(MINIMO_DA_ROTA[rota]);
      expect(rodar.totalEmSegundos).toBeLessThanOrEqual(metas.pracaMaximaEmSegundos);
    });

    it('a primeira compra sai cedo', () => {
      expect(rodar.compraEmSegundos[0]).toBeLessThanOrEqual(metas.primeiraCompraMaximaEmSegundos);
    });

    it('nunca fica tempo demais sem comprar nem sem novidade', () => {
      expect(pegarMaiorEspera(rodar)).toBeLessThanOrEqual(metas.esperaMaximaEmSegundos);
      expect(pegarMaiorPausa(rodar)).toBeLessThanOrEqual(metas.paradoMaximoEmSegundos);
    });

    it('o Pegador libera logo na Praça', () => {
      expect(rodar.pegadorLiberadoEmSegundos).toBeLessThanOrEqual(
        metas.pegadorLiberadoMaximoEmSegundos,
      );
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
}

/** Joga as três regiões. `reabre`: também conserta, reabre lojas e atende pedidos. */
export function conferirCidade(nome: string, reabre: boolean): void {
  const minimo = reabre ? metas.todaCidadeMinimaEmSegundos : metas.cidadeMinimaEmSegundos;
  const maximo = reabre ? metas.todaCidadeMaximaEmSegundos : metas.cidadeMaximaEmSegundos;
  describe(`ritmo: cidade ${nome}`, () => {
    const rodar = jogarCidade(comprarBem, 1, reabre, ORDEM_DA_FERRAMENTA_DO_ROBO);
    const praca = Number(rodar.marcas[0]?.split(' ').at(-1));

    it('as três regiões terminam dentro da duração', () => {
      expect(rodar.marcas.at(-1)).toBe('encerrou true');
      expect(rodar.totalEmSegundos).toBeGreaterThanOrEqual(minimo);
      expect(rodar.totalEmSegundos).toBeLessThanOrEqual(maximo);
    });

    it('na Feira não se vende o tempo todo', () => {
      const { segundos, vendas } = rodar.feira;
      expect(segundos / vendas).toBeGreaterThanOrEqual(metas.entreVendasNaFeiraMinimoEmSegundos);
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
}
