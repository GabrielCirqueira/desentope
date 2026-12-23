import type { QualityLevel } from '../config/quality';
import { t } from '../locales';
import type { Platform } from '../platform/platform';
import { createSlowWatch } from '../render/auto-quality';
import { lowerLevel } from '../render/quality-manager';
import { createQualityNotice } from '../ui/hud/quality-notice';
import { sanitizeSettings } from './settings-store';
import { readSettings, saveSettings } from './storage';

export interface QualityWatchOptions {
  root: HTMLElement;
  platform: Platform;
  level: QualityLevel;
  /** O que está nas opções: "auto" ou um nível. */
  choice: string;
  softwareRenderer: boolean;
}

/** Grava o nível mais baixo nas opções e reinicia: o antialias só muda ao criar o desenho. */
async function lowerAndRestart(platform: Platform, lower: QualityLevel): Promise<void> {
  const current = sanitizeSettings(await readSettings(platform));
  await saveSettings(platform, { ...current, quality: lower });
  window.location.reload();
}

/**
 * Avisa quando não há placa de vídeo e sugere baixar a qualidade se o jogo ficar pesado.
 * Nunca troca o nível sozinho. Devolve o que o ciclo precisa chamar a cada quadro.
 */
export function startQualityWatch(options: QualityWatchOptions): (frameSeconds: number) => void {
  const { root, platform, level, choice, softwareRenderer } = options;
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
          lowerAndRestart(platform, lower).catch((error: unknown) => console.warn(error));
        },
      },
    });
  };
}
