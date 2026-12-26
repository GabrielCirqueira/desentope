// Os dois portões da praça (F24, tópico 185): esconde o prédio atrás de cada grade sem mexer no
// mapa gravado, monta a entrada de 6 m com paredes, chão, fachada ao fundo e 3 peças da região,
// e gira a grade na dobradiça com os cones saltando ao abrir.
import { Group, type Object3D, type Scene } from 'three';
import type { ModelName } from '#configuracao/cena/modelos';
import { SHOPS } from '#configuracao/reabertura/lojas';
import { PORTAL_SCENE, type PortalPiece } from '#configuracao/regioes/cenario-do-portao';
import { PLAZA_BASE } from '#configuracao/regioes/mapa';
import { PORTAL_VIEW as VIEW } from '#configuracao/regioes/portoes-na-tela';
import { PLAZA_PORTALS, type Portal } from '#configuracao/regioes/regioes';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { addMerged } from '#desenho/regioes/mapa';
import type { GameState } from '#regras/partida/estado';
import { regionData } from '#regras/regioes/dados-da-regiao';
import { gateStage } from '#regras/regioes/regioes';

const GROUND = regionData('plaza').ground;

interface PortalState {
  hinge: Object3D;
  cones: Object3D[];
  /** 0 fechada a 1 aberta. */
  open: number;
  /** Segundos desde que abriu; -1 = ainda fechada. */
  jump: number;
}

const clone = (models: ModelStore, name: ModelName): Object3D => models.getLightModel(name).clone();

const approach = (value: number, target: number, step: number): number =>
  value + Math.sign(target - value) * Math.min(Math.abs(target - value), step);

function wallCoord(portal: Portal): { x: number; z: number } {
  return {
    x: Math.round(portal.x + Math.sin(portal.rotationY) * PORTAL_SCENE.wallOffsetMeters),
    z: Math.round(portal.z + Math.cos(portal.rotationY) * PORTAL_SCENE.wallOffsetMeters),
  };
}

/** Os módulos de fachada comum atrás de cada portão que saem do desenho para abrir o vão. */
export function portalHiddenItems(): typeof PLAZA_BASE.items {
  return PLAZA_PORTALS.flatMap((portal) => {
    const wall = wallCoord(portal);
    return PLAZA_BASE.items.filter(
      (item) =>
        item.model.startsWith('building-') &&
        item.position[0] === wall.x &&
        item.position[2] === wall.z &&
        !SHOPS.some((shop) => shop.x === item.position[0] && shop.z === item.position[2]),
    );
  });
}

/** Todos os modelos leves usados pelos portões e pelos cenários de 6 m atrás deles. */
export function getPortalModels(): ModelName[] {
  const names = new Set<ModelName>(['fence-gate', 'cone', 'building-a-blank']);
  for (const region of Object.values(PORTAL_SCENE.regions)) {
    if (!region) continue;
    for (const piece of [...region.floors, ...region.backFacade, ...region.pieces]) {
      names.add(piece.model);
    }
  }
  return [...names];
}

function addPiece(parent: Object3D, models: ModelStore, piece: PortalPiece): void {
  const object = clone(models, piece.model);
  object.position.set(piece.x, piece.y, piece.z);
  object.rotation.y = piece.rotationY;
  parent.add(object);
}

/** Monta a entrada de 6 m atrás do portão: chão, paredes dos dois lados, fachada e 3 peças. */
function buildBackdrop(scene: Scene, models: ModelStore, portal: Portal, y: number): void {
  const region = PORTAL_SCENE.regions[portal.to as keyof typeof PORTAL_SCENE.regions];
  if (!region) return;
  const wall = wallCoord(portal);
  const entry = new Group();
  entry.position.set(wall.x, y, wall.z);
  entry.rotation.y = portal.rotationY;
  for (const side of PORTAL_SCENE.sideWalls) {
    for (const height of side.heights) {
      addPiece(entry, models, {
        model: 'building-a-blank',
        x: side.x,
        y: height,
        z: side.z,
        rotationY: side.rotationY,
      });
    }
  }
  for (const piece of [...region.floors, ...region.backFacade, ...region.pieces]) {
    addPiece(entry, models, piece);
  }
  addMerged(scene, entry);
}

/** A grade gira na dobradiça até abrir e, na hora em que abre, os cones saltam uma vez. */
function animate(
  portal: PortalState,
  rotationY: number,
  opened: boolean,
  settled: boolean,
  dt: number,
): void {
  if (settled && opened) {
    portal.open = 1;
    portal.jump = VIEW.coneJumpSeconds;
  }
  if (opened && portal.jump < 0) portal.jump = 0;
  portal.open = approach(portal.open, opened ? 1 : 0, dt / VIEW.openSeconds);
  portal.hinge.rotation.y = rotationY + portal.open * VIEW.openAngle;
  const jumping = portal.jump >= 0 && portal.jump < VIEW.coneJumpSeconds;
  if (jumping) portal.jump += dt;
  const arc = jumping ? Math.sin((portal.jump / VIEW.coneJumpSeconds) * Math.PI) : 0;
  const lift = arc * VIEW.coneJumpMeters;
  for (const [index, cone] of portal.cones.entries()) {
    const ground = GROUND.heightAt(cone.position.x, cone.position.z) ?? 0;
    cone.position.y = ground + lift;
    cone.rotation.z = (index === 0 ? -1 : 1) * arc * PORTAL_SCENE.coneTiltRadians;
  }
}

export function createPortals(scene: Scene, models: ModelStore) {
  let first = true;
  const portals = PLAZA_PORTALS.map((portal) => {
    const y = GROUND.heightAt(portal.x, portal.z) ?? 0;
    buildBackdrop(scene, models, portal, y);
    const hinge = new Group();
    const hingeX = Math.cos(portal.rotationY) * -PORTAL_SCENE.hingeMeters;
    const hingeZ = -Math.sin(portal.rotationY) * -PORTAL_SCENE.hingeMeters;
    hinge.position.set(portal.x + hingeX, y, portal.z + hingeZ);
    hinge.rotation.y = portal.rotationY;
    const gate = clone(models, 'fence-gate');
    gate.position.x = PORTAL_SCENE.hingeMeters;
    hinge.add(gate);
    scene.add(hinge);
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
    return { hinge, cones, open: 0, jump: -1 } satisfies PortalState;
  });
  return {
    update(state: GameState, dt: number): void {
      for (const [index, portal] of portals.entries()) {
        const rules = PLAZA_PORTALS[index];
        if (rules) {
          animate(portal, rules.rotationY, gateStage(state, rules.to) === 'enter', first, dt);
        }
      }
      first = false;
    },
  };
}
