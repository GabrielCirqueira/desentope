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
  saida: Vector3,
  indice: number,
): void {
  const alvo = estado.alvos[indice];
  if (!alvo) {
    camera.getWorldDirection(saida).multiplyScalar(alcanceDe(estado)).add(camera.position);
    saida.y = Math.max(
      saida.y,
      dadosDe(estado).terreno.alturaEm(saida.x, saida.z) ?? estado.jogador.y,
    );
    return;
  }
  pegarCentroDoAlvo(alvo, saida);
  saida.x += alvo.arrasto?.x ?? 0;
  saida.z += alvo.arrasto?.z ?? 0;
  fundo.set(camera.position.x - saida.x, 0, camera.position.z - saida.z).normalize();
  saida.addScaledVector(
    fundo,
    RAIO_DO_ALVO_EM_METROS[alvo.tipo] * DESENHO_DO_GANCHO.parteDoSuperficie,
  );
}
