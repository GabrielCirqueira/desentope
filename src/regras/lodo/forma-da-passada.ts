// A forma do que o Escovão limpa num passo. As regras e o desenho usam a mesma conta.

export interface Pincelada {
  deX: number;
  deZ: number;
  paraX: number;
  paraZ: number;
  larguraEmMetros: number;
}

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

/** Mede o ponto que está em `x` e `z` da lista e escreve o resto nela. */
export function medirNaPassada(pincelada: Pincelada, ponto: Float64Array): void {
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
