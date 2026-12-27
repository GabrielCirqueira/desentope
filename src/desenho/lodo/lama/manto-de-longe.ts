// A malha larga da lama: cobre a região em pedaços e só mostra os que têm lama e estão longe.
import { type BufferGeometry, type Mesh, Sphere, type Vector2, Vector3 } from 'three';
import { MANTO } from '#configuracao/lodo/aparencia-da-lama';
import { LODO } from '#configuracao/lodo/lodo';
import { UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { criarGeometria } from '#desenho/lodo/lama/quadriculado';
import type { Lodo } from '#regras/lodo/grade-do-lodo';

const LADO = MANTO.pedacosPorLado;
const TAMANHO = LODO.metros / LADO;
const CASAS = LODO.tamanhoDaGrade / LADO;
/** Casas do vizinho que também contam. */
const BEIRADA = 4;

/** Parada no mundo: cada ponto fica sempre no mesmo lugar, e a lama não treme quando se anda. */
export function criarMantoDeLonge(acrescentar: (geometria: BufferGeometry) => Mesh) {
  const partes = Math.round(TAMANHO / MANTO.malhaLargaEmMetros);
  const pedacos: Mesh[] = [];
  const comLama = new Uint8Array(LADO * LADO).fill(1);
  const raio = Math.hypot(TAMANHO / 2, TAMANHO / 2, MANTO.alturaDoPedacoEmMetros);
  for (let j = 0; j < LADO; j++)
    for (let i = 0; i < LADO; i++) {
      const x = LODO.xDaOrigem + i * TAMANHO;
      const z = LODO.zDaOrigem + j * TAMANHO;
      const geometria = criarGeometria([x, x + TAMANHO, z, z + TAMANHO], partes, 1);
      // A altura sai no sombreador: sem isto o jogo acha que o pedaço é plano.
      geometria.boundingSphere = new Sphere(new Vector3(x + TAMANHO / 2, 0, z + TAMANHO / 2), raio);
      pedacos.push(acrescentar(geometria));
    }

  /** Confere um pedaço por quadro: a lama leva um instante para sumir depois de limpa. */
  let vez = 0;
  let mostrado: Uint8Array | null = null;
  function temLama(casas: Uint8Array, n: number): number {
    const linha = Math.floor(n / LADO) * CASAS;
    const coluna = (n % LADO) * CASAS;
    // Um pouco em volta: a beirada do vizinho entra neste pedaço.
    const fimDaLinha = Math.min(LODO.tamanhoDaGrade, linha + CASAS + BEIRADA);
    const fimDaColuna = Math.min(LODO.tamanhoDaGrade, coluna + CASAS + BEIRADA);
    for (let j = Math.max(0, linha - BEIRADA); j < fimDaLinha; j++)
      for (let i = Math.max(0, coluna - BEIRADA); i < fimDaColuna; i++)
        if (casas[j * LODO.tamanhoDaGrade + i]) return 1;
    return 0;
  }

  return {
    atualizar({ casas }: Lodo, meioDaFina: Vector2): void {
      if (casas !== mostrado) {
        mostrado = casas;
        comLama.fill(1);
      }
      vez = (vez + 1) % pedacos.length;
      comLama[vez] = temLama(casas, vez);
      const alcance = MANTO.metros / 2 - MANTO.sobraDaEmendaEmMetros - TAMANHO / 2;
      // No antes e depois a praça toda aparece suja, mesmo já limpa.
      const toda = UNIFORMES_DO_LODO.uLamaToda.value > 0;
      for (const [n, pedaco] of pedacos.entries()) {
        const x = LODO.xDaOrigem + ((n % LADO) + 0.5) * TAMANHO;
        const z = LODO.zDaOrigem + (Math.floor(n / LADO) + 0.5) * TAMANHO;
        // Inteiro debaixo da malha fina, ele não aparece.
        const coberto = Math.max(Math.abs(x - meioDaFina.x), Math.abs(z - meioDaFina.y)) < alcance;
        pedaco.visible = (toda || comLama[n] === 1) && !coberto;
      }
    },
  };
}
