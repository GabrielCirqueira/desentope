// As notas que saem do piano.

import {
  BoxGeometry,
  type BufferGeometry,
  MeshBasicMaterial,
  type PerspectiveCamera,
  type Scene,
  SphereGeometry,
} from 'three';
import { mergeGeometries } from 'three/addons/utils/BufferGeometryUtils.js';
import { ESPETACULO_DO_GRANDE } from '#configuracao/objetos-grandes/espetaculo';
import { criarEspetaculo } from '#desenho/objetos-grandes/espetaculo';
import { provisorio } from '#desenho/objetos-grandes/peca-provisoria';

/** Uma colcheia: a cabeça, a haste e a bandeirola. */
function geometriaDoBilhete(tamanho: number): BufferGeometry {
  const cabeca = new SphereGeometry(tamanho * 0.3, 10, 8);
  cabeca.scale(1.2, 0.85, 1);
  const caule = new BoxGeometry(tamanho * 0.08, tamanho, tamanho * 0.08);
  caule.translate(tamanho * 0.3, tamanho * 0.5, 0);
  const marca = new BoxGeometry(tamanho * 0.35, tamanho * 0.14, tamanho * 0.08);
  marca.translate(tamanho * 0.45, tamanho * 0.93, 0);
  return mergeGeometries([cabeca, caule, marca]);
}

export function criarNotas(cena: Scene, camera: PerspectiveCamera) {
  const {
    quantidade,
    segundos,
    subidaEmMetros,
    inicioEmMetros,
    espalhamentoEmMetros,
    sizeMeters: tamanhoEmMetros,
    cor,
  } = ESPETACULO_DO_GRANDE.notas;
  const material = new MeshBasicMaterial({ color: cor });
  const mostrar = criarEspetaculo(
    cena,
    camera,
    geometriaDoBilhete(tamanhoEmMetros),
    material,
    quantidade,
    segundos,
    (i, tempo) => {
      const parte = tempo / segundos;
      const lado = (i - (quantidade - 1) / 2) * espalhamentoEmMetros;
      const atraso = Math.max(0, parte - i * 0.12);
      provisorio.position.set(
        mostrar.origem.x + lado + Math.sin(tempo * 6 + i) * 0.06,
        mostrar.origem.y + inicioEmMetros + atraso * subidaEmMetros,
        mostrar.origem.z,
      );
      provisorio.rotation.z = Math.sin(tempo * 5 + i * 2) * 0.25;
    },
  );
  return mostrar;
}
