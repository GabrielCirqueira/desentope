import type { GameEvent } from '../sim/events';

/**
 * Todo acontecimento do jogo tem o som previsto aqui: o TypeScript reclama se um
 * novo ficar sem. `material` e `tool` são escolhidos na hora.
 */
export const EVENT_SOUNDS: Record<GameEvent['type'], string> = {
  pieceRemoved: 'material: puxar e soltar, e a ferramenta',
  pieceHit: 'material: puxar, e a ferramenta',
  layerCleared: 'prizeLayer',
  backpackFull: 'backpackFull',
  sold: 'drop e coin',
  upgradeBought: 'buy',
  toolChanged: 'prizeTool',
  rareRevealed: 'prizeRare',
  rareCollected: 'coin',
  plugPulled: 'releaseConcrete',
  finaleEnded: 'prizeCount',
};
