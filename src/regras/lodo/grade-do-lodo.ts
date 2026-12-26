// A grade do lodo: quanto há em cada casa e quanto falta em cada zona.
import { LODO } from '#configuracao/lodo/lodo';
import { CELULA_EM_METROS, SEM_ZONA } from '#regras/lodo/lodo-que-conta';

export interface Lodo {
  casas: Uint8Array;
  /** Soma do que falta e do que havia, por zona (só o alcançável). */
  esquerda: number[];
  total: number[];
  /** Alvo que cobre a casa, mais um; zero: nenhum. */
  cobertura: Int16Array;
  /** Sobe a cada mudança: o desenho só reenvia a imagem quando muda. */
  version: number;
  /** A zona de cada casa e quanto custa limpar cada zona: vêm dos dados da região. */
  zonas: Int8Array;
  espessura: readonly number[];
}

/** As casas (índices i e j) do retângulo em volta de um trecho, já dentro da grade. */
export function limites(xMinimo: number, xMaximo: number, zMinimo: number, zMaximo: number) {
  const ultimo = LODO.tamanhoDaGrade - 1;
  const paraI = (x: number) => Math.floor((x - LODO.xDaOrigem) / CELULA_EM_METROS);
  const paraJ = (z: number) => Math.floor((z - LODO.zDaOrigem) / CELULA_EM_METROS);
  const limitar = (valor: number) => Math.max(0, Math.min(ultimo, valor));
  return [
    limitar(paraI(xMinimo)),
    limitar(paraI(xMaximo)),
    limitar(paraJ(zMinimo)),
    limitar(paraJ(zMaximo)),
  ] as const;
}

/** Refaz as somas depois de a grade ser escrita de uma vez. */
export function recontar(lodo: Lodo): void {
  const { zonas } = lodo;
  lodo.esquerda.fill(0);
  lodo.total.fill(0);
  for (let k = 0; k < lodo.casas.length; k++) {
    const zona = zonas[k] ?? SEM_ZONA;
    if (zona === SEM_ZONA) continue;
    lodo.total[zona] = (lodo.total[zona] ?? 0) + LODO.full;
    lodo.esquerda[zona] = (lodo.esquerda[zona] ?? 0) + (lodo.casas[k] ?? 0);
  }
}

/** A grossura do lodo num ponto da praça; o desenho usa para a ferramenta pesar. */
export function pegarEspessuraEm(lodo: Lodo, x: number, z: number): number {
  const [i, , j] = limites(x, x, z, z);
  const zona = lodo.zonas[j * LODO.tamanhoDaGrade + i] ?? SEM_ZONA;
  return lodo.espessura[zona === SEM_ZONA ? lodo.esquerda.length - 1 : zona] ?? 1;
}

/** Há lodo debaixo deste ponto? */
export function temLodoEm(lodo: Lodo, x: number, z: number): boolean {
  const coluna = Math.floor((x - LODO.xDaOrigem) / CELULA_EM_METROS);
  const linha = Math.floor((z - LODO.zDaOrigem) / CELULA_EM_METROS);
  const tamanho = LODO.tamanhoDaGrade;
  if (coluna < 0 || coluna >= tamanho || linha < 0 || linha >= tamanho) return false;
  return (lodo.casas[linha * tamanho + coluna] ?? 0) > 0;
}

/** De 0 a 1: quanto do lodo alcançável já saiu. */
export function pegarLodoLimpo(lodo: Lodo): number {
  let esquerda = 0;
  let total = 0;
  for (let zona = 0; zona < lodo.esquerda.length; zona++) {
    esquerda += lodo.esquerda[zona] ?? 0;
    total += lodo.total[zona] ?? 0;
  }
  return total === 0 ? 1 : 1 - esquerda / total;
}

export function definirCelula(lodo: Lodo, k: number, valor: number): number {
  const antes = lodo.casas[k] ?? 0;
  lodo.casas[k] = valor;
  const zona = lodo.zonas[k] ?? SEM_ZONA;
  if (zona === SEM_ZONA) return 0;
  lodo.esquerda[zona] = (lodo.esquerda[zona] ?? 0) - (antes - valor);
  return antes - valor;
}
