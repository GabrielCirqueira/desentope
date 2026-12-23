import type { ToolId } from '../config/tools';
import type { UpgradeId } from '../config/upgrades';

export type GameEvent =
  | { type: 'pieceRemoved'; layerIndex: number; count: number }
  | { type: 'pieceHit'; layerIndex: number }
  | { type: 'layerCleared'; layerIndex: number }
  | { type: 'backpackFull' }
  | { type: 'sold'; money: number; pieces: number }
  | { type: 'upgradeBought'; upgrade: UpgradeId; level: number }
  | { type: 'toolChanged'; tool: ToolId };
