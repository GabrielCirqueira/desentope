// O monte de lixo dentro da caçamba, que sobe a cada peça vendida.
import { Box3, type Object3D, Vector3 } from 'three';
import { LIXO_NA_CACAMBA as LIXO } from '#configuracao/comercio/queda-na-cacamba';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';

export function criarLixoNaCacamba(cuba: Object3D, modelos: AcervoDeModelos) {
  cuba.updateMatrixWorld(true);
  // As medidas no espaço da própria caçamba, que pode estar girada na praça.
  const volta = cuba.matrixWorld.clone().invert();
  const caixa = new Box3().setFromObject(cuba).applyMatrix4(volta);
  const vaos = caixa.getSize(new Vector3());
  const centro = caixa.getCenter(new Vector3());
  const monte = modelos.pegarModelo(LIXO.model).clone();
  const doMonte = new Box3().setFromObject(monte).getSize(new Vector3());
  monte.scale.setScalar(LIXO.ocupa * Math.min(vaos.x / doMonte.x, vaos.z / doMonte.z));
  monte.visible = false;
  cuba.add(monte);
  let meta = 0;
  let mostrado = 0;
  return {
    /** O quanto a caçamba está cheia, de 0 a 1. */
    encher(parte: number): void {
      meta = parte;
    },
    atualizar(dtEmSegundos: number): void {
      if (meta === 0 && mostrado === 0) return;
      mostrado += (meta - mostrado) * Math.min(1, dtEmSegundos * LIXO.subidaPorSegundo);
      if (meta === 0 && mostrado < 0.01) mostrado = 0;
      monte.visible = mostrado > 0;
      const altura = LIXO.alturaVazia + (LIXO.alturaCheia - LIXO.alturaVazia) * mostrado;
      monte.position.set(centro.x, caixa.min.y + vaos.y * altura, centro.z);
      monte.updateMatrix();
      monte.updateMatrixWorld(true);
    },
    dispose(): void {
      cuba.remove(monte);
    },
  };
}
