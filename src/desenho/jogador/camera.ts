import { Matrix4, type PerspectiveCamera, Quaternion, Vector3 } from 'three';
import { FINALE, FINALE_VIEW } from '#configuracao/final/cena-final';
import { CAMERA, INTRO, MENU_ORBIT } from '#configuracao/jogador/camera';
import { FLOOR_TOOL, FLOOR_TOOLS } from '#configuracao/lodo/escovoes';
import type { GameState } from '#regras/partida/estado';

const mix = (from: number, to: number, alpha: number) => from + (to - from) * alpha;

/** Câmera nos olhos, entre o passo anterior e o atual. Sem balanço. */
export function applyPlayerCamera(
  camera: PerspectiveCamera,
  { player, previousPlayer, motion, floorTool, levels }: GameState,
  alpha: number,
): void {
  const giant = floorTool.equipped && FLOOR_TOOLS[levels.size]?.kind === 'machine';
  const lift = giant ? FLOOR_TOOL.giant.eyeLiftMeters : 0;
  camera.position.set(
    mix(previousPlayer.x, player.x, alpha),
    mix(previousPlayer.y, player.y, alpha) + CAMERA.eyeHeightMeters + motion.eyeOffsetMeters + lift,
    mix(previousPlayer.z, player.z, alpha),
  );
  camera.rotation.set(
    mix(previousPlayer.pitch, player.pitch, alpha),
    mix(previousPlayer.yaw, player.yaw, alpha),
    0,
    'YXZ',
  );
}

/** O fundo do menu é a própria praça, girando devagar. */
export function applyMenuCamera(camera: PerspectiveCamera, seconds: number): void {
  const angle = seconds * MENU_ORBIT.radiansPerSecond;
  camera.position.set(
    Math.sin(angle) * MENU_ORBIT.radiusMeters,
    MENU_ORBIT.heightMeters,
    MENU_ORBIT.centerZ + Math.cos(angle) * MENU_ORBIT.radiusMeters,
  );
  camera.lookAt(0, MENU_ORBIT.targetHeightMeters, MENU_ORBIT.centerZ);
}

const overview = new Vector3();
const lookTarget = new Vector3();
const turn = new Matrix4();
const facing = new Quaternion();

const smooth = (t: number) => {
  const x = Math.min(1, Math.max(0, t));
  return x * x * (3 - 2 * x);
};

/** No fim, a câmera sobe para mostrar a praça e depois devolve o controle. */
export function applyFinaleCamera(camera: PerspectiveCamera, { finale }: GameState): void {
  if (finale.stage !== 'draining') return;
  const { position, target, riseSeconds, returnSeconds } = FINALE_VIEW.camera;
  const weight =
    smooth(finale.seconds / riseSeconds) *
    smooth((FINALE.drainSeconds - finale.seconds) / returnSeconds);
  overview.set(...position);
  turn.lookAt(overview, lookTarget.set(...target), camera.up);
  camera.quaternion.slerp(facing.setFromRotationMatrix(turn), weight);
  camera.position.lerp(overview, weight);
}

/** Por cima da câmera do jogador, já posta: do alto, e descendo até ela no fim. */
export function applyIntroCamera(camera: PerspectiveCamera, seconds: number): void {
  const along = smooth(seconds / INTRO.highSeconds);
  const weight =
    1 - smooth((seconds - INTRO.highSeconds) / (INTRO.totalSeconds - INTRO.highSeconds));
  if (weight <= 0) return;
  overview.set(...INTRO.from).lerp(lookTarget.set(...INTRO.to), along);
  turn.lookAt(overview, lookTarget.set(...INTRO.target), camera.up);
  camera.quaternion.slerp(facing.setFromRotationMatrix(turn), weight);
  camera.position.lerp(overview, weight);
}

export function setFieldOfView(camera: PerspectiveCamera, fovDegrees: number): void {
  camera.fov = fovDegrees;
  camera.updateProjectionMatrix();
}
