// Na praça e na feira, duas pessoas do mesmo modelo nunca ficam perto uma da outra.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { COMPRAS } from '#configuracao/feira/fregueses';
import { ENTRE_IGUAIS_EM_METROS, MORADORES, PASSANTES } from '#configuracao/moradores/moradores';
import { COMPANHIA } from '#configuracao/moradores/moradores-na-tela';
import { poseDaFreguesa, poseDoMorador, poseDoPassante } from '#regras/moradores/moradores';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const MINUTOS = 20;

/** Todo mundo que anda ou senta agora. Quem vende atrás do balcão não conta. */
function gente(estado: EstadoDoJogo) {
  const andando = [
    ...MORADORES.map(({ model, id }) => ({ model, pose: poseDoMorador(estado, id) })),
    ...PASSANTES.map(({ model }, i) => ({ model, pose: poseDoPassante(estado, i) })),
    ...COMPRAS.fregueses.map(({ model }, i) => ({ model, pose: poseDaFreguesa(estado, i) })),
  ].flatMap(({ model, pose }) => (pose ? [{ model, x: pose.x, z: pose.z }] : []));
  if (estado.regiao !== 'plaza') return andando;
  const sentada = COMPANHIA.flatMap(({ model, repair, dx, dz }) => {
    const ponto = dadosDe(estado).consertos[repair];
    return ponto ? [{ model: model as string, x: ponto.x + dx, z: ponto.z + dz }] : [];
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
        if (a.model === b.model && longe < ENTRE_IGUAIS_EM_METROS)
          perto.add(
            `${a.model} ${a.x.toFixed(0)},${a.z.toFixed(0)} e ${b.x.toFixed(0)},${b.z.toFixed(0)}`,
          );
      }
  }
  expect([...perto].slice(0, 12)).toEqual([]);
});
