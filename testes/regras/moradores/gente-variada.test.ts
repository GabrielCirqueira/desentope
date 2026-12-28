// Na praça e na feira, duas pessoas do mesmo modelo nunca ficam perto uma da outra.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { COMPRAS } from '#configuracao/feira/fregueses';
import { ENFEITES_DA_BARRACA } from '#configuracao/feira/vida-da-feira';
import { ENTRE_IGUAIS_EM_METROS, MORADORES, PASSANTES } from '#configuracao/moradores/moradores';
import { COMPANHIA } from '#configuracao/moradores/moradores-na-tela';
import { poseDaFreguesa, poseDoMorador, poseDoPassante } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const MINUTOS = 20;

/** Todo mundo que anda ou senta agora. Quem vende atrás do balcão não conta. */
function gente(estado: EstadoDoJogo) {
  const andando = [
    ...MORADORES.map(({ model: modelo, id }) => ({ modelo, pose: poseDoMorador(estado, id) })),
    ...PASSANTES.map(({ model: modelo }, i) => ({ modelo, pose: poseDoPassante(estado, i) })),
    ...COMPRAS.fregueses.map(({ model: modelo }, i) => ({
      modelo,
      pose: poseDaFreguesa(estado, i),
    })),
  ].flatMap(({ modelo, pose }) => (pose ? [{ modelo, x: pose.x, z: pose.z }] : []));
  if (estado.regiao !== 'plaza') return andando;
  const sentada = COMPANHIA.flatMap(({ model: modelo, repair: conserto, dx, dz }) => {
    const ponto = dadosDe(estado).consertos[conserto];
    return ponto ? [{ modelo: modelo as string, x: ponto.x + dx, z: ponto.z + dz }] : [];
  });
  return [...andando, ...sentada];
}

it.each(['plaza', 'market'] as const)('%s: iguais ficam a 15 metros ou mais', (regiao) => {
  const estado = montarEstado({ regiao, areas: 8, limpo: 100 });
  estado.reabertura.consertado.fill(true);
  estado.reabertura.shopOpen.fill(true);
  const perto = new Set<string>();
  for (let segundos = 300; segundos < 300 + MINUTOS * 60; segundos++) {
    estado.segundosJogados = segundos;
    const todos = gente(estado);
    expect(todos.length).toBeGreaterThan(5);
    for (const [i, a] of todos.entries())
      for (const b of todos.slice(i + 1)) {
        const longe = Math.hypot(a.x - b.x, a.z - b.z);
        if (a.modelo === b.modelo && longe < ENTRE_IGUAIS_EM_METROS)
          perto.add(
            `${a.modelo} ${a.x.toFixed(0)},${a.z.toFixed(0)} e ${b.x.toFixed(0)},${b.z.toFixed(0)}`,
          );
      }
  }
  expect([...perto].slice(0, 12)).toEqual([]);
});

it('feira: quem vende em barracas vizinhas nunca é do mesmo modelo', () => {
  const { consertos } = dadosDe(montarEstado({ regiao: 'market', areas: 8, limpo: 100 }));
  const vendedores = consertos.map(({ x, z }, i) => ({
    modelo: ENFEITES_DA_BARRACA.vendedores[i % ENFEITES_DA_BARRACA.vendedores.length],
    x,
    z,
  }));
  for (const [i, a] of vendedores.entries())
    for (const b of vendedores.slice(i + 1))
      if (a.modelo === b.modelo)
        expect(Math.hypot(a.x - b.x, a.z - b.z)).toBeGreaterThanOrEqual(ENTRE_IGUAIS_EM_METROS);
});
