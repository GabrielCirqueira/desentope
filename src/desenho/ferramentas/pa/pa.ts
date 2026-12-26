// A pá: mergulha, sobe com o torrão crescendo e joga por cima do ombro.
import { Group, type Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { type PoseOffset, SHOVEL_VIEW } from '#configuracao/ferramentas/pa/pa-na-tela';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import type { HandOffset } from '#desenho/ferramentas/comum/comportamento';
import type { ToolView } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { materialOf } from '#regras/ferramentas/comum/posse-e-troca';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';

type Clod = keyof typeof SHOVEL_VIEW.clods;
const CLODS = Object.keys(SHOVEL_VIEW.clods) as Clod[];
const REST: PoseOffset = { move: [0, 0, 0], tilt: [0, 0, 0] };
const from = new Vector3();
const to = new Vector3();

const smooth = (t: number): number => t * t * (3 - 2 * t);

/** Escreve em `out` o meio do caminho entre dois lugares. */
export function mixPose(a: PoseOffset, b: PoseOffset, t: number, out: HandOffset): void {
  const at = (from: number, to: number): number => from + (to - from) * t;
  out.move.set(at(a.move[0], b.move[0]), at(a.move[1], b.move[1]), at(a.move[2], b.move[2]));
  out.tilt.set(at(a.tilt[0], b.tilt[0]), at(a.tilt[1], b.tilt[1]), at(a.tilt[2], b.tilt[2]));
}

/** Um torrão de cada material, para a lâmina e para o ar. */
function createClods(models: ModelStore): Map<Clod, Object3D> {
  return new Map(CLODS.map((id) => [id, models.getModel(SHOVEL_VIEW.clods[id]).clone()]));
}

/** A pá com um torrão preso à lâmina, que nasce escondido. */
export function loadShovel(model: Object3D, models: ModelStore): Group {
  const group = new Group();
  group.add(model.clone());
  for (const [id, clod] of createClods(models)) {
    clod.name = `clod-${id}`;
    clod.position.fromArray(SHOVEL_VIEW.clodPosition);
    // Deitada na mão, o lado de cima da lâmina é o de trás do modelo.
    clod.rotation.x = -Math.PI / 2;
    clod.visible = false;
    group.add(clod);
  }
  return group;
}

export function createShovelView(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
  tool: ToolView,
) {
  const inAir = createClods(models);
  for (const clod of inAir.values()) {
    clod.visible = false;
    scene.add(clod);
  }
  let clod: Clod = 'mud';
  let thrown: number = SHOVEL_VIEW.throwSeconds;
  let flight: number = SHOVEL_VIEW.flightSeconds;
  let flown = 1;
  let tossed = false;
  const dumpster = new Vector3();

  function pose(charge: number, out: HandOffset): void {
    const { diveShare, dive, lifted, throwSeconds, throwUpShare } = SHOVEL_VIEW;
    if (thrown < throwSeconds) {
      const t = thrown / throwSeconds;
      if (t < throwUpShare) mixPose(lifted, SHOVEL_VIEW.thrown, smooth(t / throwUpShare), out);
      else mixPose(SHOVEL_VIEW.thrown, REST, smooth((t - throwUpShare) / (1 - throwUpShare)), out);
    } else if (charge < diveShare) mixPose(REST, dive, smooth(charge / diveShare), out);
    else mixPose(dive, lifted, smooth((charge - diveShare) / (1 - diveShare)), out);
  }

  function fly(dtSeconds: number): void {
    flight += dtSeconds;
    const t = flight / SHOVEL_VIEW.flightSeconds;
    for (const [id, object] of inAir) object.visible = id === clod && t < 1;
    const object = inAir.get(clod);
    if (!object || t >= 1) return;
    camera.updateMatrixWorld();
    camera.localToWorld(from.set(...SHOVEL_VIEW.flightFrom));
    if (tossed) to.copy(dumpster);
    else {
      const [x = 0, y = 0, z = 0] = FEEL.flying.backpackOffset;
      camera.localToWorld(to.set(x, y, z));
    }
    // Para a mochila, cai cada vez mais depressa; para a caçamba, é um arremesso.
    object.position.lerpVectors(from, to, tossed ? t : t * t);
    const arc = tossed ? SHOVEL_VIEW.tossArcMeters : SHOVEL_VIEW.flightArcMeters;
    object.position.y += Math.sin(Math.PI * t) * arc;
    object.rotation.set(t * SHOVEL_VIEW.flightSpinRadians, 0, t);
    const { flightScale } = SHOVEL_VIEW;
    const flightEndScale = tossed ? flightScale : SHOVEL_VIEW.flightEndScale;
    object.scale.setScalar(flown * (flightScale + (flightEndScale - flightScale) * t));
  }

  /** O torrão na lâmina: do material mirado, do tamanho da carga. */
  function load(state: GameState): void {
    const { shovelCharge } = state.gesture;
    const target = state.targets[state.aimTarget];
    if (target && shovelCharge > 0) clod = materialOf(target) === 'concrete' ? 'concrete' : 'mud';
    const loaded = thrown >= SHOVEL_VIEW.throwSeconds && shovelCharge > SHOVEL_VIEW.diveShare;
    for (const id of CLODS) {
      const object = tool.part(`clod-${id}`);
      if (!object) continue;
      object.visible = loaded && id === clod;
      object.scale.setScalar(SHOVEL_VIEW.clodScale * shovelCharge);
    }
  }

  return {
    react(event: GameEvent): void {
      if (event.type !== 'shovelThrown') return;
      thrown = 0;
      if (event.pieces === 0) return;
      flight = 0;
      flown = Math.max(0.5, event.charge);
      tossed = event.dumpster !== null;
      if (event.dumpster)
        dumpster.set(event.dumpster.x, SHOVEL_VIEW.tossHeightMeters, event.dumpster.z);
    },
    update(state: GameState, dtSeconds: number): void {
      thrown += dtSeconds;
      fly(dtSeconds);
      const offset = tool.handOffset();
      if (state.tools.held !== 'shovel' || !offset) return;
      pose(state.gesture.shovelCharge, offset);
      load(state);
    },
  };
}
