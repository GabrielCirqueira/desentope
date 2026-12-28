// Os papéis que voam do arquivo.

import {
  DoubleSide,
  MeshBasicMaterial,
  type PerspectiveCamera,
  PlaneGeometry,
  type Scene,
} from 'three';
import { ESPETACULO_DO_GRANDE } from '#configuracao/objetos-grandes/espetaculo';
import { criarEspetaculo } from '#desenho/objetos-grandes/espetaculo';
import { provisorio } from '#desenho/objetos-grandes/peca-provisoria';

export function criarPapeis(cena: Scene, camera: PerspectiveCamera) {
  const p = ESPETACULO_DO_GRANDE.papeis;
  const geometria = new PlaneGeometry(p.larguraEmMetros, p.alturaEmMetros);
  const material = new MeshBasicMaterial({ color: p.cor, side: DoubleSide });
  const mostrar = criarEspetaculo(
    cena,
    camera,
    geometria,
    material,
    p.quantidade,
    p.segundos,
    (i, tempo) => {
      const angulo = i * 2.4;
      const paraCima = p.paraCimaEmMetrosPorSegundo * (0.7 + (i % 4) * 0.15);
      const subindo = Math.min(tempo, paraCima / p.gravidade);
      const topo = p.inicioEmMetros + paraCima * subindo - 0.5 * p.gravidade * subindo * subindo;
      const y = Math.max(p.chaoEmMetros, topo - p.quedaEmMetrosPorSegundo * (tempo - subindo));
      const voando = y > p.chaoEmMetros;
      const longe = p.paraForaEmMetrosPorSegundo * Math.min(tempo, 1.2);
      const gingado = voando
        ? Math.sin(tempo * p.gingadoEmHertz * Math.PI * 2 + i) * p.gingadoEmMetros
        : 0;
      provisorio.position.set(
        mostrar.origem.x + Math.cos(angulo) * longe + gingado,
        mostrar.origem.y + y + i * 0.001,
        mostrar.origem.z + Math.sin(angulo) * longe,
      );
      provisorio.rotation.set(voando ? Math.sin(tempo * 5 + i) : -Math.PI / 2, 0, angulo);
      if (tempo > p.segundos - 0.5) provisorio.scale.setScalar((p.segundos - tempo) * 2);
    },
  );
  return mostrar;
}
