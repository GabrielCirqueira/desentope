import { describe, expect, it } from 'vitest';
import { WALK_AREA } from '../../src/config/colliders';
import { PLAYER_START } from '../../src/config/player';
import { DRY_PLAZA, WORLD } from '../../src/config/world';
import { groundHeightAt } from '../../src/sim/walkable';

const STEP = 0.1;
const key = (i: number, j: number) => `${i},${j}`;
const platform = WORLD.platformMinHeightMeters;

/** Todos os pontos aonde se chega andando, na praça seca, a partir do começo. */
function reachable(): Map<string, number> {
  const start = [Math.round(PLAYER_START.x / STEP), Math.round(PLAYER_START.z / STEP)] as const;
  const found = new Map([[key(...start), PLAYER_START.y as number]]);
  const queue = [start as readonly [number, number]];
  for (let at = queue.pop(); at; at = queue.pop()) {
    const from = found.get(key(...at)) ?? 0;
    for (const [di, dj] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ] as const) {
      const next = [at[0] + di, at[1] + dj] as const;
      if (found.has(key(...next))) continue;
      const height = groundHeightAt(next[0] * STEP, next[1] * STEP, platform, true);
      if (height === null || Math.abs(height - from) > DRY_PLAZA.maxStepMeters) continue;
      found.set(key(...next), height);
      queue.push(next);
    }
  }
  return found;
}

const places = reachable();
const heightAt = (x: number, z: number) =>
  places.get(key(Math.round(x / STEP), Math.round(z / STEP)));

describe('praça seca', () => {
  it.each(DRY_PLAZA.terraces.map((t) => [t.centerX, t.centerZ, t]))(
    'dá para subir no patamar em (%s, %s)',
    (_x, _z, terrace) => {
      // Ao lado do objeto que fica em cima dele.
      const x = terrace.centerX + terrace.widthMeters / 2 - 0.4;
      const z = terrace.centerZ + terrace.depthMeters / 2 - 0.4;
      expect(heightAt(x, z)).toBe(terrace.heightMeters);
    },
  );

  it('dá para chegar aos quatro cantos, à grade do bueiro e voltar à calçada', () => {
    for (const x of [-17, 17]) for (const z of [-17, 17]) expect(heightAt(x, z)).toBe(0);
    expect(heightAt(0, 0)).toBe(DRY_PLAZA.drainHeightMeters);
    expect(heightAt(20, 20)).toBe(WORLD.sidewalkHeightMeters);
  });

  it('nunca se sai do mapa', () => {
    // Uma conta só: um `expect` por ponto levava vários segundos e estourava o limite do teste.
    let farthest = 0;
    for (const place of places.keys()) {
      const [i = 0, j = 0] = place.split(',').map(Number);
      farthest = Math.max(farthest, Math.abs(i), Math.abs(j));
    }
    expect(farthest * STEP).toBeLessThan(WALK_AREA.sidewalkOuterMeters);
  });
});
