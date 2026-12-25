// O gancho fora da mão: a garra voa até o alvo, a corda pende ou estica, e depois tudo volta.
import { type Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { HOOK_VIEW } from '../config/hook-view';
import { TARGET_RADIUS_METERS } from '../config/placement';
import { TOOL_FEEL } from '../config/tool-feel';
import { GESTURES } from '../config/tools';
import { getTargetCenter } from '../sim/aim-target';
import { isWalkingBackward, reachOf } from '../sim/gestures';
import { dataOf } from '../sim/region-data';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';
import { createRope } from './rope';
import type { ToolView } from './tool-view';
import { splitHook } from './tools/hook-parts';

const UP = new Vector3(0, 1, 0);
const from = new Vector3();
const end = new Vector3();
const goal = new Vector3();
const across = new Vector3();
const back = new Vector3();

/** Onde a garra prende: a face do alvo virada para a pessoa. */
function anchorOf(state: GameState, camera: PerspectiveCamera, out: Vector3): void {
  const target = state.targets[state.hook.target];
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
  const claw = splitHook(models.getModel(TOOL_FEEL.hook.model)).getObjectByName('claw') as Object3D;
  claw.scale.setScalar(HOOK_VIEW.clawScale);
  claw.visible = false;
  scene.add(claw);
  const rope = createRope(scene);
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

  return {
    update(state: GameState, dtSeconds: number): void {
      const { stage, seconds } = state.hook;
      const out = stage !== 'idle' && state.tools.held === 'hook';
      claw.visible = out;
      rope.setVisible(out);
      const inHand = tool.part('claw');
      if (inHand) inHand.visible = !out;
      if (!out) return;
      time += dtSeconds;
      camera.updateMatrixWorld();
      const [x, y, z] = HOOK_VIEW.rodTip;
      camera.localToWorld(from.set(x, y, z));
      // Voltando, sai de onde estava preso, mesmo que o alvo já tenha ido embora.
      if (stage !== 'returning') anchorOf(state, camera, goal);
      const t = Math.min(1, seconds / GESTURES.hook.flightSeconds);
      end.lerpVectors(from, goal, stage === 'flying' ? t : stage === 'returning' ? 1 - t : 1);
      settleSlack(state, dtSeconds);
      drawRope();
      claw.position.copy(end);
      // O cabo da garra aponta para a mão, na direção em que a corda chega.
      const near = rope.points[rope.points.length - 2] ?? from;
      back.subVectors(near, end);
      if (back.lengthSq() > 1e-6) claw.quaternion.setFromUnitVectors(UP, back.normalize());
    },
  };
}
