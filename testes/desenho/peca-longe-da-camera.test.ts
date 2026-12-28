// Peça que voa nunca chega a 1,2 metro da câmera nem passa de 15% da altura da tela.
import { MathUtils, PerspectiveCamera, Vector3 } from 'three';
import { expect, it } from 'vitest';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';
import { limitarPedaco } from '#desenho/ferramentas/golpe/longe-da-camera';

const { minimoEmMetros, parteDaAltura } = DESENHO_DO_GOLPE.pertoDaCamera;

it.each([
  ['papel grande colado no rosto', 0.3, 0.4],
  ['torrão na lâmina', 0.9, 0.8],
  ['saco arremessado longe', 6, 3],
])('%s: fica longe e pequeno', (_nome, distancia, tamanhoEmMetros) => {
  const camera = new PerspectiveCamera(75);
  camera.updateMatrixWorld();
  const posicao = new Vector3(0, 0, -distancia);
  const escala = new Vector3(1, 1, 1);
  limitarPedaco(posicao, escala, tamanhoEmMetros, camera);
  const longe = posicao.length();
  const alturaDaTela = 2 * longe * Math.tan(MathUtils.degToRad(75) / 2);
  expect(longe).toBeGreaterThanOrEqual(minimoEmMetros - 1e-6);
  expect((escala.x * tamanhoEmMetros) / alturaDaTela).toBeLessThanOrEqual(parteDaAltura + 1e-6);
});
