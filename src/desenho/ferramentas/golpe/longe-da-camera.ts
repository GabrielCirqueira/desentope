// Mantém os pedaços longe do rosto de quem joga: nem perto demais, nem grandes demais na tela.
import { MathUtils, type PerspectiveCamera, Vector3 } from 'three';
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
