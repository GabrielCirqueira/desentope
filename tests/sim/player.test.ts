import { describe, expect, it } from 'vitest';
import { PLAYER_START } from '../../src/config/player';
import { TIMING } from '../../src/config/timing';
import { createPlayerPose, turnPlayer, walkPlayer } from '../../src/sim/player';
import { createInitialState } from '../../src/sim/state';
import { getStats } from '../../src/sim/stats';
import { step } from '../../src/sim/step';
import { groundHeightAt } from '../../src/sim/walkable';
import { readNodes } from '../helpers/glb';

const PLATFORM = 4;
const GROUND = { platform: PLATFORM, dry: false };
const speed = getStats(createInitialState(1).levels).walkMetersPerSecond;
const stepMeters = speed * TIMING.stepSeconds;

/** Anda em linha até chegar perto do alvo; devolve o tempo gasto. */
function walkTo(pose: ReturnType<typeof createPlayerPose>, x: number, z: number): number {
  for (let steps = 1; steps < 3_000; steps++) {
    pose.yaw = Math.atan2(pose.x - x, pose.z - z);
    walkPlayer(pose, 0, 1, stepMeters, GROUND);
    if (Math.hypot(pose.x - x, pose.z - z) < 0.15) return steps * TIMING.stepSeconds;
  }
  throw new Error(`Não chegou a ${x}, ${z}; parou em ${pose.x}, ${pose.z}`);
}

describe('andar', () => {
  it('começa no encaixe player-start', () => {
    const node = readNodes('sidewalk').find((item) => item.name === 'player-start');
    // O arquivo guarda as posições em 32 bits.
    const [x, y, z] = node?.translation ?? [];
    expect(x).toBeCloseTo(PLAYER_START.x);
    expect(y).toBeCloseTo(PLAYER_START.y);
    expect(z).toBeCloseTo(PLAYER_START.z);
  });

  it('a velocidade é 3,1 m/s no início e 7,3 com as Botas no máximo', () => {
    const levels = createInitialState(1).levels;
    expect(speed).toBeCloseTo(3.13, 1);
    expect(getStats({ ...levels, boots: 5 }).walkMetersPerSecond).toBeCloseTo(7.36, 1);
  });

  it('vai da calçada à plataforma, dá a volta e retorna', () => {
    const pose = createPlayerPose();
    walkTo(pose, 0, 18.5);
    walkTo(pose, 0, 6);
    expect(pose.y).toBeCloseTo(PLATFORM + 0.24);
    for (let angle = 0; angle <= 2 * Math.PI; angle += 0.2) {
      walkTo(pose, 5.8 * Math.sin(angle), 5.8 * Math.cos(angle));
    }
    walkTo(pose, 0, 6);
    walkTo(pose, 0, 19);
    expect(pose.y).toBe(4.5);
  });

  it('percorre a borda inteira da calçada sem sair', () => {
    const pose = createPlayerPose();
    walkTo(pose, 0, 19);
    for (const [x, z] of [
      [-18.8, 19],
      [-18.8, -19],
      [-5, -19.5],
      [18.8, -19.2],
      [18.8, 19],
      [0, 19],
    ]) {
      // Contorna o caminhão pela frente, entre o guarda-corpo e os cones.
      if (x === 18.8 && (z ?? 0) < 0) walkTo(pose, 5.5, -19);
      walkTo(pose, x ?? 0, z ?? 0);
    }
  });

  it('não atravessa a coleta', () => {
    const pose = createPlayerPose();
    pose.x = 2.9;
    pose.z = 18.6;
    for (let i = 0; i < 300; i++) walkPlayer(pose, 0, -1, stepMeters, GROUND);
    expect(pose.z).toBeLessThan(19.57);
  });

  it('10.000 passos sorteados nunca saem da área', () => {
    const pose = createPlayerPose();
    let seed = 3;
    for (let i = 0; i < 10_000; i++) {
      seed = (seed * 48_271) % 2_147_483_647;
      pose.yaw = (seed % 628) / 100;
      walkPlayer(pose, 0, 1, 0.4, GROUND);
      expect(groundHeightAt(pose.x, pose.z, PLATFORM)).not.toBeNull();
    }
  });

  it('ida e volta à coleta cabe no tempo previsto', () => {
    const pose = createPlayerPose();
    pose.x = 0;
    pose.z = 6;
    const go = walkTo(pose, 0, 18.6) + walkTo(pose, 2.9, 19);
    const back = walkTo(pose, 0, 18.6) + walkTo(pose, 0, 6);
    expect(go + back).toBeLessThanOrEqual(getStats(createInitialState(1).levels).tripSeconds - 2.5);
  });

  it('o olhar vertical para em 85 graus e step move a pessoa', () => {
    const pose = createPlayerPose();
    turnPlayer(pose, 0, -100_000);
    expect(pose.pitch).toBeCloseTo((85 * Math.PI) / 180);
    const state = createInitialState(1);
    // Para a esquerda: à direita do ponto de partida fica a coleta.
    step(state, [{ type: 'move', x: -1, y: 0 }], 1);
    expect(state.player.x).toBeCloseTo(-speed);
    expect(state.previousPlayer.x).toBe(0);
  });
});
