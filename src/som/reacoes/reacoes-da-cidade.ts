// Os sons dos lotes 9 e 10 que dependem do tipo do que aconteceu: conserto, brinquedo, festa.

import { STALL_BUILD } from '#configuracao/feira/montagem-da-barraca';
import { REPAIR } from '#configuracao/reabertura/consertos';
import { SOUND_LIFE, type SoundName } from '#configuracao/som/sons';
import type { GameEvent } from '#regras/partida/eventos';
import type { AudioEngine } from '#som/motor/motor-de-som';

/** O som de cada brinquedo (ou assento), pelo `id` do evento `toyUsed`. */
const TOY_SOUND: Record<string, SoundName | undefined> = {
  'swing-1': 'swing',
  'swing-plaza': 'swing',
  'seesaw-1': 'seesaw',
  'slide-1': 'slide',
  gazebo: 'gazebo',
  bench: 'stepDeck',
  cafe: 'stepDeck',
};

const REPAIR_SOUND = {
  repair: 'hammer',
  stall: 'stallBuild',
  plant: 'plant',
  toy: 'hammer',
} as const;

export function createLifeReactions(audio: AudioEngine): (event: GameEvent) => void {
  const kidAt = new Map<string, number>();
  const laugh = (id: string): void => {
    const now = performance.now() / 1000;
    if (now - (kidAt.get(id) ?? Number.NEGATIVE_INFINITY) < SOUND_LIFE.kidGapSeconds) return;
    kidAt.set(id, now);
    audio.play('kidLaugh');
  };
  const toyUsed = (id: string): void => {
    const sound = TOY_SOUND[id];
    if (!sound) return;
    audio.play(sound);
    if (sound === 'swing' || sound === 'seesaw' || sound === 'slide') laugh(id);
  };
  const repaired = (event: Extract<GameEvent, { type: 'repairDone' }>): void => {
    audio.play(REPAIR_SOUND[event.kind]);
    // A peça nova assenta no fim da troca: a última batida cai ali.
    if (event.kind === 'repair' || event.kind === 'toy') {
      audio.play('hammer', 1, REPAIR.swapSeconds);
    }
    // Na montagem, as marteladas no ritmo das etapas.
    if (event.kind === 'stall') {
      for (const delay of STALL_BUILD.hammerSeconds) audio.play('hammer', 1, delay);
    }
    // Uma criança aparece no brinquedo recém-erguido: ri uma vez.
    if (event.kind === 'toy') laugh(`built-${event.index}`);
  };
  return (event) => {
    if (event.type === 'repairDone') {
      repaired(event);
    } else if (event.type === 'toyUsed') toyUsed(event.id);
    else if (event.type === 'cityParty' && event.perfect) audio.play('fireworks');
  };
}
