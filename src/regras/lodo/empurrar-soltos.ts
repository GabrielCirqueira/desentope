// Com a mochila cheia, a ferramenta empurra os soltos para a frente, num rolo pequeno.
import { SWEEP } from '#configuracao/lixo/soltos';
import { canStandAt } from '#regras/jogador/jogador';
import type { Target } from '#regras/lixo/alvos/alvos';
import { relocate } from '#regras/lixo/alvos/grade-de-alvos';
import { blocksAt } from '#regras/objetos-grandes/objetos-grandes';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

// Altura que um solto pode subir ou descer de uma vez: a mesma de um degrau da pessoa.
const STEP_METERS = 0.25;

/** Leva o solto até o ponto, se houver chão livre lá; senão, ele fica onde está. */
export function pushLoose(state: GameState, target: Target, x: number, z: number): void {
  const away = Math.hypot(x - state.player.x, z - state.player.z);
  if (away < SWEEP.minDistanceMeters || !canStandAt(dataOf(state), x, z) || blocksAt(state)(x, z))
    return;
  const ground = dataOf(state).ground.heightAt(x, z);
  if (ground === null || Math.abs(ground - target.y) > STEP_METERS) return;
  const fromX = target.x;
  const fromZ = target.z;
  target.x = x;
  target.z = z;
  relocate(state.targets, target, fromX, fromZ);
}
