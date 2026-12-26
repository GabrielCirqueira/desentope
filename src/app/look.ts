import type { Settings } from '#configuracao/partida/opcoes';
import type { InputState } from '../input/input-state';

/** Sensibilidade e eixo invertido valem sobre o movimento do mouse. 5 é o normal. */
export function applyLookSettings(input: InputState, settings: Readonly<Settings>): void {
  const scale = settings.sensitivity / 5;
  input.look.x *= scale;
  input.look.y *= settings.invertY ? -scale : scale;
  input.run = input.run !== settings.alwaysRun;
}
