// As últimas coisas da região: a seta leva até lá, é uma só, e a festa começa logo depois.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { escolherSeta } from '#interface/painel/mira/qual-seta';
import { textoDosUltimos } from '#interface/pecas/texto-da-missao';
import type { Alvo } from '#regras/lixo/alvos/alvo';
import { terminarAlvo } from '#regras/lixo/alvos/terminar-alvo';
import { pagarInteiro } from '#regras/lixo/alvos/tirar-pecas';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { passo } from '../../apoio/passo-vigiado';
import { andar } from '../../robo/andar-e-vender';
import { criarCorrida, criarSessao } from '../../robo/corrida';

/** A praça pronta, menos uma mancha. A pessoa começa num dos cantos. */
function sobrarMancha(qual: number, canto: number): { estado: EstadoDoJogo; mancha: Alvo } {
  const estado = montarEstado({ versaoDoMapa: 1, regiao: 'plaza', areas: AREAS.length });
  const manchas = estado.alvos.filter(({ tipo }) => tipo === 'dirt');
  const mancha = manchas[qual % manchas.length] as Alvo;
  mancha.pecasRestantes = mancha.pecas;
  const area = estado.areas[mancha.area];
  if (area) Object.assign(area, { done: false, alvosRestantes: 1, pecasRestantes: mancha.pecas });
  estado.finale = { etapa: 'none', segundos: 0 };
  estado.terminado = false;
  const x = canto % 2 === 0 ? -20 : 20;
  Object.assign(estado.jogador, { x, z: canto < 2 ? -20 : 20 });
  Object.assign(estado.jogadorAnterior, estado.jogador);
  passo(estado, [], 0.1);
  passo(estado, [], 0.3);
  return { estado, mancha };
}

it('com uma mancha na praça, quem segue a seta chega em até 25 segundos', () => {
  for (let qual = 0; qual < 60; qual += 7) {
    const { estado, mancha } = sobrarMancha(qual, qual % 4);
    const seta = escolherSeta(estado, false);
    expect(seta?.tipo).toBe('resto');
    expect(seta?.ponto).toMatchObject({ x: mancha.x, z: mancha.z });
    const corrida = criarCorrida(estado);
    const { x, z } = seta?.ponto ?? { x: 0, z: 0 };
    andar(
      criarSessao(corrida, () => null, { reabre: false, carrinho: false }),
      x,
      z,
    );
    expect(corrida.totalEmSegundos).toBeLessThanOrEqual(25);
  }
});

it('o cartão diz o nome e a distância da última', () => {
  const { estado } = sobrarMancha(3, 0);
  expect(estado.resto.ultimos).toHaveLength(1);
  expect(textoDosUltimos(estado.resto.ultimos, 12)).toMatch(/^Última mancha: .*a 12 m$/);
});

it('limpar a última começa a festa em até 1 segundo', () => {
  const { estado, mancha } = sobrarMancha(5, 1);
  pagarInteiro(estado, mancha, []);
  terminarAlvo(estado, mancha, []);
  for (let decorrido = 0; decorrido < 1; decorrido += 0.1) passo(estado, [], 0.1);
  expect(estado.areas).toHaveLength(AREAS.length);
  expect(estado.finale.etapa).toBe('plug');
  expect(estado.resto.ultimos).toHaveLength(0);
});

it('é sempre uma seta só: a caçamba cala as outras, e o resto vem antes do pedido', () => {
  const { estado } = sobrarMancha(8, 2);
  expect(escolherSeta(estado, true)).toBeNull();
  Object.assign(estado.reabertura.pedido, { etapa: 'accepted', indiceDoAlvo: -1, xDoPonto: 3 });
  expect(escolherSeta(estado, false)?.tipo).toBe('resto');
  // Outra missão marcada no caderno: vale a escolha da pessoa.
  estado.missoes.marcada = 'repair/plaza/0';
  estado.missoes.ponto = { x: 1, z: 1 };
  expect(escolherSeta(estado, false)?.tipo).toBe('missao');
});

it('com mais de três coisas faltando, nada muda', () => {
  const estado = montarEstado({ regiao: 'plaza', areas: 0 });
  passo(estado, [], 0.3);
  expect(estado.resto.ultimos).toHaveLength(0);
});
