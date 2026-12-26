import { PLAYER } from '#configuracao/jogador/corpo';
import type { PlayerPose } from '#regras/jogador/jogador';
import type { RegionData } from '#regras/regioes/dados-da-regiao';

/** O que o corpo está fazendo além de onde está: velocidade, pulo, deslize. Não é salvo. */
export interface PlayerMotion {
  vx: number;
  vz: number;
  vy: number;
  grounded: boolean;
  coyoteSeconds: number;
  jumpBufferSeconds: number;
  slideSeconds: number;
  slideX: number;
  slideZ: number;
  crouching: boolean;
  /** Quanto os olhos estão abaixo do normal (agachado). Sempre zero ou negativo. */
  eyeOffsetMeters: number;
}

export function createMotion(): PlayerMotion {
  return {
    vx: 0,
    vz: 0,
    vy: 0,
    grounded: true,
    coyoteSeconds: 0,
    jumpBufferSeconds: 0,
    slideSeconds: 0,
    slideX: 0,
    slideZ: 0,
    crouching: false,
    eyeOffsetMeters: 0,
  };
}

/** O que a pessoa pede neste passo. `jump` vale só no passo em que apertou. */
export interface MoveInput {
  right: number;
  forward: number;
  run: boolean;
  crouch: boolean;
  jump: boolean;
}

/** Velocidades já com Botas e água: andar e correr. Agachar segue a mesma proporção. */
export interface MoveSpeeds {
  walk: number;
  run: number;
}

export type Blocked = (x: number, z: number) => boolean;

const JUMP_SPEED = Math.sqrt(2 * PLAYER.gravityMetersPerSecond2 * PLAYER.jumpHeightMeters);
const SLIDE_RATIO = PLAYER.slideEndFactor;
const CROUCH_RATIO = PLAYER.crouchMetersPerSecond / PLAYER.walkMetersPerSecond;
const wish = { x: 0, z: 0 };

/** Aproximação exponencial: chega a 90% do alvo em `secondsTo90`, em qualquer taxa de passos. */
const approach = (secondsTo90: number, dt: number): number =>
  1 - Math.exp((-dt * Math.LN10) / secondsTo90);

function wishDirection(pose: PlayerPose, input: MoveInput): void {
  const length = Math.max(1, Math.hypot(input.right, input.forward));
  const sin = Math.sin(pose.yaw);
  const cos = Math.cos(pose.yaw);
  wish.x = (input.right * cos - input.forward * sin) / length;
  wish.z = (-input.right * sin - input.forward * cos) / length;
}

function targetSpeed(input: MoveInput, speeds: MoveSpeeds): number {
  const speed = input.crouch ? speeds.walk * CROUCH_RATIO : input.run ? speeds.run : speeds.walk;
  return Math.min(speed, PLAYER.maxMetersPerSecond);
}

/** Agachar correndo, no chão, começa um deslize na direção em que se vai. */
function maybeStartSlide(motion: PlayerMotion, input: MoveInput, speeds: MoveSpeeds): void {
  const speed = Math.hypot(motion.vx, motion.vz);
  const fast = speed > speeds.walk * PLAYER.slideMinSpeedFactor;
  if (!input.crouch || motion.crouching || !motion.grounded || motion.slideSeconds > 0 || !fast)
    return;
  motion.slideSeconds = PLAYER.slideSeconds;
  motion.slideX = motion.vx / speed;
  motion.slideZ = motion.vz / speed;
}

function slideVelocity(motion: PlayerMotion, dt: number): void {
  const left = motion.slideSeconds / PLAYER.slideSeconds;
  const speed = PLAYER.slideMetersPerSecond * (SLIDE_RATIO + (1 - SLIDE_RATIO) * left);
  motion.vx = motion.slideX * speed;
  motion.vz = motion.slideZ * speed;
  motion.slideSeconds = Math.max(0, motion.slideSeconds - dt);
}

function steer(motion: PlayerMotion, wanted: number, dt: number): void {
  const moving = wish.x !== 0 || wish.z !== 0;
  const rate = approach(moving ? PLAYER.speedUpSeconds : PLAYER.slowDownSeconds, dt);
  const control = motion.grounded ? 1 : PLAYER.airControl;
  motion.vx += (wish.x * wanted - motion.vx) * rate * control;
  motion.vz += (wish.z * wanted - motion.vz) * rate * control;
}

/** Dá para entrar neste ponto? Chão que existe, nada na frente e um degrau que se sobe. */
function canEnter(
  data: RegionData,
  pose: PlayerPose,
  motion: PlayerMotion,
  x: number,
  z: number,
  blocked?: Blocked,
) {
  const ground = data.ground.heightAt(x, z);
  if (ground === null || data.obstacles.hits(x, z) || blocked?.(x, z)) return false;
  const reach = motion.grounded ? PLAYER.maxStepUpMeters : PLAYER.groundToleranceMeters;
  return ground <= pose.y + reach;
}

/** Anda pelo que a velocidade pede; na parede, desliza por um eixo de cada vez. */
function moveHorizontal(
  data: RegionData,
  pose: PlayerPose,
  motion: PlayerMotion,
  dt: number,
  blocked?: Blocked,
) {
  const x = pose.x + motion.vx * dt;
  const z = pose.z + motion.vz * dt;
  if (canEnter(data, pose, motion, x, z, blocked)) {
    pose.x = x;
    pose.z = z;
    return;
  }
  if (canEnter(data, pose, motion, x, pose.z, blocked)) {
    pose.x = x;
    motion.vz = 0;
  } else if (canEnter(data, pose, motion, pose.x, z, blocked)) {
    pose.z = z;
    motion.vx = 0;
  } else {
    motion.vx = 0;
    motion.vz = 0;
    motion.slideSeconds = 0;
  }
}

function jump(motion: PlayerMotion, input: MoveInput, dt: number): void {
  motion.jumpBufferSeconds = input.jump
    ? PLAYER.jumpBufferSeconds
    : Math.max(0, motion.jumpBufferSeconds - dt);
  if (motion.grounded) motion.coyoteSeconds = PLAYER.coyoteSeconds;
  else motion.coyoteSeconds = Math.max(0, motion.coyoteSeconds - dt);
  if (motion.jumpBufferSeconds === 0 || motion.coyoteSeconds === 0) return;
  motion.vy = JUMP_SPEED;
  motion.grounded = false;
  motion.coyoteSeconds = 0;
  motion.jumpBufferSeconds = 0;
}

/** No chão acompanha o piso; sem chão embaixo, cai com a gravidade e pousa. */
function updateVertical(
  data: RegionData,
  pose: PlayerPose,
  motion: PlayerMotion,
  dt: number,
): void {
  const ground = data.ground.heightAt(pose.x, pose.z) ?? pose.y;
  if (motion.grounded) {
    if (pose.y - ground <= PLAYER.groundToleranceMeters) {
      pose.y = ground;
      return;
    }
    motion.grounded = false;
  }
  motion.vy -= PLAYER.gravityMetersPerSecond2 * dt;
  pose.y += motion.vy * dt;
  if (pose.y > ground || motion.vy > 0) return;
  pose.y = ground;
  motion.vy = 0;
  motion.grounded = true;
}

function updateEyes(motion: PlayerMotion, dt: number): void {
  const wanted = motion.crouching ? -PLAYER.crouchEyeDropMeters : 0;
  motion.eyeOffsetMeters +=
    (wanted - motion.eyeOffsetMeters) * approach(PLAYER.crouchEyeSeconds, dt);
}

/** Um passo do corpo: velocidade, deslize, pulo, queda e pouso. */
export function updateMotion(
  data: RegionData,
  pose: PlayerPose,
  motion: PlayerMotion,
  input: MoveInput,
  speeds: MoveSpeeds,
  dt: number,
  blocked?: Blocked,
): void {
  wishDirection(pose, input);
  maybeStartSlide(motion, input, speeds);
  if (motion.slideSeconds > 0) slideVelocity(motion, dt);
  else steer(motion, targetSpeed(input, speeds), dt);
  motion.crouching = input.crouch;
  moveHorizontal(data, pose, motion, dt, blocked);
  jump(motion, input, dt);
  updateVertical(data, pose, motion, dt);
  updateEyes(motion, dt);
}
