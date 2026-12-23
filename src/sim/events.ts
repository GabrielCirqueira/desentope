export type GameEvent =
  | { type: 'pieceRemoved'; layerIndex: number; count: number }
  | { type: 'pieceHit'; layerIndex: number }
  | { type: 'layerCleared'; layerIndex: number }
  | { type: 'backpackFull' };
