// Os movimentos de uma pessoa, feitos por conta: andar, respirar, olhar, acenar, comemorar e sentar.
import { RESIDENTS_VIEW as VIEW } from '#configuracao/moradores/moradores-na-tela';
import type { Body } from '#desenho/moradores/multidao';

export interface Mood {
  moving: boolean;
  sitting: boolean;
  /** Segundos que faltam do aceno e da comemoração. */
  waving: number;
  cheering: number;
}

const TURN = Math.PI * 2;

/** Vira a cabeça para a pessoa que joga, se ela está perto. */
export function lookAtPlayer(body: Body, player: { x: number; z: number }): void {
  const dx = player.x - body.x;
  const dz = player.z - body.z;
  let angle = 0;
  if (Math.hypot(dx, dz) < VIEW.look.meters) {
    angle = Math.atan2(dx, dz) - body.facing;
    angle = Math.atan2(Math.sin(angle), Math.cos(angle));
  }
  body.head = Math.max(-VIEW.look.radians, Math.min(VIEW.look.radians, angle));
}

function walk(body: Body, clock: number): void {
  const phase = clock * VIEW.swingHertz * TURN;
  const swing = Math.sin(phase) * VIEW.swingRadians;
  body.armL = swing;
  body.armR = -swing;
  body.legL = -swing;
  body.legR = swing;
  body.y += Math.abs(Math.sin(phase)) * VIEW.walkRiseMeters;
}

/** Preenche braços, pernas e o sobe e desce; `body.x`, `y` e `z` já vêm com o lugar. */
export function move(body: Body, mood: Mood, clock: number): void {
  body.armL = 0;
  body.armR = 0;
  body.legL = 0;
  body.legR = 0;
  body.splay = 0;
  body.breathe = 1 + Math.sin(clock * VIEW.idleBobHertz * TURN) * VIEW.breatheShare;
  if (mood.moving) walk(body, clock);
  if (mood.sitting) {
    body.legL = VIEW.sitLegRadians;
    body.legR = VIEW.sitLegRadians;
    body.y -= VIEW.sitDropMeters;
  }
  if (mood.waving > 0) {
    body.armR = VIEW.wave.armRadians;
    body.splay =
      VIEW.wave.splayRadians + Math.sin(clock * VIEW.wave.hertz * TURN) * VIEW.wave.swayRadians;
  }
  if (mood.cheering > 0) {
    body.armL = VIEW.cheer.armRadians;
    body.armR = VIEW.cheer.armRadians;
    body.splay = VIEW.cheer.splayRadians;
    body.y += Math.abs(Math.sin(clock * VIEW.cheer.hopHertz * Math.PI)) * VIEW.cheer.hopMeters;
  }
}
