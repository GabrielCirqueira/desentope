import type { WebGLRenderer } from 'three';
import { QUALITY, type QualityPreset } from '#configuracao/qualidade/niveis';
import { fitRenderer } from '#desenho/cena/desenhista';

/** Decide a escala da resolução pelos tempos de quadro. */
export function createScaleController(minScale: number, maxScale: number) {
  const { adaptive } = QUALITY;
  let scale = maxScale;
  let elapsed = 0;
  let frames = 0;
  let fastWindows = 0;
  let needed: number = adaptive.fastWindowsToRaise;
  let justRaised = false;

  const lower = () => {
    // Subiu e engasgou: espera o dobro antes de tentar de novo, para não ficar indo e voltando.
    if (justRaised) needed *= 2;
    scale = Math.max(minScale, scale * adaptive.stepDown);
  };

  const judge = (average: number): void => {
    const slow = average > adaptive.slowFrameSeconds;
    fastWindows = average < adaptive.fastFrameSeconds ? fastWindows + 1 : 0;
    if (slow) lower();
    justRaised = false;
    if (slow || fastWindows < needed || scale === maxScale) return;
    scale = Math.min(maxScale, scale * adaptive.stepUp);
    fastWindows = 0;
    justRaised = true;
  };

  return {
    /** Devolve a nova escala quando ela muda, ou null. */
    add(frameSeconds: number): number | null {
      if (frameSeconds <= 0 || frameSeconds > adaptive.ignoreFrameSeconds) return null;
      elapsed += frameSeconds;
      frames += 1;
      if (elapsed < adaptive.windowSeconds) return null;
      const before = scale;
      judge(elapsed / frames);
      elapsed = 0;
      frames = 0;
      return scale === before ? null : scale;
    },
    current: () => scale,
  };
}

export function createAdaptiveResolution(
  renderer: WebGLRenderer,
  parent: HTMLElement,
  preset: QualityPreset,
) {
  const controller = createScaleController(preset.minScale, preset.maxScale);
  const apply = () => fitRenderer(renderer, parent, preset, controller.current());
  // Registrado depois do da cena: ao redimensionar, a redução continua valendo.
  new ResizeObserver(apply).observe(parent);
  return {
    add(frameSeconds: number): void {
      if (controller.add(frameSeconds) !== null) apply();
    },
  };
}
