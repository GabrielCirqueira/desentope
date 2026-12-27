// O começo da feira anima: a mochila cheia vale mais que na praça e a primeira barraca sobe logo.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { AREAS_DA_FEIRA } from '#configuracao/feira/areas-da-feira';
import { AREAS_DO_PARQUE } from '#configuracao/parque/areas-do-parque';
import { VANTAGENS } from '#configuracao/reabertura/lojas';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { pegarValorDaMochila } from '#regras/comercio/venda';
import { listarCapitulos } from '#regras/missoes/capitulos';
import { criarCorrida, criarSessao } from '../../robo/corrida';
import { comprarBem } from '../../robo/estrategias';
import { limparEmVoltaConsertos } from '../../robo/limpar-perto-dos-consertos';

/** As melhorias do vídeo do dono: a mochila cheia de metal rendia uns $25.850 na praça. */
const DO_VIDEO = { size: 9, strength: 14, speed: 6, backpack: 9 };

it('a mochila cheia da primeira área rende de $25.000 a $32.000', () => {
  const estado = montarEstado({ regiao: 'market', areas: 0, niveis: DO_VIDEO });
  estado.backpack[0] = Math.floor(pegarNumerosDe(estado).capacidade * VANTAGENS.fatorDaMochila);
  expect(pegarValorDaMochila(estado)).toBeGreaterThanOrEqual(25_000);
  expect(pegarValorDaMochila(estado)).toBeLessThanOrEqual(32_000);
});

it('cada área paga mais que a anterior, e o parque começa acima da média da feira', () => {
  const feira = AREAS_DA_FEIRA.map((area) => area.dinheiroPorPeca);
  const parque = AREAS_DO_PARQUE.map((area) => area.dinheiroPorPeca);
  for (const precos of [feira, parque])
    for (let i = 1; i < precos.length; i++)
      expect(precos[i]).toBeGreaterThan(precos[i - 1] as number);
  expect(parque[0]).toBeGreaterThan(feira.reduce((soma, preco) => soma + preco, 0) / feira.length);
});

it('o primeiro objetivo é a barraca do portão, e o robô a monta em até 5 minutos', () => {
  const estado = montarEstado({ regiao: 'market', areas: 0, niveis: DO_VIDEO, dinheiro: 400 });
  const capitulo = listarCapitulos(estado, null)[0];
  expect(capitulo?.passos[capitulo.passoAtual]).toMatchObject({ tipo: 'repair', indice: 0 });
  const corrida = criarCorrida(estado);
  const sessao = criarSessao(corrida, comprarBem, { reabre: true, carrinho: true });
  limparEmVoltaConsertos(sessao, 0);
  expect(estado.reabertura.consertado[0]).toBe(true);
  expect(corrida.totalEmSegundos).toBeLessThanOrEqual(300);
});
