// Aumenta a grade da lama sem degraus: cada ponto fino mistura as 3 casas mais próximas em cada direção.
import { LODO } from '#configuracao/lodo/lodo';

const CASAS = LODO.tamanhoDaGrade;
const limitar = (i: number): number => (i < 0 ? 0 : i >= CASAS ? CASAS - 1 : i);

/** Os três pesos de cada ponto dentro de uma casa. */
function pesosDaCasa(vezes: number): Float32Array {
  const pesos = new Float32Array(vezes * 3);
  for (let p = 0; p < vezes; p++) {
    const t = (p + 0.5) / vezes;
    pesos[p * 3] = 0.5 * (1 - t) * (1 - t);
    pesos[p * 3 + 1] = 0.75 - (t - 0.5) * (t - 0.5);
    pesos[p * 3 + 2] = 0.5 * t * t;
  }
  return pesos;
}

export function criarSuavizador(lado: number) {
  const vezes = lado / CASAS;
  const pesos = pesosDaCasa(vezes);
  const linha = (casas: Uint8Array, i: number, j: number, p: number): number => {
    const inicio = limitar(j) * CASAS;
    return (
      (casas[inicio + limitar(i - 1)] ?? 0) * (pesos[p] ?? 0) +
      (casas[inicio + i] ?? 0) * (pesos[p + 1] ?? 0) +
      (casas[inicio + limitar(i + 1)] ?? 0) * (pesos[p + 2] ?? 0)
    );
  };
  /** A primeira etapa: cada linha da grade, já com a largura da imagem fina. */
  function deitar(casas: Uint8Array): Float32Array {
    const deitada = new Float32Array(lado * CASAS);
    for (let j = 0; j < CASAS; j++)
      for (let x = 0; x < lado; x++) {
        const i = Math.floor(x / vezes);
        deitada[j * lado + x] = linha(casas, i, j, (x - i * vezes) * 3);
      }
    return deitada;
  }
  return {
    /** O valor suave num ponto da imagem fina, de 0 a 255. */
    ler(casas: Uint8Array, x: number, y: number): number {
      const i = Math.floor(x / vezes);
      const j = Math.floor(y / vezes);
      const p = (x - i * vezes) * 3;
      const q = (y - j * vezes) * 3;
      // Arredondado: número inteiro não cria nada na memória.
      return Math.round(
        linha(casas, i, j - 1, p) * (pesos[q] ?? 0) +
          linha(casas, i, j, p) * (pesos[q + 1] ?? 0) +
          linha(casas, i, j + 1, p) * (pesos[q + 2] ?? 0),
      );
    },
    /** A mesma mistura, com as 3 por 3 casas já escolhidas por quem chama. */
    misturar(nove: Uint8Array, x: number, y: number): number {
      const p = (x % vezes) * 3;
      const q = (y % vezes) * 3;
      let soma = 0;
      for (let n = 0; n < 9; n++)
        soma += (nove[n] ?? 0) * (pesos[p + (n % 3)] ?? 0) * (pesos[q + Math.floor(n / 3)] ?? 0);
      return Math.round(soma);
    },
    /** A imagem toda, em duas etapas (deitada e em pé), que é bem mais rápido que ponto a ponto. */
    tudo(casas: Uint8Array, dados: Uint8Array, canais: number): void {
      const deitada = deitar(casas);
      for (let y = 0; y < lado; y++) {
        const j = Math.floor(y / vezes);
        const q = (y - j * vezes) * 3;
        const [a, b, c] = [pesos[q] ?? 0, pesos[q + 1] ?? 0, pesos[q + 2] ?? 0];
        const [antes, aqui, depois] = [limitar(j - 1) * lado, j * lado, limitar(j + 1) * lado];
        for (let x = 0; x < lado; x++)
          dados[(y * lado + x) * canais] =
            (deitada[antes + x] ?? 0) * a +
            (deitada[aqui + x] ?? 0) * b +
            (deitada[depois + x] ?? 0) * c +
            0.5;
      }
    },
  };
}

export type Suavizador = ReturnType<typeof criarSuavizador>;
