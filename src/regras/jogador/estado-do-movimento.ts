// O que o corpo está fazendo além de onde está, e o que a pessoa pede a ele.

/** O que o corpo está fazendo além de onde está: velocidade, pulo, deslize. Não é salvo. */
export interface MovimentoDoJogador {
  vx: number;
  vz: number;
  vy: number;
  noChao: boolean;
  toleranciaEmSegundos: number;
  memoriaDoPuloEmSegundos: number;
  deslizeEmSegundos: number;
  xDoDeslize: number;
  zDoDeslize: number;
  agachando: boolean;
  /** Quanto os olhos estão abaixo do normal (agachado). Sempre zero ou negativo. */
  desvioDoOlhoEmMetros: number;
}

export function criarMovimento(): MovimentoDoJogador {
  return {
    vx: 0,
    vz: 0,
    vy: 0,
    noChao: true,
    toleranciaEmSegundos: 0,
    memoriaDoPuloEmSegundos: 0,
    deslizeEmSegundos: 0,
    xDoDeslize: 0,
    zDoDeslize: 0,
    agachando: false,
    desvioDoOlhoEmMetros: 0,
  };
}

/** O que a pessoa pede neste passo. `jump` vale só no passo em que apertou. */
export interface EntradaDoMover {
  direita: number;
  paraFrente: number;
  run: boolean;
  agachamento: boolean;
  pulo: boolean;
}

/** Velocidades já com Botas e água: andar e correr. Agachar segue a mesma proporção. */
export interface VelocidadesDoMover {
  caminhada: number;
  run: number;
}

export type Bloqueado = (x: number, z: number) => boolean;

/** Aproximação exponencial: chega a 90% do alvo em `segundosAte90`, em qualquer taxa de passos. */
export const aproximar = (segundosAte90: number, dt: number): number =>
  1 - Math.exp((-dt * Math.LN10) / segundosAte90);
