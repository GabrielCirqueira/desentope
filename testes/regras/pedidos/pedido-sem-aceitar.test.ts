// O que o cartão pede já vale, com conversa ou sem, e paga uma vez só.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { LIMITES } from '#aplicacao/partida/armazenamento';
import { PEDIDO, PEDIDOS } from '#configuracao/pedidos/pedidos';
import { empacotarSalvamento, interpretarSalvamento } from '#plataforma/partida-salva/conferir';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { poseDoMorador } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import type { EventoDoJogo } from '#regras/partida/eventos';
import { restaurarEstado, tirarRetrato } from '#regras/partida/partida-salva';
import { ficarNaCacamba } from '../../apoio/parar-diante';
import { passo } from '../../apoio/passo-vigiado';

const PREMIO = 1000;
const LONGE = { x: 0, z: 22 };

/** Um pedido no cartão, com a pessoa longe de quem pediu. */
function comPedido(id: string): EstadoDoJogo {
  const estado = montarEstado({ areas: 2, consertos: [0, 1], minutos: 20 });
  Object.assign(estado.jogador, LONGE);
  passo(estado, [], 1);
  Object.assign(estado.reabertura.pedido, {
    etapa: 'offered',
    regra: PEDIDOS.findIndex((regras) => regras.id === id),
    mandante: 'cida',
    premioEmDinheiro: PREMIO,
    progresso: 0,
    indiceDoAlvo: -1,
    xDoPonto: 0,
    zDoPonto: 0,
    visto: false,
    aceitoEmSegundos: estado.segundosJogados,
  });
  return estado;
}

/** Enche a mochila e segura E na caçamba até ela esvaziar. */
function venderCheia(estado: EstadoDoJogo): EventoDoJogo[] {
  estado.backpack.fill(0);
  estado.backpack[0] = pegarNumerosDe(estado).capacidade;
  ficarNaCacamba(estado);
  const eventos = [...passo(estado, [], 0.1)];
  for (let n = 0; n < 100; n++) eventos.push(...passo(estado, [{ type: 'segurarE' }], 0.1));
  return [...eventos, ...passo(estado, [], 0.1)];
}

const pagos = (eventos: readonly EventoDoJogo[]) =>
  eventos.filter((evento) => evento.type === 'pedidoCumprido');

/** Vai até quem pediu e aperta E. */
function conversar(estado: EstadoDoJogo): void {
  const pose = poseDoMorador(estado, 'cida');
  Object.assign(estado.jogador, { x: pose?.x, z: pose?.z });
  passo(estado, [], 0.1);
  passo(estado, [{ type: 'segurarE' }], 0.1);
}

const reabrir = (estado: EstadoDoJogo): EstadoDoJogo => {
  const lido = interpretarSalvamento(empacotarSalvamento(tirarRetrato(estado)), LIMITES);
  const volta = lido && restaurarEstado(lido);
  if (!volta) throw new Error('a partida não abriu');
  return volta;
};

it('vender uma mochila cheia com o pedido na tela paga uma vez, e só uma', () => {
  const estado = comPedido('manoel-sell');
  const primeira = pagos(venderCheia(estado));
  expect(primeira).toMatchObject([{ dinheiro: PREMIO, mandante: 'cida' }]);
  expect(pagos(venderCheia(estado))).toHaveLength(0);
});

it('conversar é opcional e dá 10% a mais', () => {
  const estado = comPedido('manoel-sell');
  conversar(estado);
  expect(estado.reabertura.pedido.etapa).toBe('accepted');
  expect(pagos(venderCheia(estado))).toMatchObject([{ dinheiro: PREMIO * PEDIDO.fatorDaConversa }]);
});

it('o prazo só corre depois da conversa', () => {
  const semConversa = comPedido('manoel-curb');
  semConversa.reabertura.pedido.progresso = 5;
  expect(pagos(passo(semConversa, [], 0.1))).toMatchObject([{ dinheiro: PREMIO }]);
  const estado = comPedido('manoel-curb');
  estado.segundosJogados += 200;
  conversar(estado);
  estado.reabertura.pedido.progresso = 5;
  expect(pagos(passo(estado, [], 0.1))).toMatchObject([
    { dinheiro: 2 * PREMIO * PEDIDO.fatorDaConversa },
  ]);
});

it('recusa-se com um clique; afastar-se não recusa; quem já começou não perde', () => {
  const estado = comPedido('jorge-tires');
  estado.reabertura.pedido.visto = true;
  for (let n = 0; n < 60; n++) passo(estado, [], 1);
  expect(estado.reabertura.pedido.etapa).toBe('offered');
  estado.reabertura.pedido.progresso = 3;
  for (let n = 0; n < PEDIDO.esperaEmSegundos; n++) passo(estado, [], 1);
  expect(estado.reabertura.pedido).toMatchObject({ etapa: 'offered', progresso: 3 });
  passo(estado, [{ type: 'recusarPedido' }], 0.1);
  expect(estado.reabertura.pedido.etapa).toBe('none');
});

it('a partida salva com pedido no cartão ou já conversado abre e paga', () => {
  for (const etapa of ['offered', 'accepted'] as const) {
    const estado = comPedido('manoel-sell');
    estado.reabertura.pedido.etapa = etapa;
    const aberto = reabrir(estado);
    expect(aberto.reabertura.pedido).toEqual(estado.reabertura.pedido);
    expect(pagos(venderCheia(aberto))).toHaveLength(1);
  }
});
