// Cada pedido tem o que ver, diz com que se faz e não se cumpre sozinho.
import { describe, expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { IDS_DAS_FERRAMENTAS_DE_GARI } from '#configuracao/ferramentas/comum/ferramentas';
import type { IdDoMorador } from '#configuracao/moradores/moradores';
import { PEDIDO, PEDIDOS, type RegrasDoPedido } from '#configuracao/pedidos/pedidos';
import { CONTORNO } from '#configuracao/pedidos/sujeira-fresca';
import { descreverPedido } from '#interface/pecas/texto-do-pedido';
import { pegarNumerosDe } from '#regras/comercio/numeros-das-melhorias';
import { valorDaPeca } from '#regras/comercio/venda';
import { limparZona } from '#regras/lodo/limpar-de-uma-vez';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { criarEstadoInicial } from '#regras/partida/estado-inicial';
import { regrasDoPedido } from '#regras/pedidos/andamento-do-pedido';
import { comQueFerramenta } from '#regras/pedidos/com-que-ferramenta';
import { ehDeLimparLugar, LADO, marcarOQueFalta } from '#regras/pedidos/falta-no-pedido';
import { comecarMeta, ehPossivel } from '#regras/pedidos/metas-dos-pedidos';
import { pontoDoPedido } from '#regras/pedidos/ponto-do-pedido';
import { dadosDe } from '#regras/regioes/dados-da-regiao';
import { entrarRegiao } from '#regras/regioes/regioes';
import { passo } from '../../apoio/passo-vigiado';
import { cumprir } from '../../robo/atender/pedidos';

const MANDANTES: readonly IdDoMorador[] = ['cida', 'jorge', 'manoel', 'leo'];

function limparArea(estado: EstadoDoJogo, area: number): void {
  const registro = estado.areas[area];
  if (registro) registro.done = true;
  for (const alvo of estado.alvos) if (alvo.area === area) alvo.pecasRestantes = 0;
  limparZona(estado.lodo, area);
}

/** A região com todas as ferramentas, e só a área `suja` por limpar. */
function adiantar(regras: RegrasDoPedido, suja: number): EstadoDoJogo {
  const estado = criarEstadoInicial(1);
  const regiao = regras.regiao ?? 'plaza';
  if (regiao !== 'plaza') {
    estado.regioesAbertas.push('market', 'park');
    entrarRegiao(estado, regiao);
  }
  for (const area of estado.areas.keys()) if (area !== suja) limparArea(estado, area);
  // A última zona da lama é o chão entre as áreas.
  const entreAreas = estado.areas.length;
  if (suja !== entreAreas) limparZona(estado.lodo, entreAreas);
  for (let i = 0; i < 3 && i < dadosDe(estado).consertos.length - 1; i++)
    estado.reabertura.consertado[i] = true;
  estado.reabertura.shopOpen[0] = true;
  estado.reabertura.adubo = 100;
  estado.dinheiro = 200_000;
  estado.niveis.strength = 20;
  estado.segundosJogados = 2000;
  estado.reabertura.pedido.proximaOfertaEmSegundos = Number.POSITIVE_INFINITY;
  for (const ferramenta of IDS_DAS_FERRAMENTAS_DE_GARI) estado.ferramentas.niveis[ferramenta] = 1;
  passo(estado, [], 0.1);
  return estado;
}

/** Põe o pedido no cartão, na primeira situação em que o jogo o ofereceria. */
function comPedido(regra: number): EstadoDoJogo {
  const regras = regrasDoPedido(criarEstadoInicial(1), regra) as RegrasDoPedido;
  for (let suja = -1; suja < 9; suja++) {
    const estado = adiantar(regras, suja);
    const mandante = MANDANTES.find((quem) => ehPossivel(estado, regras, quem));
    if (!mandante) continue;
    Object.assign(estado.reabertura.pedido, { etapa: 'accepted', regra, mandante });
    estado.reabertura.pedido.aceitoEmSegundos = estado.segundosJogados;
    comecarMeta(estado, regras, mandante);
    return estado;
  }
  throw new Error(`${regras.id} nunca é oferecido`);
}

function temOQueVer(estado: EstadoDoJogo, regras: RegrasDoPedido): boolean {
  if (ehDeLimparLugar(regras)) {
    const sujas = new Uint8Array(LADO * LADO);
    marcarOQueFalta(estado, regras.quantia, sujas);
    return sujas.some((suja) => suja === 1);
  }
  // Tomate e caçamba estão no mundo; o resto é lixo vivo ou um lugar marcado.
  if (regras.meta === 'tomatoes' || regras.meta === 'sellFull') return true;
  if (regras.meta === 'material' || regras.meta === 'washStains')
    return estado.alvos.some((alvo) => alvo.pecasRestantes > 0);
  return pontoDoPedido(estado) !== null;
}

describe.each(PEDIDOS.map((regras, regra) => ({ id: regras.id, regra })))('$id', ({ regra }) => {
  it('tem o que ver, diz com que se faz, espera a pessoa e dá para cumprir', () => {
    const estado = comPedido(regra);
    const regras = regrasDoPedido(estado, regra) as RegrasDoPedido;
    expect(temOQueVer(estado, regras)).toBe(true);
    expect(descreverPedido(regras, comQueFerramenta(estado))).not.toMatch(/request\.|\{/);
    for (let n = 0; n < 60; n++) passo(estado, [], 0.5);
    expect(estado.reabertura.pedido.etapa).toBe('accepted');
    expect(cumprir(estado)).toBe(true);
  });
});

it('nenhum pedido da praça cita madeira, concreto ou mancha', () => {
  for (const [regra, { regiao }] of PEDIDOS.entries()) {
    if (regiao && regiao !== 'plaza') continue;
    const estado = comPedido(regra);
    const texto = descreverPedido(
      regrasDoPedido(estado, regra) as RegrasDoPedido,
      comQueFerramenta(estado),
    );
    expect(texto).not.toMatch(/madeira|concreto|mancha/i);
  }
});

it('a padaria é a padaria', () => {
  const estado = comPedido(0);
  const { x, z } = dadosDe(estado).lojas.find((loja) => loja.chaveDoNome === 'shop.bakery') ?? {};
  const { xDoPonto, zDoPonto } = estado.reabertura.pedido;
  expect(Math.hypot(xDoPonto - (x ?? 99), zDoPonto - (z ?? 99))).toBeLessThan(3);
});

it('o contorno encolhe conforme se limpa', () => {
  const estado = comPedido(0);
  const sujas = new Uint8Array(LADO * LADO);
  const quantas = (): number => {
    marcarOQueFalta(estado, 4, sujas);
    return sujas.reduce((soma, suja) => soma + suja, 0);
  };
  const antes = quantas();
  estado.reabertura.pedido.escolhido = (estado.reabertura.pedido.escolhido ?? 0) | 0b111111;
  expect(quantas()).toBeLessThan(antes);
  expect(LADO * CONTORNO.ladoEmMetros).toBeGreaterThanOrEqual(2 * 5);
});

it('com a praça toda limpa, em 30 minutos só vem pedido possível, e nenhum paga demais', () => {
  const estado = montarEstado({ limpo: 100, areas: 8, consertos: [0, 1, 2, 3], minutos: 100 });
  for (const area of estado.areas.keys()) limparArea(estado, area);
  estado.finale.etapa = 'done';
  estado.reabertura.taxaDaRenda = 5000;
  Object.assign(estado.jogador, { x: 0, z: 22 });
  let vistos = 0;
  for (let n = 0; n < 30 * 60; n++) {
    for (const evento of passo(estado, [], 1)) {
      if (evento.type !== 'pedidoOferecido') continue;
      vistos += 1;
      const { pedido } = estado.reabertura;
      expect(temOQueVer(estado, regrasDoPedido(estado, evento.regra) as RegrasDoPedido)).toBe(true);
      const melhor = Math.max(...estado.areas.map((_, i) => valorDaPeca(estado, i)));
      const teto = PEDIDO.premioMaximoEmMochilas * pegarNumerosDe(estado).capacidade * melhor;
      expect(pedido.premioEmDinheiro).toBeLessThanOrEqual(Math.ceil(teto));
      pedido.etapa = 'accepted';
      expect(cumprir(estado)).toBe(true);
      Object.assign(estado.jogador, { x: 0, z: 22 });
    }
  }
  expect(vistos).toBeGreaterThan(2);
});
