// Gancho 20: a segunda corda, até o outro objeto grande preso, com a garra dela.
import { type Object3D, type PerspectiveCamera, type Scene, Vector3 } from 'three';
import { DESENHO_DO_GANCHO } from '#configuracao/ferramentas/gancho/gancho-na-tela';
import { ancoraDe } from '#desenho/ferramentas/gancho/ancora-do-gancho';
import { criarCorda } from '#desenho/ferramentas/gancho/corda';
import type { EstadoDoJogo } from '#regras/partida/estado';

const PARA_CIMA = new Vector3(0, 1, 0);
const fundo = new Vector3();

export function criarParDoGancho(cena: Scene, camera: PerspectiveCamera, origem: Object3D) {
  const corda = criarCorda(cena);
  const garra = origem.clone();
  garra.scale.setScalar(DESENHO_DO_GANCHO.escalaDaGarra);
  garra.visible = false;
  cena.add(garra);

  const esconder = (): void => {
    corda.definirVisivel(false);
    garra.visible = false;
  };

  return {
    esconder,
    atualizar(estado: EstadoDoJogo, from: Vector3): void {
      const indice = estado.hook.etapa === 'stuck' ? estado.hook.parceiro : -1;
      if ((estado.alvos[indice]?.pecasRestantes ?? 0) <= 0) {
        esconder();
        return;
      }
      corda.definirVisivel(true);
      garra.visible = true;
      ancoraDe(estado, camera, garra.position, indice);
      for (const [i, ponto] of corda.pontos.entries()) {
        ponto.lerpVectors(from, garra.position, i / (corda.pontos.length - 1));
      }
      fundo.subVectors(from, garra.position).normalize();
      garra.quaternion.setFromUnitVectors(PARA_CIMA, fundo);
      corda.atualizar();
    },
  };
}
