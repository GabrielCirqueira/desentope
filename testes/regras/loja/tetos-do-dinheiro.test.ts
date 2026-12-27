// Limpar é o que mais rende: o raro e o pedido pagam até uma mochila cheia, e os materiais se parecem.
import { describe, expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { PEDIDO } from '#configuracao/pedidos/pedidos';
import { valorDaMochilaCheia } from '#regras/comercio/mochila-cheia';
import { valorDaPeca } from '#regras/comercio/venda';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { oferecerPedido } from '#regras/pedidos/pedidos';
import { pegarPremioDaMoedaDaRegiao } from '#regras/regioes/moedas-antigas';

/** As melhorias da partida do dono, com a renda alta e todas as barracas montadas. */
function rico(regiao: 'market' | 'park'): EstadoDoJogo {
  const estado = montarEstado({
    ...{ regiao, limpo: 20, minutos: 100 },
    niveis: { size: 9, strength: 14, speed: 5, backpack: 13 },
  });
  estado.reabertura.taxaDaRenda = 5000;
  // No parque, só a primeira muda: com tudo plantado não sobra o que pedir.
  if (regiao === 'market') estado.reabertura.consertado.fill(true);
  else estado.reabertura.consertado[0] = true;
  return estado;
}

describe.each(['market', 'park'] as const)('%s', (regiao) => {
  it('a mochila do material mais caro paga até 1,6 vez a do mais barato', () => {
    const estado = rico(regiao);
    const precos = estado.areas.map((_, area) => valorDaPeca(estado, area));
    expect(Math.max(...precos) / Math.min(...precos)).toBeLessThanOrEqual(1.6);
  });

  it('a moeda antiga paga até uma mochila cheia', () => {
    const estado = rico(regiao);
    expect(pegarPremioDaMoedaDaRegiao(estado, 0)).toBe(valorDaMochilaCheia(estado));
  });

  it('o pedido paga até uma mochila cheia', () => {
    const estado = rico(regiao);
    const { pedido } = estado.reabertura;
    pedido.proximaOfertaEmSegundos = 0;
    estado.segundosJogados = 1e5;
    oferecerPedido(estado, []);
    expect(pedido.etapa).toBe('offered');
    expect(PEDIDO.premioMaximoEmMochilas).toBe(1);
    expect(pedido.premioEmDinheiro).toBe(valorDaMochilaCheia(estado));
  });
});
