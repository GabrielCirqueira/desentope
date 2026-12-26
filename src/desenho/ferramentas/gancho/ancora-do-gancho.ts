// O ponto do objeto grande onde o gancho prende.
import { type PerspectiveCamera, Vector3 } from 'three';
import { DESENHO_DO_GANCHO } from '#configuracao/ferramentas/gancho/gancho-na-tela';
import { RAIO_DO_ALVO_EM_METROS } from '#configuracao/lixo/espalhamento';
import { alcanceDe } from '#regras/ferramentas/comum/gestos';
import { pegarCentroDoAlvo } from '#regras/lixo/alvos/alvo-na-mira';
import type { EstadoDoJogo } from '#regras/partida/estado';
import { dadosDe } from '#regras/regioes/dados-da-regiao';

const fundo = new Vector3();

/** Onde a garra prende: a face do alvo virada para a pessoa. */
export function ancoraDe(
  estado: EstadoDoJogo,
  camera: PerspectiveCamera,
  paraFora: Vector3,
  indice: number,
): void {
  const alvo = estado.alvos[indice];
  if (!alvo) {
    camera.getWorldDirection(paraFora).multiplyScalar(alcanceDe(estado)).add(camera.position);
    paraFora.y = Math.max(
      paraFora.y,
      dadosDe(estado).terreno.alturaEm(paraFora.x, paraFora.z) ?? estado.jogador.y,
    );
    return;
  }
  pegarCentroDoAlvo(alvo, paraFora);
  fundo.set(camera.position.x - paraFora.x, 0, camera.position.z - paraFora.z).normalize();
  paraFora.addScaledVector(
    fundo,
    RAIO_DO_ALVO_EM_METROS[alvo.tipo] * DESENHO_DO_GANCHO.parteDoSuperficie,
  );
}
