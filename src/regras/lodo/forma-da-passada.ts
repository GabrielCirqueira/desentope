// A forma do que o Escovão limpa num passo. As regras e o desenho usam a mesma conta.
import { LODO } from '#configuracao/lodo/lodo';

export interface Pincelada {
  deX: number;
  deZ: number;
  paraX: number;
  paraZ: number;
  larguraEmMetros: number;
  /** Para onde a lâmina reta aponta, como o giro da pessoa; nulo é redondo, como o jato. */
  giro: number | null;
}

/** Meia grossura da lâmina: o que ela limpa para a frente e para trás do meio. */
const MEIA_LAMINA = LODO.profundidadeDaCabecaEmMetros / 2;

/**
 * O ponto visto da passada. São posições de uma lista fixa de números, e não campos de um objeto:
 * isto roda milhares de vezes por quadro e não pode criar nada na memória.
 */
export const PONTO = {
  x: 0,
  z: 1,
  /** Metros da beirada para dentro; negativo está fora. */
  dentro: 2,
  /** O ponto mais perto no caminho do meio da cabeça, e a distância até ele. */
  meioX: 3,
  meioZ: 4,
  longe: 5,
} as const;

export const criarPonto = (): Float64Array => new Float64Array(6);

const limitar = (valor: number, maximo: number): number =>
  Math.max(-maximo, Math.min(maximo, valor));

/** Até onde a passada chega para cada lado do caminho, no eixo x e no eixo z. */
export function alcanceEmX({ giro, larguraEmMetros }: Pincelada): number {
  const meia = larguraEmMetros / 2;
  if (giro === null) return meia;
  return Math.abs(Math.cos(giro)) * meia + Math.abs(Math.sin(giro)) * MEIA_LAMINA;
}
export function alcanceEmZ({ giro, larguraEmMetros }: Pincelada): number {
  const meia = larguraEmMetros / 2;
  if (giro === null) return meia;
  return Math.abs(Math.sin(giro)) * meia + Math.abs(Math.cos(giro)) * MEIA_LAMINA;
}

/** Em que parte do caminho, de 0 a 1, a lâmina passa mais perto do ponto. */
function parteDoCaminho(anda: number, desliza: number, frente: number, lado: number): number {
  const reto = Math.abs(anda) >= Math.abs(desliza);
  const total = reto ? anda : desliza;
  if (total === 0) return 0;
  return Math.max(0, Math.min(1, (reto ? frente : lado) / total));
}

/** A lâmina reta: um retângulo que anda. O meio é o ponto mais perto da linha da borracha. */
function medirNaLamina(pincelada: Pincelada, giro: number, ponto: Float64Array): void {
  const sin = Math.sin(giro);
  const cos = Math.cos(giro);
  const x = ponto[PONTO.x] ?? 0;
  const z = ponto[PONTO.z] ?? 0;
  const dx = pincelada.paraX - pincelada.deX;
  const dz = pincelada.paraZ - pincelada.deZ;
  const px = x - pincelada.deX;
  const pz = z - pincelada.deZ;
  // `frente` é o eixo em que ela empurra; `lado`, o da borracha.
  const t = parteDoCaminho(
    dx * sin + dz * cos,
    dx * cos - dz * sin,
    px * sin + pz * cos,
    px * cos - pz * sin,
  );
  const frente = (px - dx * t) * sin + (pz - dz * t) * cos;
  const lado = (px - dx * t) * cos - (pz - dz * t) * sin;
  const meia = pincelada.larguraEmMetros / 2;
  const naBorracha = limitar(lado, Math.max(0, meia - MEIA_LAMINA));
  ponto[PONTO.meioX] = pincelada.deX + dx * t + naBorracha * cos;
  ponto[PONTO.meioZ] = pincelada.deZ + dz * t - naBorracha * sin;
  const fora = lado - naBorracha;
  ponto[PONTO.longe] = Math.sqrt(frente * frente + fora * fora);
  ponto[PONTO.dentro] = Math.min(meia - Math.abs(lado), MEIA_LAMINA - Math.abs(frente));
}

/** Mede o ponto que está em `x` e `z` da lista e escreve o resto nela. */
export function medirNaPassada(pincelada: Pincelada, ponto: Float64Array): void {
  if (pincelada.giro !== null) {
    medirNaLamina(pincelada, pincelada.giro, ponto);
    return;
  }
  const x = ponto[PONTO.x] ?? 0;
  const z = ponto[PONTO.z] ?? 0;
  const dx = pincelada.paraX - pincelada.deX;
  const dz = pincelada.paraZ - pincelada.deZ;
  const comprimento = dx * dx + dz * dz;
  const aoLongo =
    comprimento === 0 ? 0 : ((x - pincelada.deX) * dx + (z - pincelada.deZ) * dz) / comprimento;
  const t = Math.max(0, Math.min(1, aoLongo));
  const meioX = pincelada.deX + dx * t;
  const meioZ = pincelada.deZ + dz * t;
  // Raiz direta: `Math.hypot` é bem mais lento.
  const longe = Math.sqrt((x - meioX) * (x - meioX) + (z - meioZ) * (z - meioZ));
  ponto[PONTO.meioX] = meioX;
  ponto[PONTO.meioZ] = meioZ;
  ponto[PONTO.longe] = longe;
  ponto[PONTO.dentro] = pincelada.larguraEmMetros / 2 - longe;
}
