// Reconhece o resto que sobra de uma passada: a tira fina entre dois lados limpos e a ilhota.
import { FIAPO } from '#configuracao/lodo/escovoes';
import { LODO } from '#configuracao/lodo/lodo';
import type { Lodo } from '#regras/lodo/grade-do-lodo';
import { CELULA_EM_METROS, SEM_ZONA } from '#regras/lodo/lodo-que-conta';

const LADO = LODO.tamanhoDaGrade;
/** Metade suja já conta como suja; menos que isso é beirada. */
const SUJA = LODO.full / 2;
/** A tira de 20 cm escorre com qualquer Escovão. */
const MINIMO = 2;
const VIZINHAS = [1, -1, LADO, -LADO] as const;

/** Reaproveitada a cada conferida, para não criar nada na memória. */
export interface MedidaDaIlha {
  /** As casas da última ilha medida. */
  casas: Int32Array;
  /** Quem já foi visto, e em que contagem. */
  visto: Int32Array;
  marca: number;
  /** A primeira contagem desta conferida: marca mais velha que ela não vale. */
  primeiraMarca: number;
}

export const criarMedidaDaIlha = (): MedidaDaIlha => ({
  casas: new Int32Array(FIAPO.casasDaIlha * 4),
  visto: new Int32Array(LADO * LADO),
  marca: 0,
  primeiraMarca: 1,
});

/** Quantas casas sujas seguidas há a partir de `k`, sem contar ela, parando em `maximo`. */
function sujasSeguidas(casas: Uint8Array, k: number, salto: number, maximo: number): number {
  let n = 0;
  while (n < maximo && (casas[k + salto * (n + 1)] ?? 0) >= SUJA) n++;
  return n;
}

/** Até quantas casas de largura a tira escorre, para um Escovão desta largura. */
export function pegarCasasDaTira(larguraDoEscovaoEmMetros: number): number {
  const { minima, maxima } = FIAPO.larguraEmMetros;
  const largura = Math.max(
    minima,
    Math.min(maxima, larguraDoEscovaoEmMetros * FIAPO.parteDaLargura),
  );
  return Math.max(MINIMO, Math.floor(largura / CELULA_EM_METROS));
}

function cabe({ casas, zonas }: Lodo, k: number, salto: number, maximo: number): boolean {
  const propria = (casas[k] ?? 0) >= SUJA ? 1 : 0;
  const deUmLado = sujasSeguidas(casas, k, salto, maximo + 1);
  const doOutro = sujasSeguidas(casas, k, -salto, maximo + 1);
  const largura = propria + deUmLado + doOutro;
  if (largura > maximo) return false;
  // A tira larga só vale entre dois chãos limpos: encostada na parede, ela é a borda da lama.
  return (
    largura <= MINIMO ||
    (zonas[k + salto * (deUmLado + 1)] !== SEM_ZONA &&
      zonas[k - salto * (doOutro + 1)] !== SEM_ZONA)
  );
}

export function ehTiraFina(lodo: Lodo, k: number, maximo: number): boolean {
  const naDiagonal = Math.max(1, Math.floor(maximo / Math.SQRT2));
  return (
    cabe(lodo, k, 1, maximo) ||
    cabe(lodo, k, LADO, maximo) ||
    cabe(lodo, k, LADO + 1, naDiagonal) ||
    cabe(lodo, k, LADO - 1, naDiagonal)
  );
}

/** Põe as vizinhas sujas na lista. Devolve o novo tamanho, ou zero se o pedaço é grande. */
function juntarVizinhas(medida: MedidaDaIlha, lodo: Uint8Array, casa: number, quantas: number) {
  const { casas, visto, marca, primeiraMarca } = medida;
  let total = quantas;
  for (const salto of VIZINHAS) {
    const vizinha = casa + salto;
    const vista = visto[vizinha] ?? 0;
    if ((lodo[vizinha] ?? 0) === 0 || vista === marca) continue;
    // Encostou num pedaço que já se viu ser grande, ou não cabe na lista: também é grande.
    if (vista >= primeiraMarca || total === casas.length) return 0;
    visto[vizinha] = marca;
    casas[total++] = vizinha;
  }
  return total;
}

/** Mede o pedaço de lama ligado a `k`. Devolve quantas casas tem; zero se é grande ou já visto. */
export function medirIlha(medida: MedidaDaIlha, lodo: Uint8Array, k: number): number {
  if ((medida.visto[k] ?? 0) >= medida.primeiraMarca) return 0;
  medida.marca += 1;
  medida.visto[k] = medida.marca;
  medida.casas[0] = k;
  let area = 0;
  let quantas = 1;
  for (let n = 0; n < quantas; n++) {
    const casa = medida.casas[n] ?? 0;
    area += (lodo[casa] ?? 0) / LODO.full;
    quantas = area > FIAPO.casasDaIlha ? 0 : juntarVizinhas(medida, lodo, casa, quantas);
  }
  return quantas;
}
