import { LAYERS, type LayerId } from '../config/layers';
import { AUDIO, PULL_SOUND_BY_LAYER, type SoundName } from '../config/sounds';
import type { GameEvent } from '../sim/events';
import type { AudioEngine } from './audio-engine';

function pullSound(layerIndex: number): SoundName {
  return PULL_SOUND_BY_LAYER[LAYERS[layerIndex]?.id as LayerId] ?? 'pullLeaves';
}

function playSale(audio: AudioEngine): void {
  for (let i = 0; i < AUDIO.saleDrops; i++) audio.play('drop', 1, i * AUDIO.saleDropGapSeconds);
  audio.play('coin');
}

/** Liga cada evento das regras ao som dele. */
export function createSoundReactions(audio: AudioEngine): (event: GameEvent) => void {
  let lastRemovalMs = 0;
  return (event) => {
    if (event.type === 'pieceRemoved') {
      lastRemovalMs = performance.now();
      const scale = 1 + (event.count - 1) * AUDIO.volumePerExtraPiece;
      audio.play(pullSound(event.layerIndex), Math.min(scale, AUDIO.maxVolumeScale));
    }
    const justRemoved = performance.now() - lastRemovalMs < AUDIO.hitMuteSeconds * 1000;
    if (event.type === 'pieceHit' && !justRemoved) {
      audio.play(pullSound(event.layerIndex), AUDIO.hitVolume);
    }
    if (event.type === 'backpackFull') audio.play('backpackFull');
    if (event.type === 'sold') playSale(audio);
    if (event.type === 'upgradeBought') audio.play('buy');
  };
}
