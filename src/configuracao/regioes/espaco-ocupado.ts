// O que ocupa espaço na praça e onde o chão sobe. Medidas tiradas dos modelos (caixa de cada
// um, em metros, no eixo do próprio modelo); o giro e a posição vêm do mapa.
import type { ModelName } from '#configuracao/cena/modelos';

export type Footprint =
  | { kind: 'circle'; radius: number; x: number; z: number }
  | { kind: 'box'; halfX: number; halfZ: number; x: number; z: number };

const circle = (radius: number, x = 0, z = 0): Footprint => ({ kind: 'circle', radius, x, z });
const box = (halfX: number, halfZ: number, x = 0, z = 0): Footprint => ({
  kind: 'box',
  halfX,
  halfZ,
  x,
  z,
});

/** Só os modelos sólidos. Copa de árvore e toldo ficam acima da cabeça e não entram. */
export const FOOTPRINTS: Partial<Record<ModelName, Footprint>> = {
  // O bueiro grande é um domo de 29 cm: alto demais para subir andando.
  drain: circle(2.98),
  // A borda da calçada não é mais parede: sobe-se e desce-se andando ou pulando (tópico 68).
  dumpster: box(1.725, 1.4, 0.075, 0.23),
  shop: box(1.95, 1.325, 0, 0.195),
  shelf: box(1.85, 0.31),
  newsstand: box(1.33, 1.185, 0, 0.335),
  car: box(0.87, 1.84),
  bench: box(0.93, 0.32),
  bicycle: box(0.33, 0.87),
  planter: circle(1.27),
  'planter-square': box(0.71, 0.71),
  'lamp-post': circle(0.25),
  tree: circle(0.35),
  'cafe-table': circle(0.7),
  'bus-stop': box(1.95, 0.75),
  'phone-booth': circle(0.66),
  'recycling-bins': box(1.3, 0.31),
  mailbox: circle(0.28),
  hydrant: circle(0.25),
  'popcorn-cart': box(0.72, 0.635, 0, -0.135),
  'street-sign': circle(0.2),
  // Copa de árvore e palmeira ficam acima da cabeça: só o tronco ocupa chão.
  'tree-large': circle(0.4),
  palm: circle(0.3),
  'flower-bed': box(1.85, 0.5),
  'bike-rack': box(1, 0.15, 0.1, 0),
};

/** Alturas do chão pelo tipo de casa do mapa. A rua é limite, não chão. */
export const GROUND_LEVELS = { plazaMeters: 0, sidewalkMeters: 0.6 } as const;

/** Letras do mapa que são calçada. Todas as outras, menos rua e vazio, são piso baixo. */
export const SIDEWALK_LETTERS = '#T';
/** Letras do mapa que a pessoa não pisa: rua e vazio. */
export const BLOCKED_LETTERS = 'Rr ';

/** A faixa de pedestres é o pedaço da rua que se pisa: por ela se chega à padaria. */
export const CROSSWALK = {
  model: 'road-crosswalk',
  halfWidthMeters: 3.6,
  halfDepthMeters: 4,
  heightMeters: 0.45,
  /** Até onde se vai sem entrar na fachada do outro lado. */
  facadeGapMeters: 0.4,
} as const;

export interface Slope {
  /** Metade da largura, ao longo da linha da grade. */
  halfWidthMeters: number;
  /** Quanto o trecho entra na casa baixa, a partir da linha. */
  depthMeters: number;
}

/** Escada e rampa: o chão desce da calçada até o piso nesta distância. Parede e cano não sobem. */
export const SLOPES: Partial<Record<ModelName, Slope>> = {
  'edge-stairs': { halfWidthMeters: 2, depthMeters: 0.75 },
  'edge-ramp': { halfWidthMeters: 2, depthMeters: 3.2 },
};
