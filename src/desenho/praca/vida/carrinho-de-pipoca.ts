// O carrinho de pipoca estourando.
import { InstancedMesh, Object3D, type Scene, SphereGeometry } from 'three';
import { VIDA_DA_PRACA as LIFE } from '#configuracao/praca/praca-viva';
import { basic, type Efeito, lugar, yDoTerreno } from '#desenho/praca/vida/lugar-na-praca';

const provisorio = new Object3D();

const PIPOCA = 2;

export function carrinhoDaPipoca(cena: Scene): Efeito {
  const { x, z } = lugar(PIPOCA);
  const P = LIFE.pipoca;
  const pecas = new InstancedMesh(new SphereGeometry(P.sizeMeters, 5, 4), basic(P.cor), P.pecas);
  pecas.frustumCulled = false;
  pecas.visible = false;
  cena.add(pecas);
  let relogio = 0;
  return {
    atualizar(estado, segundos) {
      const em = estado.reabertura.consertado[PIPOCA] === true;
      pecas.visible = em;
      if (!em) return;
      relogio += segundos;
      const topo = yDoTerreno(x, z) + P.alturaEmMetros;
      for (let i = 0; i < P.pecas; i++) {
        const t = (relogio / P.pulinhoEmSegundos + i * 0.37) % 1;
        provisorio.position.set(
          x + Math.sin(i * 1.7) * 0.25,
          topo + P.pulinhoEmMetros * 4 * t * (1 - t),
          z + Math.cos(i * 1.7) * 0.25,
        );
        provisorio.updateMatrix();
        pecas.setMatrixAt(i, provisorio.matrix);
      }
      pecas.instanceMatrix.needsUpdate = true;
    },
  };
}
