// O que ocupa espaço na praça e onde o chão sobe. Medidas tiradas dos modelos (caixa de cada
// um, em metros, no eixo do próprio modelo); o giro e a posição vêm do mapa.
import type { NomeDoModelo } from '#configuracao/cena/modelos';

export type Rastro =
  | { tipo: 'circle'; raio: number; x: number; z: number }
  | { tipo: 'box'; meioX: number; meioZ: number; x: number; z: number };

const circulo = (raio: number, x = 0, z = 0): Rastro => ({ tipo: 'circle', raio, x, z });
const caixa = (meioX: number, meioZ: number, x = 0, z = 0): Rastro => ({
  tipo: 'box',
  meioX,
  meioZ,
  x,
  z,
});

/** Só os modelos sólidos. Copa de árvore e toldo ficam acima da cabeça e não entram. */
export const RASTROS: Partial<Record<NomeDoModelo, Rastro>> = {
  // O bueiro grande é um domo de 29 cm: alto demais para subir andando.
  drain: circulo(2.98),
  // A borda da calçada não é mais parede: sobe-se e desce-se andando ou pulando (tópico 68).
  dumpster: caixa(1.725, 1.4, 0.075, 0.23),
  shop: caixa(1.95, 1.325, 0, 0.195),
  shelf: caixa(1.85, 0.31),
  newsstand: caixa(1.33, 1.185, 0, 0.335),
  car: caixa(0.87, 1.84),
  bench: caixa(0.93, 0.32),
  bicycle: caixa(0.33, 0.87),
  planter: circulo(1.27),
  'planter-square': caixa(0.71, 0.71),
  'lamp-post': circulo(0.25),
  tree: circulo(0.35),
  'cafe-table': circulo(0.7),
  'bus-stop': caixa(1.95, 0.75),
  'phone-booth': circulo(0.66),
  'recycling-bins': caixa(1.3, 0.31),
  mailbox: circulo(0.28),
  hydrant: circulo(0.25),
  'popcorn-cart': caixa(0.72, 0.635, 0, -0.135),
  'street-sign': circulo(0.2),
  // Copa de árvore e palmeira ficam acima da cabeça: só o tronco ocupa chão.
  'tree-large': circulo(0.4),
  palm: circulo(0.3),
  'flower-bed': caixa(1.85, 0.5),
  'bike-rack': caixa(1, 0.15, 0.1, 0),
};

/** Alturas do chão pelo tipo de casa do mapa. A rua é limite, não chão. */
export const NIVEIS_DO_TERRENO = { pracaEmMetros: 0, calcadaEmMetros: 0.6 } as const;

/** Letras do mapa que são calçada. Todas as outras, menos rua e vazio, são piso baixo. */
export const LETRAS_DA_CALCADA = '#T';
/** Letras do mapa que a pessoa não pisa: rua e vazio. */
export const LETRAS_BLOQUEADAS = 'Rr ';

/** A faixa de pedestres é o pedaço da rua que se pisa: por ela se chega à padaria. */
export const FAIXA_DE_PEDESTRE = {
  model: 'road-crosswalk',
  meiaLarguraEmMetros: 3.6,
  meiaProfundidadeEmMetros: 4,
  alturaEmMetros: 0.45,
  /** Até onde se vai sem entrar na fachada do outro lado. */
  vaoDaFachadaEmMetros: 0.4,
} as const;

export interface Ladeira {
  /** Metade da largura, ao longo da linha da grade. */
  meiaLarguraEmMetros: number;
  /** Quanto o trecho entra na casa baixa, a partir da linha. */
  profundidadeEmMetros: number;
}

/** Escada e rampa: o chão desce da calçada até o piso nesta distância. Parede e cano não sobem. */
export const LADEIRAS: Partial<Record<NomeDoModelo, Ladeira>> = {
  'edge-stairs': { meiaLarguraEmMetros: 2, profundidadeEmMetros: 0.75 },
  'edge-ramp': { meiaLarguraEmMetros: 2, profundidadeEmMetros: 3.2 },
};
