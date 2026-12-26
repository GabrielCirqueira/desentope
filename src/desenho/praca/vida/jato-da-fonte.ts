// O jato da fonte.
import { ConeGeometry, InstancedMesh, Mesh, Object3D, type Scene, SphereGeometry } from 'three';
import { VIDA_DA_PRACA as LIFE } from '#configuracao/praca/praca-viva';
import { basic, type Efeito, lugar, yDoTerreno } from '#desenho/praca/vida/lugar-na-praca';

const provisorio = new Object3D();

export const FONTE = 7;

export function jatoDaFonte(cena: Scene): Efeito {
  const { x, z } = lugar(FONTE);
  const F = LIFE.fountain;
  const base = yDoTerreno(x, z) + F.alturaDaBaseEmMetros;
  const jato = new Mesh(
    new ConeGeometry(F.raioDoJatoEmMetros, F.alturaDoJatoEmMetros, 8, 1, true),
    basic(F.cor, 0.45),
  );
  jato.position.set(x, base + F.alturaDoJatoEmMetros / 2, z);
  const pingos = new InstancedMesh(
    new SphereGeometry(F.raioDaQuedaEmMetros, 6, 4),
    basic(F.cor),
    F.pingos,
  );
  pingos.frustumCulled = false;
  jato.visible = false;
  pingos.visible = false;
  cena.add(jato, pingos);
  let relogio = 0;
  return {
    atualizar(estado, segundos) {
      const em = estado.reabertura.consertado[FONTE] === true;
      jato.visible = em;
      pingos.visible = em;
      if (!em) return;
      relogio += segundos;
      const bamboleio = 1 + 0.08 * Math.sin(relogio * 9);
      jato.scale.set(bamboleio, 1, bamboleio);
      for (let i = 0; i < F.pingos; i++) {
        const t = (relogio / F.quedaEmSegundos + i / F.pingos) % 1;
        const raio = F.espalhamentoDaQuedaEmMetros * t;
        const y = base + F.alturaDoJatoEmMetros * 4 * t * (1 - t) + 0.2;
        provisorio.position.set(x + Math.cos(i * 2.4) * raio, y, z + Math.sin(i * 2.4) * raio);
        provisorio.updateMatrix();
        pingos.setMatrixAt(i, provisorio.matrix);
      }
      pingos.instanceMatrix.needsUpdate = true;
    },
  };
}
