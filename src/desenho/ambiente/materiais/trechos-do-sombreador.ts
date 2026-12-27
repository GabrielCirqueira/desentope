// Trechos do sombreador: chão, janela, parede, folhas e lodo.

import { Color } from 'three';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';
import { MOLHADO, SUBIDA_DA_GRAMA } from '#configuracao/lixo/sensacao-da-puxada';
import { LAMA } from '#configuracao/lodo/aparencia-da-lama';

// O desenho leve: o que dá para calcular por vértice fica no vértice, e o pixel só junta a sombra
// do sol, a cor e o detalhe (art/prototipos/leve/src/fast.js).

/** Números da paleta que o detalhe usa (art/geradores/comum/palette.json). */
export const TIPO = {
  ultimoChao: 5,
  primeiraPedra: 55,
  ultimaPedra: 56,
  janela: 53,
  primeiraFolhagem: 27,
  ultimaFolhagem: 30,
  primeiraParede: 78,
  ultimaParede: 80,
} as const;

export const glsl = (valor: number): string =>
  Number.isInteger(valor) ? valor.toFixed(1) : `${valor}`;

export const S = OLHAR.superficie;

const entre = (primeiro: number, ultimo: number): string =>
  `(vKind > ${glsl(primeiro - 0.5)} && vKind < ${glsl(ultimo + 0.5)})`;

/** Uma cor de config escrita no shader, já no espaço de cor em que ele calcula. */
export const vetorDe = (hex: number): string => {
  const { r, g, b } = new Color(hex);
  return `vec3(${glsl(r)}, ${glsl(g)}, ${glsl(b)})`;
};

export const TIPO_DA_FOLHAGEM = entre(TIPO.primeiraFolhagem, TIPO.ultimaFolhagem);

export const TIPO_DA_PAREDE = entre(TIPO.primeiraParede, TIPO.ultimaParede);

export const CHAO = /* glsl */ `
if ((vKind < ${glsl(TIPO.ultimoChao + 0.5)} || ${entre(TIPO.primeiraPedra, TIPO.ultimaPedra)}) && n.y > .7) {
  vec4 plate = texture2D(uDetail, vW.xz * .25);
  float big = texture2D(uDetail, vW.xz * .043).g;
  // O asfalto é o chão escuro e azulado. Manchado, ele se confunde com lama: fica num cinza só.
  float claro = max(vColor0.r, max(vColor0.g, vColor0.b));
  float asfalto = (1. - smoothstep(.2, .26, claro)) * step(vColor0.r, vColor0.b);
  color *= mix(mix(plate.r * 1.25, 1., ultra) * (.72 + .56 * big), 1., asfalto);
  if (vW.y < ${glsl(S.chaoMaximoEmMetros)}) ambient *= texture2D(uFloor, (vW.xz - uFloorArea.xy) / uFloorArea.z).r;
}`;

export const JANELA = /* glsl */ `
if (vKind > ${glsl(TIPO.janela - 0.5)} && vKind < ${glsl(TIPO.janela + 0.5)}) {
  float r = h21(floor(wall * vec2(1., .75)) + floor(vW.xz * .05));
  color = mix(vec3(.05, .09, .13), vec3(.16, .26, .33), r);
  if (r > .8) color = vec3(.62, .56, .46) * (.8 + .2 * step(.5, fract(wall.x * 7.)));
  if (r < .125) glow += vec3(1., .72, .36) * .55;
}`;

export const PAREDE_E_FOLHAS = /* glsl */ `
if (${entre(TIPO.primeiraParede, TIPO.ultimaParede)}) {
  color *= .74 + .52 * texture2D(uDetail, wall * .09).g;
  color *= 1. - .14 * smoothstep(.5, .75, texture2D(uDetail, vec2(wall.x * .18, wall.y * .012)).g) * smoothstep(3., 9., vW.y);
  color *= 1. + (h21(floor(vW.xz / 12. + .5) + 3.) - .5) * .14;
}
if (${TIPO_DA_FOLHAGEM}) {
  // Copa de área ainda suja fica seca; a área pronta devolve o verde.
  if (vW.y > 1.2) {
    float alive = 0.;
    float nearest = 1e9;
    for (int i = 0; i < 8; i++) {
      float d = distance(vW.xz, AREA_AT[i]);
      if (d < nearest) { nearest = d; alive = uAlive[i]; }
    }
    float grey = dot(color, vec3(.3, .6, .1));
    color = mix(grey * vec3(1.35, 1., .55), color, alive);
  }
  float t = pow(max(dot(normalize(vW - cameraPosition), uSun), 0.), 3.);
  color *= .85 + .3 * texture2D(uDetail, vW.xz * .18 + vW.y * .12).g;
  glow += color * (t * .7 + .06);
}`;

/** Tudo até 2 m de altura lê o lodo pela posição no chão; o que é lixo (instanciado), não. */
export const COBERTURA_DO_LODO = `
bool up = n.y > .7;
float streak = .5;
if (!up) {
  streak = texture2D(uDetail, wall * vec2(.11, .02)).g;
  if (${entre(TIPO.primeiraParede, TIPO.ultimaParede)}) {
    float grime = uGrime * clamp(streak * 1.6 - .05, 0., 1.) * .8;
    color = mix(color, dot(color, vec3(.3, .6, .1)) * vec3(.52, .43, .3), grime);
    ambient *= 1. - .2 * uGrime;
  }
}
// Recém-limpo: mais escuro e com brilho de água, até secar. A grama ainda levanta depois.
if (up && vW.y > -.05 && vW.y < .6) {
  float age = wetAt(vW.xz);
  // A grama é o que é bem mais verde que o resto.
  if (age > .01 && uGrass > .5 && vColor0.g > vColor0.r * 1.15 && vColor0.g > vColor0.b * 1.15) {
    float wave = sin((uTime * ${glsl(SUBIDA_DA_GRAMA.gingadoEmHertz)} + (vW.x + vW.z) * ${glsl(SUBIDA_DA_GRAMA.ondasPorMetro)}) * 6.2832);
    color = mix(color, GRASS_YELLOW, age) * (1. + wave * ${glsl(SUBIDA_DA_GRAMA.parteDoGingado)} * age);
  }
  float fresh = max(0., (age - ${glsl(1 - MOLHADO.brilhoEmSegundos / MOLHADO.secoEmSegundos)}) / ${glsl(MOLHADO.brilhoEmSegundos / MOLHADO.secoEmSegundos)});
  if (fresh > .01) {
    vec3 eye = normalize(cameraPosition - vW);
    float glint = pow(max(dot(reflect(-eye, n), uSun), 0.), 20.);
    color *= 1. - .42 * smoothstep(0., .8, fresh);
    // No Leve o molhado é só o chão mais escuro.
    #ifdef COM_DETALHE
    glow += vec3(.5, .63, .78) * fresh * (.015 + .16 * pow(1. - abs(eye.y), 3.) + .7 * glint);
    #endif
  }
}
// Abaixo do chão só está a ferramenta na mão, desenhada em volta da câmera.
if (vW.y > -.05 && vW.y < 2.6) {
  if (up && vW.y < 1.3) {
    // O piso continua a mesma lama do manto, sem altura; perto dela, a beirada faz sombra.
    vec4 m = lamaEm(vW.xz);
    mudQ = smoothstep(.3, .55, m.r) * (1. - smoothstep(.84, .97, m.a));
    // Lama rala (a da mangueira) vira riscos finos no sentido da passada, nunca um véu.
    if (m.r > .03 && m.r < .55 && m.a < .84) {
      float turn = m.b * PI;
      vec2 along = vec2(cos(turn), sin(turn));
      float line = texture2D(uDetail, vec2(dot(vW.xz, along) * .35, dot(vW.xz, vec2(-along.y, along.x)) * 3.1)).g;
      mudQ = max(mudQ, smoothstep(.62, .7, line + m.r * .45));
    }
    float casts = cobreDaLama(lamaEm(vW.xz + uSun.xz * ${glsl(LAMA.alcanceDaSombraEmMetros)}).r) * (1. - mudQ);
    color *= 1. - ${glsl(LAMA.sombraDaBeirada)} * casts;
    // Em cima de coisas que não são chão a lama cobre menos na feira, e sem os restos de fruta.
    bool piso = vKind < ${glsl(TIPO.ultimoChao + 0.5)} || ${entre(TIPO.primeiraPedra, TIPO.ultimaPedra)};
    if (!piso) mudQ = min(mudQ, uCapaMaxima);
    if (mudQ > 0.) {
      vec4 b = assadaEm(vW.xz);
      mudTone = tomDaLama(b.a, uCartoon);
      vec3 lama = corDaLama(mudTone);
      if (piso) lama = comRestos(lama, vW.xz);
      ambient *= mix(1., luzDaSombra(uCartoon), mudQ);
      color = mix(color, lama * mix(.45, 1., smoothstep(.4, .9, m.r)), mudQ);
      #ifdef USE_COLOR_ALPHA
      n = normalize(mix(n, vec3(-b.g, .5, -b.b), mudQ));
      normal = normalize((viewMatrix * vec4(n, 0.)).xyz);
      #endif
    }
  } else {
    float height = 1. - smoothstep(.85, 2.3, vW.y + (streak - .5) * 1.7);
    if (height > 0.) {
      float q = sludgeAt(vW.xz + n.xz * .25) * height * .94;
      color = mix(color, sludgeColor(), q);
      ambient *= 1. - .12 * q;
    }
  }
}`;
