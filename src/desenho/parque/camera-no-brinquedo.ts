// A câmera dentro do balanço, da gangorra e do escorregador (F34).
import type { PerspectiveCamera } from 'three';
import { inclinacaoDoBrinquedo, olhoDoBrinquedo } from '#regras/parque/movimento-dos-brinquedos';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDaRegiao } from '#regras/regioes/dados-da-regiao';

export function aplicarPasseioDoParque(
  camera: PerspectiveCamera,
  estado: EstadoDoJogo,
  escala: number,
): void {
  const { passeio } = estado.brinquedos;
  if (!passeio) return;
  const olho = olhoDoBrinquedo(passeio.id, passeio.segundos, escala);
  if (!olho) return;
  const terreno = dadosDaRegiao('park').terreno.alturaEm(olho.x, olho.z) ?? 0;
  camera.position.set(olho.x, terreno + olho.y, olho.z);
  camera.rotation.x += inclinacaoDoBrinquedo(passeio.id, passeio.segundos, escala);
}
