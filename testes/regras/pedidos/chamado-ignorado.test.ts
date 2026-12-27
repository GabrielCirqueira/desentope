// Chamado sem resposta dá lugar a outro e volta mais tarde; o conserto encaixa em três tempos.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { PEDIDO, PEDIDOS } from '#configuracao/pedidos/pedidos';
import { CONSERTO } from '#configuracao/reabertura/consertos';
import { limparZona } from '#regras/lodo/limpar-de-uma-vez';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { type ChaveDoTexto, t } from '#textos/textos';
import { passo } from '../../apoio/passo-vigiado';

it('ignorado por 4 minutos, sai um e entra outro; depois o primeiro pode voltar', () => {
  const estado = montarEstado({ areas: 2, consertos: [0, 1], minutos: 20 });
  Object.assign(estado.jogador, { x: 0, z: 22 });
  const vistos: { regra: number; em: number }[] = [];
  for (let n = 0; n < 40 * 60; n++)
    for (const evento of passo(estado, [], 1))
      if (evento.type === 'pedidoOferecido')
        vistos.push({ regra: evento.regra, em: estado.segundosJogados });
  expect(vistos.length).toBeGreaterThan(5);
  for (const [n, { regra, em }] of vistos.entries()) {
    const antes = vistos[n - 1];
    if (!antes) continue;
    expect(em - antes.em).toBeGreaterThanOrEqual(PEDIDO.esperaEmSegundos);
    expect(regra).not.toBe(antes.regra);
  }
  expect(new Set(vistos.map(({ regra }) => regra)).size).toBeLessThan(vistos.length);
});

it('todo chamado diz o que quer', () => {
  for (const { chaveDoTexto, quantia } of PEDIDOS) {
    const oQue = t(`${chaveDoTexto}.what` as ChaveDoTexto, { quantidade: quantia });
    expect(oQue).not.toMatch(/\{|request\./);
  }
});

it('o conserto leva de 2 a 3 segundos e encaixa em três tempos', () => {
  const estado = montarEstado({ limpo: 72, areas: 5, dinheiro: 500 });
  Object.assign(estado.jogador, { x: 3.8, z: 9.6 });
  const eventos: EventoDoJogo[] = [];
  let segundos = 0;
  for (const zona of estado.lodo.total.keys()) limparZona(estado.lodo, zona);
  while (!estado.reabertura.consertado[0] && segundos < 5) {
    eventos.push(...passo(estado, [{ type: 'segurarE' }], 1 / 60));
    segundos += 1 / 60;
  }
  expect(segundos).toBeCloseTo(CONSERTO.seguradaEmSegundos, 1);
  expect(eventos.filter(({ type }) => type === 'pecaEncaixada')).toHaveLength(3);
});
