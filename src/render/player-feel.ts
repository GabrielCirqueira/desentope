import type { PerspectiveCamera } from 'three';
import { BODY_FEEL } from '#configuracao/jogador/balanco-do-corpo';
import { PLAYER } from '#configuracao/jogador/corpo';
import type { GameState } from '#regras/partida/estado';

const approach = (value: number, target: number, amount: number): number =>
  value + Math.max(-amount, Math.min(amount, target - value));
const smooth = (seconds: number, dt: number): number => 1 - Math.exp(-dt / seconds);
const RADIANS = Math.PI / 180;

/** Quanto a mão se afasta do lugar de sempre, em metros, no espaço dos olhos. */
export interface HandSway {
  x: number;
  y: number;
  z: number;
}

interface Bob {
  y: number;
  x: number;
}

/** A câmera afunda no pouso, em proporção à velocidade da queda, e volta. */
function createLanding() {
  let dip = 0;
  let lowestVy = 0;
  let wasGrounded = true;
  return (state: GameState, scale: number, dt: number): number => {
    const { motion } = state;
    const land = BODY_FEEL.landing;
    if (!motion.grounded) lowestVy = Math.min(lowestVy, motion.vy);
    if (motion.grounded && !wasGrounded) {
      const speed = -lowestVy;
      if (speed > land.minFallSpeedMetersPerSecond) {
        dip = Math.min(land.maxDipMeters, speed * land.dipPerMetersPerSecond) * scale;
      }
      lowestVy = 0;
    }
    wasGrounded = motion.grounded;
    dip *= Math.exp(-dt / land.recoverSeconds);
    return dip;
  };
}

/** O balanço do passo: a fase anda com a distância, no ritmo do som do passo. */
function createBob() {
  let phase = 0;
  const out: Bob = { y: 0, x: 0 };
  return (state: GameState, scale: number, dt: number): Bob => {
    const { motion, running } = state;
    const speed = Math.hypot(motion.vx, motion.vz);
    const stride = running ? BODY_FEEL.bob.runStrideMeters : BODY_FEEL.bob.walkStrideMeters;
    if (motion.grounded && speed > 0.3) phase += (speed * dt) / stride;
    const amplitude = running ? BODY_FEEL.bob.runMeters : BODY_FEEL.bob.walkMeters;
    const moving = motion.grounded ? Math.min(1, speed / PLAYER.walkMetersPerSecond) : 0;
    const cycle = phase * Math.PI * 2;
    out.y = Math.sin(cycle * 2) * amplitude * moving * scale;
    out.x = Math.sin(cycle) * amplitude * BODY_FEEL.bob.sideShare * moving * scale;
    return out;
  };
}

/** A mão fica para trás do olhar, balança no passo, recolhe na corrida e abre no pulo. */
function createHand() {
  let lastYaw = 0;
  let lastPitch = 0;
  let lagX = 0;
  let lagY = 0;
  let runBlend = 0;
  let airBlend = 0;
  const sway: HandSway = { x: 0, y: 0, z: 0 };
  const { hand } = BODY_FEEL;
  const clamp = (value: number): number =>
    Math.max(-hand.maxLagMeters, Math.min(hand.maxLagMeters, value));
  return (camera: PerspectiveCamera, state: GameState, scale: number, dt: number, bob: Bob) => {
    lagX = clamp(lagX + (camera.rotation.y - lastYaw) * hand.lagMetersPerRadian);
    lagY = clamp(lagY - (camera.rotation.x - lastPitch) * hand.lagMetersPerRadian);
    lastYaw = camera.rotation.y;
    lastPitch = camera.rotation.x;
    const back = Math.exp(-dt / hand.lagSeconds);
    lagX *= back;
    lagY *= back;
    runBlend = approach(runBlend, state.running ? 1 : 0, dt / hand.blendSeconds);
    airBlend = approach(airBlend, state.motion.grounded ? 0 : 1, dt / hand.blendSeconds);
    const bobShare = hand.bobMeters / BODY_FEEL.bob.walkMeters;
    sway.x = (lagX + bob.x * 0.8 + airBlend * hand.airOpenMeters) * scale;
    sway.y =
      (lagY + bob.y * bobShare - runBlend * hand.runDropMeters + airBlend * hand.airLiftMeters) *
      scale;
    sway.z = runBlend * hand.runPullBackMeters * scale;
    return sway;
  };
}

/**
 * O que se sente ao andar: acompanhar a queda, abrir o campo de visão, balançar no passo,
 * afundar no pouso, inclinar de lado e a mão com peso. `scale` é a opção (0 desliga tudo).
 */
export function createPlayerFeel() {
  let run = 0;
  let eyeY: number | null = null;
  let roll = 0;
  const landing = createLanding();
  const bob = createBob();
  const hand = createHand();
  // Em 0,2 s o olho cobre quase toda a queda.
  const followSeconds = PLAYER.dropSeconds / 3;

  function rollOf(state: GameState, yaw: number, scale: number, dt: number): number {
    const { vx, vz } = state.motion;
    const lateral = vx * Math.cos(yaw) - vz * Math.sin(yaw);
    const wanted =
      (-lateral / PLAYER.runMetersPerSecond) * BODY_FEEL.strafeRollDegrees * RADIANS * scale;
    roll += (wanted - roll) * smooth(BODY_FEEL.rollSeconds, dt);
    return roll;
  }

  return {
    /**
     * Depois de posicionar a câmera no quadro. `scale` vai de 0 a 2 (1 é o padrão); em 0 não sobra
     * nenhum tremor, giro ou mudança de campo de visão. Devolve o quanto a mão se mexe.
     */
    update(
      camera: PerspectiveCamera,
      state: GameState,
      baseFovDegrees: number,
      scale: number,
      frameSeconds: number,
    ): HandSway {
      run = approach(run, state.running && scale > 0 ? 1 : 0, frameSeconds / PLAYER.runFovSeconds);
      const fov = baseFovDegrees + PLAYER.runFovDegrees * run;
      if (camera.fov !== fov) {
        camera.fov = fov;
        camera.updateProjectionMatrix();
      }
      const dip = landing(state, scale, frameSeconds);
      const bobbing = bob(state, scale, frameSeconds);
      const target = camera.position.y;
      // Salto grande (partida carregada, câmera nova): sem deslizar.
      eyeY =
        eyeY === null || Math.abs(target - eyeY) > 2
          ? target
          : eyeY + (target - eyeY) * smooth(followSeconds, frameSeconds);
      camera.position.y = eyeY + bobbing.y - dip;
      camera.translateX(bobbing.x);
      camera.rotation.z = rollOf(state, camera.rotation.y, scale, frameSeconds);
      return hand(camera, state, scale, frameSeconds, bobbing);
    },
  };
}
