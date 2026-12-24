import { QUALITY, type QualityLevel } from '../config/quality';
import { t } from '../locales';
import type { Platform } from '../platform/platform';
import { createSlowWatch } from '../render/auto-quality';
import { lowerLevel } from '../render/quality-manager';
import { createQualityNotice } from '../ui/hud/quality-notice';
import { sanitizeSettings } from './settings-store';
import { readAutoLevel, readSettings, saveAutoLevel, saveSettings } from './storage';

export interface QualityWatchOptions {
  root: HTMLElement;
  platform: Platform;
  level: QualityLevel;
  /** O que está nas opções: "auto" ou um nível. */
  choice: string;
  softwareRenderer: boolean;
  gpuName: string | null;
}

/** Grava o nível mais baixo nas opções e reinicia: o antialias só muda ao criar o desenho. */
async function lowerAndRestart(options: QualityWatchOptions, lower: QualityLevel): Promise<void> {
  const { platform, choice, gpuName } = options;
  if (choice === 'auto') {
    // Escolha do jogo: vale só para esta placa e esta versão da regra.
    await saveAutoLevel(platform, { level: lower, gpuName });
  } else {
    const current = sanitizeSettings(await readSettings(platform));
    await saveSettings(platform, { ...current, quality: lower });
  }
  window.location.reload();
}

/** O nível do modo automático: o que o jogo guardou para esta placa, ou o da regra. */
export async function pickAutoLevel(
  platform: Platform,
  gpuName: string | null,
  fallback: QualityLevel,
): Promise<QualityLevel> {
  const stored = await readAutoLevel(platform);
  const valid = stored && stored.gpuName === gpuName && stored.rule === QUALITY.autoRuleVersion;
  return valid ? stored.level : fallback;
}

/**
 * Avisa quando não há placa de vídeo e sugere baixar a qualidade se o jogo ficar pesado.
 * Nunca troca o nível sozinho. Devolve o que o ciclo precisa chamar a cada quadro.
 */
export function startQualityWatch(options: QualityWatchOptions): (frameSeconds: number) => void {
  const { root, level, choice, softwareRenderer } = options;
  const closeLabel = t('quality.close');
  if (softwareRenderer) createQualityNotice(root, { message: t('quality.noGpu'), closeLabel });
  const lower = lowerLevel(level);
  if (lower === null) return () => undefined;
  const watch = createSlowWatch({ automatic: choice === 'auto' });
  return (frameSeconds) => {
    if (!watch.add(frameSeconds)) return;
    createQualityNotice(root, {
      message: t('quality.slow'),
      closeLabel: t('quality.dismiss'),
      action: {
        label: t('quality.lower'),
        run: () => {
          lowerAndRestart(options, lower).catch((error: unknown) => console.warn(error));
        },
      },
    });
  };
}
