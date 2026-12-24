import { LAYERS } from '../config/layers';
import { getCrackStage, getMaterial } from '../config/materials';
import { AUDIO, type SoundName } from '../config/sounds';
import type { TargetKind } from '../config/targets';
import type { ToolId } from '../config/tools';
import type { GameEvent } from '../sim/events';
import type { AudioEngine } from './audio-engine';

/** O evento de tirar a peça vem logo depois do de catar, no mesmo passo. */
const PICK_SKIP_MS = 20;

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
  /** O tipo do alvo e, no objeto grande, em que terço de ceder está (0 a 2). */
  describe(target: number): { kind: TargetKind; stage: number } | null;
}

const BIG_STAGES: readonly SoundName[] = ['big1', 'big2', 'big3'];

/** Catar vários de uma vez: no máximo 3 sons, cada um mais agudo que o anterior. */
function playPicks(audio: AudioEngine, count: number): void {
  const sounds = Math.min(count, AUDIO.maxPickSounds);
  for (let i = 0; i < sounds; i++) {
    audio.play('pick', 1, i * AUDIO.pickGapSeconds, 1 + i * AUDIO.pickPitchStep);
  }
}

/** Os sons de cada atividade da praça. Devolve verdadeiro se catou um solto neste evento. */
function reactToActivity(audio: AudioEngine, played: Played, event: GameEvent): boolean {
  if (event.type === 'bigReleased') audio.play('truck', 1, AUDIO.truckDelaySeconds);
  if (event.type === 'pieceTaken' && played.describe(event.target)?.kind === 'loose') {
    playPicks(audio, event.count);
    return true;
  }
  const info = 'target' in event ? played.describe(event.target) : null;
  if (event.type === 'targetHit' && info?.kind === 'big')
    audio.play(BIG_STAGES[info.stage] ?? 'big1');
  if (event.type === 'targetCleared' && info?.kind === 'drain') audio.play('drainOpen');
  if (event.type === 'pileFell') audio.play('truck', event.collapsed ? 0.8 : 0.4);
  return false;
}

/** Liga cada evento das regras ao som dele (ver reaction-map). */
export function createSoundReactions(
  audio: AudioEngine,
  getPlayed: () => Played,
): (event: GameEvent) => void {
  let lastRemovalMs = 0;
  let lastPickMs = Number.NEGATIVE_INFINITY;
  return (event) => {
    if (reactToActivity(audio, getPlayed(), event)) lastPickMs = performance.now();
    // Um solto catado já tem o som dele: o do material não soa por cima.
    const picked = performance.now() - lastPickMs < PICK_SKIP_MS;
    if (event.type === 'pieceRemoved' && !picked) {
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
