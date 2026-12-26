import {
  readAutoLevel,
  readSettings,
  saveAutoLevel,
  saveSettings,
} from '#aplicacao/partida/armazenamento';
import { sanitizeSettings } from '#aplicacao/partida/opcoes-guardadas';
import { QUALITY, type QualityLevel } from '#configuracao/qualidade/niveis';
import { lowerLevel } from '#desenho/qualidade/escolha-do-nivel';
import { createSlowWatch } from '#desenho/qualidade/nivel-automatico';
import { createNotice } from '#interface/painel/avisos/aviso-de-qualidade';
import type { Platform } from '#plataforma/plataforma';
import { t } from '#textos/textos';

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

/** A cada quadro. Devolve verdadeiro no momento em que o jogo passa a ser considerado pesado. */
export type QualityWatch = (frameSeconds: number, paused: boolean) => boolean;

/**
 * Avisa quando não há placa de vídeo e sugere baixar a qualidade se o jogo ficar pesado: no jogo
 * só uma dica, e o aviso com os botões na próxima pausa. Nunca troca o nível sozinho.
 */
export function startQualityWatch(options: QualityWatchOptions): QualityWatch {
  const { root, level, choice, softwareRenderer } = options;
  if (softwareRenderer) {
    createNotice(root, {
      title: 'notice.noGpu.title',
      text: t('notice.noGpu.text'),
      buttons: [{ label: 'notice.understood' }],
    });
  }
  const lower = lowerLevel(level);
  if (lower === null) return () => false;
  const watch = createSlowWatch({ automatic: choice === 'auto' });
  let pending = false;
  const restart = (): void => {
    lowerAndRestart(options, lower).catch((error: unknown) => console.warn(error));
  };
  const showNotice = (): void => {
    createNotice(root, {
      title: 'notice.slow.title',
      text: t('notice.slow.text'),
      buttons: [{ label: 'notice.lower', run: restart }, { label: 'notice.later' }],
    });
  };
  return (frameSeconds, paused) => {
    if (pending && paused) {
      pending = false;
      showNotice();
    }
    const slow = watch.add(frameSeconds);
    pending ||= slow;
    return slow;
  };
}
