import { LAYERS } from '../config/layers';
import { getCrackStage, getMaterial } from '../config/materials';
import { AUDIO, type SoundName } from '../config/sounds';
import type { GameEvent } from '../sim/events';
import type { AudioEngine } from './audio-engine';

function pullSound(layerIndex: number): SoundName {
  return getMaterial(LAYERS[layerIndex]?.id).sound;
}

function playSale(audio: AudioEngine): void {
  for (let i = 0; i < AUDIO.saleDrops; i++) audio.play('drop', 1, i * AUDIO.saleDropGapSeconds);
  audio.play('coin');
}

/** A peça rachando soa cada vez mais grave. */
function playHit(audio: AudioEngine, layerIndex: number, damage: number): void {
  const layer = LAYERS[layerIndex];
  const stage = getCrackStage(getMaterial(layer?.id), damage / (layer?.resistance ?? 1));
  audio.play(pullSound(layerIndex), AUDIO.hitVolume, 0, 1 - stage * AUDIO.crackPitchStep);
}

/** Liga cada evento das regras ao som dele. */
export function createSoundReactions(
  audio: AudioEngine,
  getDamage: () => number,
): (event: GameEvent) => void {
  let lastRemovalMs = 0;
  return (event) => {
    if (event.type === 'pieceRemoved') {
      lastRemovalMs = performance.now();
      const scale = 1 + (event.count - 1) * AUDIO.volumePerExtraPiece;
      audio.play(pullSound(event.layerIndex), Math.min(scale, AUDIO.maxVolumeScale));
    }
    const justRemoved = performance.now() - lastRemovalMs < AUDIO.hitMuteSeconds * 1000;
    if (event.type === 'pieceHit' && !justRemoved) {
      playHit(audio, event.layerIndex, getDamage());
    }
    if (event.type === 'backpackFull') audio.play('backpackFull');
    if (event.type === 'sold') playSale(audio);
    if (event.type === 'upgradeBought') audio.play('buy');
  };
}
