// Câmera parada para conferência, pedida pelo endereço. Só em desenvolvimento.
import type { PerspectiveCamera } from 'three';
import { DESENHOS_DA_DEPURACAO } from '#configuracao/jogador/camera';

/** Põe a câmera numa posição fixa de conferência, pedida por `?camera=nome`. */
export function aplicarDesenhoDaDepuracao(camera: PerspectiveCamera, nome: string | null): boolean {
  const desenho = Object.entries(DESENHOS_DA_DEPURACAO).find(([chave]) => chave === nome)?.[1];
  if (!desenho) return false;
  const [x, y, z] = desenho.position;
  const [xDoAlvo, yDoAlvo, zDoAlvo] = desenho.alvo;
  camera.position.set(x, y, z);
  camera.lookAt(xDoAlvo, yDoAlvo, zDoAlvo);
  camera.fov = desenho.fovDegrees;
  camera.updateProjectionMatrix();
  return true;
}
