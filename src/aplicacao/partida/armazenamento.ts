import { ACHIEVEMENTS_KEY } from '#aplicacao/partida/conquistas';
import { UPGRADE_IDS, UPGRADES } from '#configuracao/comercio/melhorias';
import { AREAS } from '#configuracao/lixo/areas-da-praca';
import { LAYERS } from '#configuracao/lixo/resistencia';
import { ACTIVITY_IDS } from '#configuracao/lixo/tipos-de-alvo';
import { SAVE } from '#configuracao/partida/salvamento';
import { QUALITY, QUALITY_LEVELS, type QualityLevel } from '#configuracao/qualidade/niveis';
import { RARES } from '#configuracao/raros/raros';
import { REGION_IDS } from '#configuracao/regioes/regioes';
import {
  parseAchievements,
  parseBestSeconds,
  type SaveLimits,
} from '#plataforma/partida-salva/conferir';
import { type LoadedSave, loadGame } from '#plataforma/partida-salva/guardar-e-abrir';
import { type Platform, readSafely, writeSafely } from '#plataforma/plataforma';
import { createTargets } from '#regras/lixo/alvos/alvos';
import { regionData } from '#regras/regioes/dados-da-regiao';

const SETTINGS_KEY = 'settings';
const AUTO_QUALITY_KEY = 'quality.auto';
// O melhor tempo antigo era de outro jogo: a chave nova o deixa para trás.
const BEST_KEY = 'best.v5';

export const LIMITS: SaveLimits = {
  rareIds: RARES.map((rare) => rare.id),
  targetPieces: createTargets(regionData('plaza')).map((target) => target.piecesLeft),
  maxLevels: Object.fromEntries(UPGRADE_IDS.map((id) => [id, UPGRADES[id].maxLevel])),
  backpackLayers: LAYERS.length,
  areaCount: AREAS.length,
  activityIds: ACTIVITY_IDS,
  mapVersion: SAVE.mapVersion,
  regionIds: REGION_IDS,
};

export interface Stored {
  save: LoadedSave;
  /** Ainda sem validar: quem valida é o guardador de opções. */
  settings: unknown;
  bestSeconds: number | null;
  achievements: string[];
}

/** Só as opções, ainda sem validar: o desenho precisa delas antes de a partida carregar. */
export async function readSettings(platform: Platform): Promise<unknown> {
  const text = await readSafely(platform, SETTINGS_KEY);
  try {
    return text === null ? null : JSON.parse(text);
  } catch (error) {
    console.warn('Opções ilegíveis, voltando ao padrão', error);
    return null;
  }
}

export function writeBest(platform: Platform, seconds: number): void {
  writeSafely(platform, BEST_KEY, String(seconds)).catch((error: unknown) => console.warn(error));
}

/** Espera terminar de gravar: usado antes de reiniciar o jogo. */
export function saveSettings(platform: Platform, settings: object): Promise<void> {
  return writeSafely(platform, SETTINGS_KEY, JSON.stringify(settings));
}

/** As opções ficam separadas da partida. */
export function writeSettings(platform: Platform, settings: object): void {
  saveSettings(platform, settings).catch((error: unknown) => console.warn(error));
}

export async function readStored(platform: Platform): Promise<Stored> {
  try {
    const save = await loadGame(platform, LIMITS);
    const bestSeconds = parseBestSeconds(await readSafely(platform, BEST_KEY));
    const achievements = parseAchievements(await readSafely(platform, ACHIEVEMENTS_KEY));
    return { save, settings: await readSettings(platform), bestSeconds, achievements };
  } catch (error) {
    // Navegador sem armazenamento: joga sem salvar, mas avisa no console.
    console.warn(error);
    return { save: { status: 'empty' }, settings: null, bestSeconds: null, achievements: [] };
  }
}

export interface AutoLevel {
  level: QualityLevel;
  gpuName: string | null;
  rule: number;
}

/** O nível que o jogo escolheu sozinho (nunca o da pessoa), com a placa e a versão da regra. */
export async function readAutoLevel(platform: Platform): Promise<AutoLevel | null> {
  const text = await readSafely(platform, AUTO_QUALITY_KEY);
  if (text === null) return null;
  try {
    const raw: unknown = JSON.parse(text);
    if (typeof raw !== 'object' || raw === null) return null;
    const { level, gpuName, rule } = raw as Record<string, unknown>;
    const known = QUALITY_LEVELS.find((item) => item === level);
    if (!known || typeof rule !== 'number') return null;
    return { level: known, gpuName: typeof gpuName === 'string' ? gpuName : null, rule };
  } catch (error) {
    console.warn('Nível automático ilegível, medindo de novo', error);
    return null;
  }
}

export async function saveAutoLevel(
  platform: Platform,
  value: { level: QualityLevel; gpuName: string | null },
): Promise<void> {
  const data: AutoLevel = { ...value, rule: QUALITY.autoRuleVersion };
  await writeSafely(platform, AUTO_QUALITY_KEY, JSON.stringify(data));
}
