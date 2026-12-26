import { type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { MILESTONES } from '#configuracao/ferramentas/comum/marcos-de-nivel';
import { SWING_VIEW } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { getMaterial } from '#configuracao/lixo/materiais';
import { LAYERS, type LayerId } from '#configuracao/lixo/resistencia';
import { FEEL } from '#configuracao/lixo/sensacao-da-puxada';
import { RARE_VIEW } from '#configuracao/raros/raros';
import type { ModelStore } from '#desenho/cena/modelos/carregador';
import { createContinuousEffects } from '#desenho/efeitos/efeito-continuo';
import { createParticles } from '#desenho/efeitos/particulas';
import type { ToolView } from '#desenho/ferramentas/comum/ferramenta-na-mao';
import { createGestureViews } from '#desenho/ferramentas/comum/gestos';
import { createCameraShake } from '#desenho/jogador/tremor-da-camera';
import { createTakenPieces } from '#desenho/lixo/pecas/pecas-a-caminho';
import { getStatsOf } from '#regras/comercio/numeros-das-melhorias';
import { atLevel, levelOf } from '#regras/ferramentas/comum/marcos-de-nivel';
import { isSwingTool } from '#regras/ferramentas/golpe/golpe';
import { getAimPoint } from '#regras/lixo/alvos/alvo-na-mira';
import type { Target } from '#regras/lixo/alvos/alvos';
import type { GameState } from '#regras/partida/estado';
import type { GameEvent } from '#regras/partida/eventos';
import { dataOf } from '#regras/regioes/dados-da-regiao';

type PullEvent = GameEvent & { type: 'pieceRemoved' | 'pieceHit' };

const point = new Vector3();
/** O estouro sai da altura do meio do monte. */
const BURST_HEIGHT_METERS = 0.5;

/** Material real do alvo ou da área na região atual, convertido para o índice de `LAYERS`. */
function materialIdOf(state: GameState, area: number, target?: Target): LayerId {
  return target?.material ?? dataOf(state).areas[area]?.id ?? AREAS[area]?.id ?? 'leaves';
}

const layerIndexOf = (id: LayerId): number =>
  Math.max(
    0,
    LAYERS.findIndex((layer) => layer.id === id),
  );

function aimColor(state: GameState | null): number {
  const matId = state
    ? materialIdOf(state, state.layerIndex, state.targets[state.aimTarget])
    : LAYERS[0]?.id;
  return getMaterial(matId).particle.color;
}

/** Os estouros de alvo: acabou, ou uma leva do monte caiu. */
function createBursts(
  particles: ReturnType<typeof createParticles>,
  sparks: ReturnType<typeof createParticles>,
  shake: ReturnType<typeof createCameraShake>,
) {
  /** O monte que acaba estoura (partículas do material e um tranco); a sujeira solta um brilho. */
  function clearedAt(state: GameState, index: number): void {
    const target = state.targets[index];
    if (target?.kind === 'pile') {
      const { particle, glows } = getMaterial(materialIdOf(state, target.area, target));
      point.set(target.x, target.y + BURST_HEIGHT_METERS, target.z);
      (glows ? sparks : particles).emit(point, FEEL.pile.burstParticles, particle);
      shake.kick();
    } else if (target?.kind === 'drain') {
      point.set(target.x, target.y + FEEL.drain.burstHeightMeters, target.z);
      particles.emit(point, FEEL.drain.burstParticles, FEEL.wash.foam);
      shake.kick();
    } else if (target?.kind === 'dirt') {
      point.set(target.x, target.y + FEEL.wash.shineHeightMeters, target.z);
      sparks.emit(point, FEEL.wash.shineParticles, FEEL.wash.shine);
    }
  }

  /** Uma leva do monte caindo; no desabamento, o dobro. */
  function fellAt(state: GameState, index: number, collapsed: boolean): void {
    const target = state.targets[index];
    if (!target) return;
    const { particle, glows } = getMaterial(materialIdOf(state, target.area, target));
    point.set(target.x, target.y + BURST_HEIGHT_METERS, target.z);
    const amount = collapsed ? FEEL.pile.burstParticles : FEEL.pile.fallParticles;
    (glows ? sparks : particles).emit(point, amount, particle);
    shake.kick();
  }

  return { clearedAt, fellAt };
}

/** Onde o jato bate, ou o alvo mirado para as outras. */
function streamEnd(state: GameState): Vector3 | null {
  const { jet } = state;
  if (state.tools.held === 'hose') return jet.on ? point.set(jet.x, jet.y, jet.z) : null;
  return getAimPoint(state, point) ? point : null;
}

const water = { fanMeters: 0, aroundMeters: 0 };

/** O que o nível da mangueira mostra: o leque e a roda de respingos. */
function waterOf(state: GameState | null): typeof water {
  const level = state ? levelOf(state, 'hose') : 1;
  const { lineMeters, splashMeters, aroundAt } = MILESTONES.hose;
  water.fanMeters = level >= MILESTONES.hose.fanAt ? atLevel(lineMeters, level) : 0;
  water.aroundMeters = level >= aroundAt ? atLevel(splashMeters, level) : 0;
  return water;
}

/** Tudo que responde a uma puxada na tela. Começa no mesmo quadro do evento. */
/** O pé de cabra dá um tranco a cada tábua que solta. */
const PRY_KICKS_PER_SECOND = 2;
/** E a batida no que não sai é curta. */
const DRY_KICKS_PER_SECOND = 5;

export function createPullEffects(
  scene: Scene,
  camera: PerspectiveCamera,
  models: ModelStore,
  tool: ToolView,
  layerCount: number,
) {
  const particles = createParticles(scene);
  const sparks = createParticles(scene, true);
  const taken = createTakenPieces(scene, camera, models, tool, layerCount);
  const shake = createCameraShake();
  const gestures = createGestureViews(scene, camera, models, tool, (kind, at) => {
    const { particle } = getMaterial(kind === 'axe' ? 'wood' : 'concrete');
    particles.emit(at, SWING_VIEW.chips, particle);
    shake.kick(SWING_VIEW.shake[kind]);
  });
  const continuous = createContinuousEffects(scene, camera, tool, particles);
  const { clearedAt, fellAt } = createBursts(particles, sparks, shake);
  let aimed: GameState | null = null;

  /** Esfregando, sai espuma, não pedaços do material da área. */
  function foamAt(removed: boolean): void {
    particles.emit(point, FEEL.wash.foamParticles, FEEL.wash.foam);
    if (removed) shake.kick();
  }

  /** As lascas do golpe saem da peça que quebra (render/swing-view); aqui, só o que voa. */
  function swung(event: PullEvent, state: GameState): void {
    getAimPoint(state, point);
    const mat = layerIndexOf(materialIdOf(state, event.layerIndex, state.targets[state.aimTarget]));
    if (event.type === 'pieceRemoved' && event.toBackpack !== false)
      taken.launch(state, mat, event.count, point);
  }

  function pulled(event: PullEvent, state: GameState): void {
    const { held } = state.tools;
    if (isSwingTool(held)) {
      swung(event, state);
      return;
    }
    // Estas têm o próprio movimento (corda, barrinha, golpe): a puxada não mexe a mão.
    const moves = held === 'hook' || held === 'shovel';
    if (!moves) tool.kick(getStatsOf(state).pullsPerSecond);
    // A última peça de uma camada já não está mais sob a mira: usa o ponto anterior.
    getAimPoint(state, point);
    const aimedTarget = state.targets[state.aimTarget];
    if (aimedTarget?.kind === 'dirt') {
      foamAt(event.type === 'pieceRemoved');
      return;
    }
    const matId = materialIdOf(state, event.layerIndex, aimedTarget);
    const { particle, glows, particleShare = 1 } = getMaterial(matId);
    const base = event.type === 'pieceHit' ? FEEL.particles.perHit : FEEL.particles.perPull;
    (glows ? sparks : particles).emit(point, Math.ceil(base * particleShare), particle);
    if (event.type === 'pieceHit') return;
    // Grande, sujeira e ralo pagam na hora: nada voa até a mochila.
    if (event.toBackpack !== false) taken.launch(state, layerIndexOf(matId), event.count, point);
    shake.kick();
  }

  return {
    react(event: GameEvent, state: GameState): void {
      gestures.react(event, state);
      // Batida seca: a ferramenta bate e nada sai.
      if (event.type === 'wrongTool' || event.type === 'targetLocked')
        tool.kick(DRY_KICKS_PER_SECOND);
      if (event.type === 'bigReleased') shake.kick(FEEL.big.releaseShake);
      if (event.type === 'shopPlank') tool.kick(PRY_KICKS_PER_SECOND);
      else if (event.type === 'pileFell') fellAt(state, event.target, event.collapsed);
      else if (event.type === 'targetCleared') {
        clearedAt(state, event.target);
      } else if (event.type === 'pieceRemoved' || event.type === 'pieceHit') {
        pulled(event, state);
      }
    },
    /** O objeto grande pousa no caminhão: partículas do material dele. */
    land(at: Vector3, area: number): void {
      const matId = aimed ? materialIdOf(aimed, area) : AREAS[area]?.id;
      const { particle, glows } = getMaterial(matId);
      (glows ? sparks : particles).emit(at, FEEL.big.landParticles, particle);
    },
    /** Faíscas douradas, quando um raro é pego. */
    burst(at: Vector3): void {
      sparks.emit(at, RARE_VIEW.sparks, RARE_VIEW.spark);
    },
    /** A cada quadro, para o jato e a sucção seguirem a mira. */
    follow(state: GameState): void {
      aimed = state;
    },
    update(dtSeconds: number): void {
      const target = aimed && !aimed.finished ? streamEnd(aimed) : null;
      continuous.update(dtSeconds, target, aimColor(aimed), waterOf(aimed));
      particles.update(dtSeconds);
      sparks.update(dtSeconds);
      taken.update(dtSeconds);
      if (aimed) gestures.update(aimed, dtSeconds);
    },
    shake: (dtSeconds: number) => shake.apply(camera, dtSeconds),
    setShakeScale: shake.setScale,
  };
}
