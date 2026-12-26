import { QUALITY } from '#configuracao/qualidade/niveis';

export interface SlowWatchOptions {
  /** No modo automático a primeira medida é curta; depois vale a lenta e longa. */
  automatic: boolean;
}

/**
 * Vigia os tempos de quadro e diz uma vez só quando o jogo está pesado demais.
 * Só sugere: quem decide é a pessoa.
 */
export function createSlowWatch({ automatic }: SlowWatchOptions) {
  const { suggest } = QUALITY;
  let warmup = suggest.warmupSeconds;
  let elapsed = 0;
  let frames = 0;
  let slowSeconds = 0;
  let firstSampleDone = !automatic;
  let said = false;

  const judgeWindow = (windowSeconds: number): boolean => {
    const fps = frames / elapsed;
    const slow = fps < suggest.slowAverageFps;
    elapsed = 0;
    frames = 0;
    slowSeconds = slow ? slowSeconds + windowSeconds : 0;
    return slow;
  };

  return {
    /** Devolve true no momento em que vale sugerir baixar a qualidade. */
    add(frameSeconds: number): boolean {
      // Pausa e quadro de duração zero não contam; pausa longa também não.
      if (said || frameSeconds <= 0 || frameSeconds > QUALITY.adaptive.ignoreFrameSeconds) {
        return false;
      }
      if (warmup > 0) {
        warmup -= frameSeconds;
        return false;
      }
      elapsed += frameSeconds;
      frames += 1;
      if (!firstSampleDone) {
        if (elapsed < suggest.firstSampleSeconds) return false;
        firstSampleDone = true;
        said = judgeWindow(suggest.firstSampleSeconds);
        return said;
      }
      if (elapsed < 1) return false;
      judgeWindow(1);
      said = slowSeconds >= suggest.slowSeconds;
      return said;
    },
  };
}
