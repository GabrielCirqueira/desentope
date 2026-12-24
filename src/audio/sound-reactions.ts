import { LAYERS } from '../config/layers';
import { getCrackStage, getMaterial } from '../config/materials';
import { AUDIO, type SoundName } from '../config/sounds';
import type { ToolId } from '../config/tools';
import type { GameEvent } from '../sim/events';
import type { AudioEngine } from './audio-engine';

const material = (layerIndex: number) => getMaterial(LAYERS[layerIndex]?.id);

/** Acontecimentos que têm um som só, sempre o mesmo. */
const SIMPLE: Partial<Record<GameEvent['type'], SoundName>> = {
  layerCleared: 'prizeLayer',
  backpackFull: 'backpackFull',
  upgradeBought: 'buy',
  toolChanged: 'prizeTool',
  rareRevealed: 'prizeRare',
  rareCollected: 'coin',
  plugPulled: 'releaseConcrete',
  bigReleased: 'releaseConcrete',
  finaleEnded: 'prizeCount',
};

function playSale(audio: AudioEngine): void {
  for (let i = 0; i < AUDIO.saleDrops; i++) audio.play('drop', 1, i * AUDIO.saleDropGapSeconds);
  audio.play('coin');
}

/** Mão, pá e gancho soam a cada puxada; mangueira e sucção soam enquanto ligadas. */
function playTool(audio: AudioEngine, tool: ToolId): void {
  if (tool === 'hand' || tool === 'shovel' || tool === 'hook') audio.play(tool);
}

/** A peça rachando soa cada vez mais grave. */
function playHit(audio: AudioEngine, layerIndex: number, damage: number): void {
  const resistance = LAYERS[layerIndex]?.resistance ?? 1;
  const stage = getCrackStage(material(layerIndex), damage / resistance);
  const pitch = 1 - stage * AUDIO.crackPitchStep;
  audio.play(material(layerIndex).sound, AUDIO.hitVolume, 0, pitch);
}

export interface Played {
  damage: number;
  tool: ToolId;
}

/** Liga cada evento das regras ao som dele (ver reaction-map). */
export function createSoundReactions(
  audio: AudioEngine,
  getPlayed: () => Played,
): (event: GameEvent) => void {
  let lastRemovalMs = 0;
  return (event) => {
    if (event.type === 'pieceRemoved') {
      lastRemovalMs = performance.now();
      const extra = 1 + (event.count - 1) * AUDIO.volumePerExtraPiece;
      const scale = Math.min(extra, AUDIO.maxVolumeScale);
      audio.play(material(event.layerIndex).sound, scale);
      audio.play(material(event.layerIndex).release, scale);
      playTool(audio, getPlayed().tool);
    }
    const justRemoved = performance.now() - lastRemovalMs < AUDIO.hitMuteSeconds * 1000;
    if (event.type === 'pieceHit' && !justRemoved) {
      playHit(audio, event.layerIndex, getPlayed().damage);
      playTool(audio, getPlayed().tool);
    }
    if (event.type === 'sold') playSale(audio);
    const simple = SIMPLE[event.type];
    if (simple) audio.play(simple);
    const prize = event.type === 'layerCleared' || event.type === 'rareRevealed';
    if (prize) audio.music.duck();
  };
}
