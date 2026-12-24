import type { GameEvent } from '../sim/events';

/**
 * Todo acontecimento do jogo tem o som previsto aqui: o TypeScript reclama se um
 * novo ficar sem. `material` e `tool` são escolhidos na hora.
 */
export const EVENT_SOUNDS: Record<GameEvent['type'], string> = {
  pieceRemoved: 'material: puxar e soltar, e a ferramenta',
  pieceHit: 'material: puxar, e a ferramenta',
  layerCleared: 'prizeLayer',
  // Alvos novos da praça: por enquanto reaproveitam os sons das camadas. TODO(tópico 59): sons próprios.
  targetHit: 'material: puxar, e a ferramenta',
  pieceTaken: 'material: puxar e soltar, e a ferramenta',
  targetCleared: 'drop',
  // O objeto grande solto reaproveita o baque do concreto. TODO(tópico 59): som próprio.
  bigReleased: 'releaseConcrete',
  areaCleared: 'prizeLayer',
  tooWeak: 'backpackFull',
  backpackFull: 'backpackFull',
  sold: 'drop e coin',
  upgradeBought: 'buy',
  toolChanged: 'prizeTool',
  rareRevealed: 'prizeRare',
  rareCollected: 'coin',
  plugPulled: 'releaseConcrete',
  finaleEnded: 'prizeCount',
};
