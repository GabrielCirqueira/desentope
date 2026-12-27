// O Caramelo dá a volta nos montes: nunca para dentro de um.
import { expect, it } from 'vitest';
import { montarEstado } from '#aplicacao/desenvolvimento/receita-do-palco';
import { seguir } from '#regras/moradores/cachorro';
import { acharMonte } from '#regras/moradores/montes-no-caminho';
import type { EstadoDoJogo } from '#regras/partida/estado';

const PASSO = 1 / 60;

function praca(): EstadoDoJogo {
  const estado = montarEstado({ regiao: 'plaza', areas: 0 });
  estado.bichos.dog.mostrado = true;
  // Sem raro para apontar: aqui só importa o caminho.
  estado.bichos.dog.esperaDoPonto = 1e6;
  return estado;
}

it('segue a pessoa em volta da praça suja sem entrar em monte', () => {
  const estado = praca();
  const { dog: cachorro } = estado.bichos;
  Object.assign(cachorro, { x: 0, z: 10.5 });
  let dentro = 0;
  let longe = 0;
  for (let i = 0; i < 60 * 60; i++) {
    const angulo = i * PASSO * 0.25;
    Object.assign(estado.jogador, { x: Math.sin(angulo) * 13, z: Math.cos(angulo) * 13 });
    estado.movimento.vx = 3;
    seguir(estado, PASSO, []);
    if (acharMonte(estado, cachorro.x, cachorro.z)) dentro++;
    longe = Math.max(
      longe,
      Math.hypot(estado.jogador.x - cachorro.x, estado.jogador.z - cachorro.z),
    );
  }
  expect(dentro).toBe(0);
  expect(longe).toBeLessThan(12);
});

it('dentro de um monte, sai para o ponto livre mais próximo', () => {
  const estado = praca();
  const { dog: cachorro } = estado.bichos;
  const monte = estado.alvos.find((alvo) => alvo.tipo === 'pile' && alvo.pecasRestantes > 0);
  if (!monte) throw new Error('a praça não tem monte');
  Object.assign(cachorro, { x: monte.x, z: monte.z });
  Object.assign(estado.jogador, { x: monte.x + 3, z: monte.z });
  seguir(estado, PASSO, []);
  expect(acharMonte(estado, cachorro.x, cachorro.z)).toBeNull();
  expect(Math.hypot(cachorro.x - monte.x, cachorro.z - monte.z)).toBeLessThan(5);
});
