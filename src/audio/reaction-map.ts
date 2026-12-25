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
  targetLocked: 'backpackFull (som seco)',
  hookThrown: 'hook, mais agudo',
  hookStuck: 'hook',
  pileWashed: 'cleanStep',
  swingStruck: 'pullWood ou pullConcrete, mais grave na marreta',
  shovelThrown: 'shovel; cleanStep junto, se foi na faixa',
  rakeReleased: 'pullLeaves e backpackIn; coin, se estava cheio',
  combo: 'pick, subindo de tom a cada peça da sequência',
  rareRevealed: 'prizeRare',
  rareCollected: 'coin',
  plugPulled: 'releaseConcrete',
  finaleEnded: 'prizeCount',
  cityCleaned: 'cityClean, e fogos se a cidade ficou 100%',
  toyUsed: 'swing, seesaw, slide ou gazebo, e a criança rindo',
  bigBonus: 'coinsBounce',
  plantWatered: 'water',
  stallRent: 'rent',
  regionCleaned: 'regionClean',
  // Lotes 9 e 10: cada acontecimento tem o seu som (docs/importados/sons-lote-10.md).
  regionOpened: 'steelDoor',
  regionEnter: 'curtainDown',
  repairDone: 'hammer, stallBuild ou plant, conforme o que foi feito',
  shopPlank: 'plank',
  shopOpened: 'steelDoor',
  rentPaid: 'rent',
  requestOffered: 'requestOffer',
  requestAccepted: 'requestAccept',
  requestDone: 'requestDone',
  dogFound: 'dog',
  regionEntered: 'curtainUp',
};
