// O redemoinho da água no final do bueiro.
import { DESENHO_DO_FINAL, FINAL } from '#configuracao/final/cena-final';
import type { Final } from '#regras/final/final';

const { raioEmMetros, profundidadeEmMetros, esmaecimentoEmSegundos } = DESENHO_DO_FINAL.redemoinho;
const centro = `vec2(${DESENHO_DO_FINAL.center.x.toFixed(1)}, ${DESENHO_DO_FINAL.center.z.toFixed(1)})`;

// Pedaços do material da água: o redemoinho é uma deformação e um desenho em espiral.
export const VERTICE_DO_REDEMOINHO = /* glsl */ `
uniform float uSwirl;
float whirlDip(vec2 world) {
  vec2 p = world - ${centro};
  float near = max(0.0, 1.0 - length(p) / ${raioEmMetros.toFixed(1)});
  return uSwirl * ${profundidadeEmMetros.toFixed(2)} * near * near;
}`;

export const FRAGMENTO_DO_REDEMOINHO = /* glsl */ `
uniform float uSwirl;
float whirlStripes(vec2 world, float time) {
  vec2 p = world - ${centro};
  float d = length(p);
  float near = max(0.0, 1.0 - d / ${raioEmMetros.toFixed(1)});
  float arm = sin(atan(p.y, p.x) * 3.0 + d * 2.4 - time * 7.0);
  return uSwirl * near * smoothstep(0.3, 1.0, arm) * 0.35;
}`;

/** Força do redemoinho, de 0 a 1: começa e termina aos poucos. */
export function pegarRedemoinho({ etapa, segundos }: Final): number {
  if (etapa !== 'draining') return 0;
  const borda = Math.min(segundos, FINAL.raloEmSegundos - segundos) / esmaecimentoEmSegundos;
  return Math.max(0, Math.min(1, borda));
}
