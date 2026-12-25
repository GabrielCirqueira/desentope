import type { GameEvent } from '../sim/events';

/**
 * Todo acontecimento do jogo tem o som previsto aqui: o TypeScript reclama se um
 * novo ficar sem. `material` e `tool` são escolhidos na hora.
 */
export const EVENT_SOUNDS: Record<GameEvent['type'], string> = {
  pieceRemoved: 'material: puxar e soltar, e a ferramenta',
  pieceHit: 'material: puxar, e a ferramenta',
  layerCleared: 'prizeLayer',
  // Cada atividade tem som próprio (tópico 59): catar, arrancar em 3 estágios, ralo e caminhão.
  targetHit: 'big1, big2 ou big3, só no objeto grande',
  pieceTaken: 'pick (até 3, subindo de tom) no solto; os outros, material',
  targetCleared: 'drainOpen, só no ralo',
  pileFell: 'truck',
  bigReleased: 'truck, quando chega ao caminhão',
  areaCleared: 'prizeLayer',
  backpackFull: 'backpackFull',
  sold: 'drop e coin',
  upgradeBought: 'buy',
  toolChanged: 'prizeTool',
  toolBought: 'buy',
  wrongTool: 'backpackFull (som seco)',
  combo: 'pick, subindo de tom a cada peça da sequência',
  rareRevealed: 'prizeRare',
  rareCollected: 'coin',
  plugPulled: 'releaseConcrete',
  finaleEnded: 'prizeCount',
  cityCleaned: 'prizeCount',
  toyUsed: 'prizeTool',
  bigBonus: 'coin',
  plantWatered: 'coin',
  stallRent: 'coin',
  regionCleaned: 'prizeCount',
  // Lote 9: sons provisórios, os mais parecidos que já existem (docs/sons-que-faltam.md).
  regionOpened: 'shopOpen',
  regionEnter: 'nenhum (a cortina cobre a troca)',
  repairDone: 'buy',
  shopPlank: 'bigRelease',
  shopOpened: 'shopOpen',
  rentPaid: 'coin',
  requestOffered: 'bell',
  requestAccepted: 'buy',
  requestDone: 'prizeRare',
  dogFound: 'dog',
  // Lote 10: o som da troca de região vem com o tópico 198.
  regionEntered: 'prizeLayer',
};
