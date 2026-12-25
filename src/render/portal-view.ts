// Os dois portões da praça (tópico 185): grade e dois cones. Ao pagar, os cones saltam e a grade
// abre girando. Peças da praça: ficam no grupo que se esconde fora dela.
import type { Object3D, Scene } from 'three';
import { PLAZA_PORTALS } from '../config/regions';
import { PORTAL_VIEW as VIEW } from '../config/reopening-view';
import { regionData } from '../sim/region-data';
import { gateStage } from '../sim/regions';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';

const GROUND = regionData('plaza').ground;

interface PortalState {
  gate: Object3D;
  cones: Object3D[];
  /** 0 fechada a 1 aberta. */
  open: number;
  /** Segundos desde que abriu; -1 = ainda fechada. */
  jump: number;
}

const clone = (models: ModelStore, name: 'fence-gate' | 'cone'): Object3D =>
  models.getLightModel(name).clone();

const approach = (value: number, target: number, step: number): number =>
  value + Math.sign(target - value) * Math.min(Math.abs(target - value), step);

/** A grade gira até aberta e, na hora em que abre, os cones saltam uma vez. */
function animate(portal: PortalState, rotationY: number, opened: boolean, dt: number): void {
  if (opened && portal.jump < 0) portal.jump = 0;
  portal.open = approach(portal.open, opened ? 1 : 0, dt / VIEW.openSeconds);
  portal.gate.rotation.y = rotationY + portal.open * VIEW.openAngle;
  const jumping = portal.jump >= 0 && portal.jump < VIEW.coneJumpSeconds;
  if (jumping) portal.jump += dt;
  const lift = jumping
    ? Math.sin((portal.jump / VIEW.coneJumpSeconds) * Math.PI) * VIEW.coneJumpMeters
    : 0;
  for (const cone of portal.cones) {
    cone.position.y = (GROUND.heightAt(cone.position.x, cone.position.z) ?? 0) + lift;
  }
}

export function createPortals(scene: Scene, models: ModelStore) {
  const portals = PLAZA_PORTALS.map((portal) => {
    const y = GROUND.heightAt(portal.x, portal.z) ?? 0;
    const gate = clone(models, 'fence-gate');
    gate.position.set(portal.x, y, portal.z);
    gate.rotation.y = portal.rotationY;
    scene.add(gate);
    const cones = [-1, 1].map((side) => {
      const cone = clone(models, 'cone');
      // Os cones ficam de cada lado da grade, do lado de dentro da praça.
      const sideX = Math.cos(portal.rotationY) * VIEW.coneSideMeters * side;
      const sideZ = -Math.sin(portal.rotationY) * VIEW.coneSideMeters * side;
      const inX = -Math.sin(portal.rotationY) * VIEW.coneInMeters;
      const inZ = -Math.cos(portal.rotationY) * VIEW.coneInMeters;
      cone.position.set(portal.x + sideX + inX, y, portal.z + sideZ + inZ);
      scene.add(cone);
      return cone;
    });
    return { gate, cones, open: 0, jump: -1 } satisfies PortalState;
  });
  return {
    update(state: GameState, dt: number): void {
      for (const [index, portal] of portals.entries()) {
        const rules = PLAZA_PORTALS[index];
        if (rules) animate(portal, rules.rotationY, gateStage(state, rules.to) === 'enter', dt);
      }
    },
  };
}
