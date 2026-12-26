// O papel colorido da festa de abertura.
import { Color, InstancedMesh, Object3D, PlaneGeometry, type Scene } from 'three';
import { VIDA_DA_PRACA as LIFE } from '#configuracao/praca/praca-viva';
import { basic, type Efeito } from '#desenho/praca/vida/lugar-na-praca';

const provisorio = new Object3D();

const tom = new Color();

interface Estouro {
  x: number;
  y: number;
  z: number;
  restante: number;
  segundos: number;
  pecas: number;
}

export function papelColorido(
  cena: Scene,
): Efeito & { estouro(x: number, y: number, z: number, festa: boolean): void } {
  const C = LIFE.papelColorido;
  const maximo = C.pecasDaFesta;
  const malha = new InstancedMesh(
    new PlaneGeometry(C.sizeMeters, C.sizeMeters),
    basic(0xffffff),
    maximo,
  );
  malha.frustumCulled = false;
  malha.visible = false;
  for (let i = 0; i < maximo; i++)
    malha.setColorAt(i, tom.setHex(C.cores[i % C.cores.length] ?? 0xffffff));
  cena.add(malha);
  const estouros: Estouro[] = [];
  return {
    estouro(x, y, z, festa) {
      estouros.push({
        x,
        y,
        z,
        restante: festa ? C.festaEmSegundos : C.segundos,
        segundos: festa ? C.festaEmSegundos : C.segundos,
        pecas: festa ? C.pecasDaFesta : C.pecas,
      });
    },
    atualizar(_estado, segundos) {
      for (const estouro of estouros) estouro.restante -= segundos;
      while (estouros[0] && estouros[0].restante <= 0) estouros.shift();
      malha.visible = estouros.length > 0;
      const estouro = estouros[estouros.length - 1];
      if (!estouro) return;
      const t = 1 - estouro.restante / estouro.segundos;
      malha.count = estouro.pecas;
      for (let i = 0; i < estouro.pecas; i++) {
        const volta = (t * 2 + i / estouro.pecas) % 1;
        provisorio.position.set(
          estouro.x + Math.sin(i * 1.3) * C.espalhamentoEmMetros,
          estouro.y + C.quedaEmMetros * (1 - volta),
          estouro.z + Math.cos(i * 2.1) * C.espalhamentoEmMetros,
        );
        provisorio.rotation.set(volta * 8 + i, volta * 6, i);
        provisorio.updateMatrix();
        malha.setMatrixAt(i, provisorio.matrix);
      }
      malha.instanceMatrix.needsUpdate = true;
    },
  };
}
