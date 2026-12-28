// As bolas que rolam da mesa de sinuca.

import {
  Color,
  MeshBasicMaterial,
  type PerspectiveCamera,
  type Scene,
  SphereGeometry,
} from 'three';
import { ESPETACULO_DO_GRANDE } from '#configuracao/objetos-grandes/espetaculo';
import { criarEspetaculo } from '#desenho/objetos-grandes/espetaculo';
import { provisorio } from '#desenho/objetos-grandes/peca-provisoria';

const tom = new Color();

export function criarBolas(cena: Scene, camera: PerspectiveCamera) {
  const { quantidade, segundos, raioEmMetros, inicioEmMetros, metrosPorSegundo, arrasto, cores } =
    ESPETACULO_DO_GRANDE.bolas;
  const geometria = new SphereGeometry(raioEmMetros, 12, 8);
  const material = new MeshBasicMaterial({ color: 0xffffff });
  const mostrar = criarEspetaculo(
    cena,
    camera,
    geometria,
    material,
    quantidade,
    segundos,
    (i, tempo) => {
      const angulo = i * 2.4;
      const rolado =
        (metrosPorSegundo * (0.7 + (i % 3) * 0.3) * (1 - Math.exp(-arrasto * tempo))) / arrasto;
      // Saem da altura do tampo, caem e rolam.
      const queda = Math.max(raioEmMetros, inicioEmMetros - 4.9 * tempo * tempo);
      provisorio.position.set(
        mostrar.origem.x + Math.cos(angulo) * (0.3 + rolado),
        mostrar.origem.y + queda,
        mostrar.origem.z + Math.sin(angulo) * (0.3 + rolado),
      );
      provisorio.rotation.set(rolado / raioEmMetros, angulo, 0);
      if (tempo > segundos - 0.5) provisorio.scale.setScalar((segundos - tempo) * 2);
    },
  );
  for (let i = 0; i < quantidade; i++) {
    mostrar.malha.setColorAt(i, tom.setHex(cores[i % cores.length] ?? 0xffffff));
  }
  return mostrar;
}
