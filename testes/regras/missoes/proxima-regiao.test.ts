// Região pronta: o cartão e a seta levam à seguinte, sem passar pelo caderno.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { passo } from '../../apoio/passo-vigiado';

const DT = 0.05;

it('com a Feira pronta, o capítulo é abrir o Parque e a seta leva a um portão e depois ao outro', () => {
  const estado = montarEstado({ regiao: 'market', areas: AREAS.length, dinheiro: 100_000 });
  estado.finale = { etapa: 'done', segundos: 0 };
  passo(estado, [], DT);
  expect(estado.missoes.marcada).toBeNull();
  expect(estado.missoes.principal?.id).toContain('park');
  expect(estado.missoes.principal?.tipo).toBe('gate');
  expect(estado.missoes.ponto?.x).toBeLessThan(0);
  passo(estado, [{ type: 'entrarNaRegiao', regiao: 'plaza' }], DT);
  passo(estado, [], 1);
  expect(estado.missoes.principal?.tipo).toBe('gate');
  expect(estado.missoes.ponto).toMatchObject({ x: -23.5, z: 0 });
});
