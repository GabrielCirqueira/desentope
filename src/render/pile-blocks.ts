import { Box3, type Object3D, type Scene } from 'three';
import { LAYERS, type Layer } from '../config/layers';
import { PILE } from '../config/pile';
import { getLayerFraction, getPileBaseHeight, getPileHeightScale } from '../sim/pile';
import type { GameState } from '../sim/state';
import type { ModelStore } from './model-loader';
import { castShadows } from './static-object';

interface Block {
  object: Object3D;
  height: number;
}

/** Fundura em que o topo do próximo bloco fica logo abaixo da superfície atual. */
function hiddenDepth(block: Block): number {
  return Math.max(0, block.height - PILE.surfaceMeters * PILE.minHeightScale);
}

function createBlock(scene: Scene, models: ModelStore, layer: Layer): Block {
  const object = models.getModel(layer.blockModel).clone();
  castShadows(object);
  object.visible = false;
  scene.add(object);
  return { object, height: new Box3().setFromObject(object).max.y };
}

/** Espera escondido por baixo do bloco atual. */
function placeNext(block: Block, state: GameState): void {
  block.object.position.y = getPileBaseHeight(state) - hiddenDepth(block);
  block.object.scale.y = 1;
}

/** Os blocos das camadas carregadas. Só o atual e, no fim, o próximo aparecem. */
export function createPileBlocks(scene: Scene, models: ModelStore, layerCount: number) {
  const blocks = LAYERS.slice(0, layerCount).map((layer) => createBlock(scene, models, layer));
  // Distância que o bloco da vez ainda tem para subir.
  let sinking = 0;
  let shownLayer = 0;

  const placeCurrent = (block: Block, state: GameState, frameSeconds: number): void => {
    const speed = hiddenDepth(block) / PILE.riseSeconds;
    sinking = Math.max(0, sinking - speed * frameSeconds);
    block.object.position.y = getPileBaseHeight(state) - sinking;
    block.object.scale.y = getPileHeightScale(state);
  };

  const startRise = (layer: number): void => {
    shownLayer = layer;
    const block = blocks[layer];
    sinking = block ? hiddenDepth(block) : 0;
  };

  return {
    update(state: GameState, frameSeconds: number): void {
      const nextShows = getLayerFraction(state) <= PILE.nextBlockFraction;
      if (state.layerIndex !== shownLayer) startRise(state.layerIndex);
      for (const [index, block] of blocks.entries()) {
        // No final o bloco já saiu: sobra o tampão.
        const current = index === state.layerIndex && state.finale.stage === 'none';
        const next = index === state.layerIndex + 1 && nextShows;
        block.object.visible = current || next;
        if (current) placeCurrent(block, state, frameSeconds);
        if (next) placeNext(block, state);
      }
    },
  };
}
