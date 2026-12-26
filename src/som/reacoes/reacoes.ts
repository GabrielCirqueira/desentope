import type { ModelName } from '#configuracao/cena/modelos';
import type { ToolId } from '#configuracao/ferramentas/comum/ferramentas';
import { SALE_VIEW } from '#configuracao/jogador/pontos-de-uso';
import { getCrackStage, getMaterial } from '#configuracao/lixo/materiais';
import { LAYERS } from '#configuracao/lixo/resistencia';
import type { TargetKind } from '#configuracao/lixo/tipos-de-alvo';
import { AUDIO, type SoundName } from '#configuracao/som/sons';
import type { GameEvent } from '#regras/partida/eventos';
import type { AudioEngine } from '#som/motor/motor-de-som';
import { createLifeReactions } from '#som/reacoes/reacoes-da-cidade';

/** O evento de tirar a peça vem logo depois do de catar, no mesmo passo. */
const PICK_SKIP_MS = 20;

const material = (layerIndex: number) => getMaterial(LAYERS[layerIndex]?.id);

/** Acontecimentos que têm um som só, sempre o mesmo. */
const SIMPLE: Partial<Record<GameEvent['type'], SoundName>> = {
  layerCleared: 'areaClean',
  backpackFull: 'backpackFull',
  upgradeBought: 'buy',
  sold: 'sell',
  toolChanged: 'prizeTool',
  toolBought: 'buy',
  wrongTool: 'backpackFull',
  targetLocked: 'backpackFull',
  rareRevealed: 'prizeRare',
  rareCollected: 'coin',
  plugPulled: 'bigRelease',
  finaleEnded: 'prizeCount',
  cityCleaned: 'cityClean',
  bigBonus: 'coinsBounce',
  plantStrike: 'spade',
  tomatoPicked: 'coin',
  plantWatered: 'water',
  stallRent: 'rent',
  regionCleaned: 'regionClean',
  shopStrain: 'pry',
  shopPlank: 'plank',
  shopOpened: 'steelDoor',
  regionOpened: 'steelDoor',
  rentPaid: 'rent',
  requestOffered: 'requestOffer',
  requestAccepted: 'requestAccept',
  requestDone: 'requestDone',
  dogFound: 'dog',
  dogBarked: 'dog',
  regionEnter: 'curtainDown',
  regionEntered: 'curtainUp',
};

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

/** A peça cai na mochila de lona (ou é engolida pela sucção), baixinho, logo depois. */
function playIntoBackpack(audio: AudioEngine, tool: ToolId, toBackpack: boolean): void {
  if (toBackpack) audio.play(tool === 'suction' ? 'suctionIn' : 'backpackIn', 1, 0.12);
}

export interface Played {
  damage: number;
  tool: ToolId;
  describe(target: number): { kind: TargetKind; model: ModelName | null } | null;
}

/** Catar vários de uma vez: no máximo 3 sons, cada um mais agudo que o anterior. */
function playPicks(audio: AudioEngine, count: number): void {
  const sounds = Math.min(count, AUDIO.maxPickSounds);
  for (let i = 0; i < sounds; i++) {
    audio.play('pick', 1, i * AUDIO.pickGapSeconds, 1 + i * AUDIO.pickPitchStep);
  }
}

/** O golpe do machado e da marreta, e a rachadura que corre. */
function reactToBlow(audio: AudioEngine, event: GameEvent): void {
  if (event.type === 'crackRan') audio.play('bigRelease');
  if (event.type !== 'swingStruck') return;
  if (event.tool === 'axe') audio.play('pullWood');
  else audio.play('pullConcrete', 1, 0, AUDIO.sledgePitch);
}

/** O gancho que sai e prende, e as folhas que o rastelo entrega. */
function reactToGesture(audio: AudioEngine, event: GameEvent): void {
  if (event.type === 'hookThrown')
    audio.play('hook', AUDIO.hookThrowVolume, 0, AUDIO.hookThrowPitch);
  if (event.type === 'hookStuck') audio.play('hook');
  if (event.type === 'pileWashed') audio.play('cleanStep');
  reactToBlow(audio, event);
  if (event.type === 'shovelThrown') {
    audio.play('shovel');
    if (event.quality === 'good') audio.play('cleanStep');
  }
  if (event.type === 'rakeReleased') {
    audio.play('pullLeaves');
    if (event.stored > 0) audio.play('backpackIn', 1, AUDIO.rakeLandSeconds);
    if (event.money > 0) audio.play('coin', 1, AUDIO.rakeLandSeconds);
  }
}

/** A venda: uma moeda por queda, cada vez mais aguda, e a tampa no fim. */
function createSaleSound(audio: AudioEngine): (event: GameEvent) => void {
  let lastMs = 0;
  return (event) => {
    if (event.type === 'sold') audio.play('truck', AUDIO.lidVolume, SALE_VIEW.lid.fallSeconds);
    if (event.type !== 'saleLanded') return;
    const now = performance.now();
    if (now - lastMs < AUDIO.saleGapSeconds * 1000) return;
    lastMs = now;
    audio.play('coin', AUDIO.saleVolume, 0, 1 + event.share * AUDIO.salePitchRise);
  };
}

/** O piano desafina a cada tranco; o fliperama apita ao sair. */
function reactToBig(audio: AudioEngine, played: Played, event: GameEvent): void {
  if (event.type !== 'bigReleased' && event.type !== 'targetHit') return;
  const model = played.describe(event.target)?.model;
  if (model === 'piano') audio.play('piano');
  if (event.type !== 'bigReleased') return;
  if (model === 'arcade') audio.play('arcade');
  if (model === 'kiddie-pool') audio.play('poolDeflate');
}

/** Os sons de cada atividade da praça. Devolve verdadeiro se catou um solto neste evento. */
function reactToActivity(audio: AudioEngine, played: Played, event: GameEvent): boolean {
  if (event.type === 'bigReleased') {
    audio.play('bigRelease');
    audio.play('truck', 1, AUDIO.truckDelaySeconds);
  }
  reactToGesture(audio, event);
  reactToBig(audio, played, event);
  if (event.type === 'combo')
    audio.play('pick', 1, 0, AUDIO.comboPitchBase * AUDIO.comboPitchStep ** event.step);
  if (event.type === 'pieceTaken' && played.describe(event.target)?.kind === 'loose') {
    playPicks(audio, event.count);
    audio.play('backpackIn', 1, 0.15);
    return true;
  }
  const info = 'target' in event ? played.describe(event.target) : null;
  if (event.type === 'targetCleared' && info?.kind === 'drain') {
    audio.play('drainOpen');
    audio.play('drainWhirl', 1, AUDIO.drainWhirlDelaySeconds);
  }
  if (event.type === 'pileFell') audio.play('bigRelease', event.collapsed ? 1 : 0.5);
  return false;
}

/** Liga cada evento das regras ao som dele (ver reaction-map). */
export function createSoundReactions(
  audio: AudioEngine,
  getPlayed: () => Played,
): (event: GameEvent) => void {
  const life = createLifeReactions(audio);
  const sale = createSaleSound(audio);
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
      playTool(audio, getPlayed().tool);
      playIntoBackpack(audio, getPlayed().tool, event.toBackpack !== false);
    }
    const justRemoved = performance.now() - lastRemovalMs < AUDIO.hitMuteSeconds * 1000;
    if (event.type === 'pieceHit' && !justRemoved) {
      playHit(audio, event.layerIndex, getPlayed().damage);
      playTool(audio, getPlayed().tool);
    }
    life(event);
    sale(event);
    const simple = SIMPLE[event.type];
    if (simple) audio.play(simple);
  };
}
