// Mantém os pedaços longe do rosto de quem joga: nem perto demais, nem grandes demais na tela.
import { Box3, MathUtils, type Object3D, type PerspectiveCamera, Vector3 } from 'three';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';

const { minimoEmMetros, parteDaAltura } = DESENHO_DO_GOLPE.pertoDaCamera;
const olhos = new Vector3();
const saida = new Vector3();

/** Empurra o ponto (no mundo) para fora da volta livre da câmera e devolve a distância até ela. */
export function afastarDaCamera(ponto: Vector3, camera: PerspectiveCamera): number {
  olhos.setFromMatrixPosition(camera.matrixWorld);
  const longe = saida.copy(ponto).sub(olhos).length();
  if (longe >= minimoEmMetros || longe === 0) return Math.max(longe, minimoEmMetros);
  ponto.copy(olhos).addScaledVector(saida, minimoEmMetros / longe);
  return minimoEmMetros;
}

/** O maior tamanho, em metros, que um pedaço pode ter a esta distância. */
export const maiorTamanho = (longe: number, camera: PerspectiveCamera): number =>
  2 * longe * Math.tan(MathUtils.degToRad(camera.getEffectiveFOV()) / 2) * parteDaAltura;

/** A maior medida do modelo, em metros. Chamada uma vez, na carga. */
export const medirModelo = (modelo: Object3D): number =>
  new Box3().setFromObject(modelo).getSize(new Vector3()).length();

/**
 * A regra de toda peça que voa: afasta o ponto do rosto e encolhe a escala até caber na tela.
 * `tamanhoEmMetros` é a maior medida do modelo na escala 1.
 */
export function limitarPedaco(
  posicao: Vector3,
  escala: Vector3,
  tamanhoEmMetros: number,
  camera: PerspectiveCamera,
): void {
  const maior = Math.max(escala.x, escala.y, escala.z) * tamanhoEmMetros;
  if (maior <= 0) return;
  const longe = afastarDaCamera(posicao, camera);
  escala.multiplyScalar(Math.min(1, maiorTamanho(longe, camera) / maior));
}
