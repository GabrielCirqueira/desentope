// O gancho fora da mão: a garra voa até o alvo, a corda pende ou estica, e depois tudo volta.
import { type Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { GESTURES } from '#configuracao/ferramentas/comum/ferramentas';
import { TOOL_FEEL } from '#configuracao/ferramentas/comum/sensacao-na-mao';
import { HOOK_VIEW } from '#configuracao/ferramentas/gancho/gancho-na-tela';
import { TARGET_RADIUS_METERS } from '#configuracao/lixo/espalhamento';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { ToolView } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { createRope } from '#desenho/ferramentas/gancho/corda';
import { splitHook } from '#desenho/ferramentas/gancho/partes-do-gancho';
import { createHookPair } from '#desenho/ferramentas/gancho/segunda-corda';
import { isWalkingBackward, reachOf } from '#regras/ferramentas/comum/gestos';
import { hookPieces, levelOf } from '#regras/ferramentas/comum/marcos-de-nivel';
import { getTargetCenter } from '#regras/lixo/alvos/alvo-na-mira';
import type { GameState } from '#regras/partida/estado';
import { dataOf } from '#regras/regioes/dados-da-regiao';

const UP = new Vector3(0, 1, 0);
const from = new Vector3();
const end = new Vector3();
const goal = new Vector3();
const across = new Vector3();
const back = new Vector3();

/** Onde a garra prende: a face do alvo virada para a pessoa. */
export function anchorOf(
  state: GameState,
  camera: PerspectiveCamera,
  out: Vector3,
  index: number,
): void {
  const target = state.targets[index];
  if (!target) {
    camera.getWorldDirection(out).multiplyScalar(reachOf(state)).add(camera.position);
    out.y = Math.max(out.y, dataOf(state).ground.heightAt(out.x, out.z) ?? state.player.y);
    return;
  }
  getTargetCenter(target, out);
  back.set(camera.position.x - out.x, 0, camera.position.z - out.z).normalize();
  out.addScaledVector(back, TARGET_RADIUS_METERS[target.kind] * HOOK_VIEW.surfaceShare);
}

export function createHookView(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
  tool: ToolView,
) {
  const source = splitHook(models.getModel(TOOL_FEEL.hook.model)).getObjectByName('claw');
  // Uma garra por peça que o gancho prende.
  const claws = Array.from({ length: HOOK_VIEW.maxClaws }, () => {
    const claw = (source as Object3D).clone();
    claw.scale.setScalar(HOOK_VIEW.clawScale);
    claw.visible = false;
    scene.add(claw);
    return claw;
  });
  const rope = createRope(scene);
  const pair = createHookPair(scene, camera, source as Object3D);
  let slack = 1;
  let time = 0;

  /** Quanto falta para a corda esticar: solta no ar, meio frouxa parada, reta recuando. */
  function settleSlack(state: GameState, dtSeconds: number): void {
    const stuck = state.hook.stage === 'stuck';
    const wanted = !stuck ? 1 : isWalkingBackward(state) ? 0 : HOOK_VIEW.standingSlack;
    slack += (wanted - slack) * (1 - Math.exp(-dtSeconds / HOOK_VIEW.slackSeconds));
  }

  function drawRope(): void {
    across.subVectors(end, from).cross(UP).normalize();
    const last = rope.points.length - 1;
    for (const [i, point] of rope.points.entries()) {
      const s = i / last;
      const belly = Math.sin(Math.PI * s);
      const wave = Math.sin(
        s * HOOK_VIEW.waves * 2 * Math.PI - time * HOOK_VIEW.waveRadiansPerSecond,
      );
      const tremor =
        Math.sin(time * HOOK_VIEW.tremorRadiansPerSecond + s * 9) * HOOK_VIEW.tremorMeters;
      point.lerpVectors(from, end, s);
      point.y += belly * (tremor * (1 - slack) - HOOK_VIEW.slackSagMeters * slack);
      point.addScaledVector(across, belly * wave * HOOK_VIEW.slackWaveMeters * slack);
    }
    rope.refresh();
  }

  /** Lado a lado na ponta da corda, abrindo no voo. O cabo de cada uma aponta para a mão. */
  function placeClaws(count: number, spread: number): void {
    const near = rope.points[rope.points.length - 2] ?? from;
    back.subVectors(near, end);
    const aims = back.lengthSq() > 1e-6;
    if (aims) back.normalize();
    for (const [i, claw] of claws.entries()) {
      const side = (i - (count - 1) / 2) * HOOK_VIEW.clawGapMeters * spread;
      claw.position.copy(end).addScaledVector(across, side);
      if (aims) claw.quaternion.setFromUnitVectors(UP, back);
    }
  }

  function showClaws(state: GameState, out: boolean): number {
    const count = Math.min(claws.length, hookPieces(levelOf(state, 'hook')));
    for (const [i, claw] of claws.entries()) claw.visible = out && i < count;
    return count;
  }

  return {
    update(state: GameState, dtSeconds: number): void {
      const { stage, seconds } = state.hook;
      const out = stage !== 'idle' && state.tools.held === 'hook';
      const count = showClaws(state, out);
      rope.setVisible(out);
      const inHand = tool.part('claw');
      if (inHand) inHand.visible = !out;
      if (!out) {
        pair.hide();
        return;
      }
      time += dtSeconds;
      camera.updateMatrixWorld();
      const [x, y, z] = HOOK_VIEW.rodTip;
      camera.localToWorld(from.set(x, y, z));
      // Voltando, sai de onde estava preso, mesmo que o alvo já tenha ido embora.
      if (stage !== 'returning') anchorOf(state, camera, goal, state.hook.target);
      const t = Math.min(1, seconds / GESTURES.hook.flightSeconds);
      end.lerpVectors(from, goal, stage === 'flying' ? t : stage === 'returning' ? 1 - t : 1);
      settleSlack(state, dtSeconds);
      drawRope();
      placeClaws(count, stage === 'flying' ? t : 1);
      pair.update(state, from);
    },
  };
}
