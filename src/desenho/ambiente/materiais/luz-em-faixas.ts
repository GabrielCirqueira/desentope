// Trechos do sombreador da luz Cartoon: cor viva, sol em faixas e sombra recortada. Todo material
// lê o mesmo `uCartoon`, e por isso a troca vale na hora.
import { type AjusteDoEstilo, CARTOON } from '#configuracao/ambiente/estilos-de-luz';
import { LUZ_REALISTA } from '#configuracao/ambiente/luz-realista';
import { glsl } from '#desenho/ambiente/materiais/trechos-do-sombreador';

export const UNIFORMES_DO_ESTILO = { uCartoon: { value: 0 } };

export function usarEstiloNasSuperficies(estilo: AjusteDoEstilo): void {
  UNIFORMES_DO_ESTILO.uCartoon.value = estilo.emFaixas;
}

export const FUNCOES_DO_ESTILO = /* glsl */ `
uniform float uCartoon;
float bands(float light) {
  float edge = max(fwidth(light), .012);
  return ${CARTOON.faixas
    .map(
      ({ comeco, luz }) =>
        `${glsl(luz)} * smoothstep(${glsl(comeco)} - edge, ${glsl(comeco)} + edge, light)`,
    )
    .join(' + ')};
}`;

/** O que está na mão fica com a cor da paleta. A de gari é desenhada em volta da câmera, abaixo do chão. */
export const VIVACIDADE = /* glsl */ `
#ifdef HELD
bool held = true;
#else
bool held = vW.y < -.05;
#endif
#ifdef USE_COLOR_ALPHA
float vivid = held ? 1. : ${glsl(LUZ_REALISTA.vivacidade)};
#else
float vivid = 1.;
#endif
// A lama fica com a cor dela, a mesma do manto.
vivid = mix(vivid, 1., mudQ);
if (!held) vivid *= mix(1., ${glsl(LUZ_REALISTA.vivacidadeDaFachada)}, vFacade);
color = max(vec3(0.), mix(vec3(dot(color, vec3(.2126, .7152, .0722))), color, mix(vivid, ${glsl(CARTOON.vivacidade)}, uCartoon * (1. - mudQ))));`;

/** Quanto o sol pega de frente. Fora de qualquer `if`: a borda da faixa compara pixels vizinhos. */
export const DE_FRENTE = /* glsl */ `
float facing = dot(normal, directionalLights[0].direction);
float lit = mix(facing, bands(facing), uCartoon);`;

export const SOMBRA_RECORTADA = 'shade = mix(shade, smoothstep(.4, .6, shade), uCartoon);';

export const BRILHO_DO_CARTOON = `shine *= mix(1., ${glsl(CARTOON.brilho)}, uCartoon);`;
