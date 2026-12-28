// A água que se espalha da caixa-d'água e da piscina.

import { MeshBasicMaterial, type PerspectiveCamera, RingGeometry, type Scene } from 'three';
import { EFEITOS_DO_GRANDE } from '#configuracao/lixo/tipos-de-alvo';
import { ESPETACULO_DO_GRANDE } from '#configuracao/objetos-grandes/espetaculo';
import { criarEspetaculo } from '#desenho/objetos-grandes/espetaculo';
import { provisorio } from '#desenho/objetos-grandes/peca-provisoria';

/** A água da caixa: ondas que abrem até o raio que ela lava. */
export function criarDerramamento(cena: Scene, camera: PerspectiveCamera) {
  const { aneis, segundos, abertoEmSegundos, cor, opacidade, elevacaoEmMetros, parteDoVao } =
    ESPETACULO_DO_GRANDE.derramamento;
  const geometria = new RingGeometry(0.55, 1, 40);
  geometria.rotateX(-Math.PI / 2);
  const material = new MeshBasicMaterial({
    color: cor,
    transparent: true,
    opacity: opacidade,
    depthWrite: false,
  });
  const mostrar = criarEspetaculo(
    cena,
    camera,
    geometria,
    material,
    aneis,
    segundos,
    (i, tempo) => {
      const aberto = Math.min(1, Math.max(0, tempo / abertoEmSegundos - i * parteDoVao));
      provisorio.position.set(
        mostrar.origem.x,
        mostrar.origem.y + elevacaoEmMetros * (i + 1),
        mostrar.origem.z,
      );
      provisorio.scale.setScalar(
        Math.max(0.001, aberto * EFEITOS_DO_GRANDE.lavagemDaCaixaDaguaEmMetros),
      );
      material.opacity = opacidade * Math.min(1, (segundos - tempo) * 1.5);
    },
  );
  return mostrar;
}
