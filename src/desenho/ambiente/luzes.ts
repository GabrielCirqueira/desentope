// As luzes da cena.
import { DirectionalLight, HemisphereLight, type Scene } from 'three';
import { ILUMINACAO } from '#configuracao/ambiente/luz-fixa';
import { OLHAR } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

/** Só o sol faz sombra. */
export function acrescentarLuzes(
  cena: Scene,
  tamanhoDoMapaDaSombra: number = ILUMINACAO.tamanhoDoMapaDaSombra,
): { ambiente: HemisphereLight; sol: DirectionalLight } {
  const ambiente = new HemisphereLight(
    ILUMINACAO.corDoCeu,
    ILUMINACAO.corDoTerreno,
    ILUMINACAO.intensidadeDoAmbiente,
  );
  const sol = new DirectionalLight(ILUMINACAO.corDoSol, ILUMINACAO.intensidadeDoSol);
  const { x, y, z } = ILUMINACAO.posicaoDoSol;
  sol.position.set(x, y, z);
  sol.castShadow = true;
  sol.shadow.mapSize.set(tamanhoDoMapaDaSombra, tamanhoDoMapaDaSombra);
  sol.shadow.bias = OLHAR.sombra.bias;
  sol.shadow.normalBias = OLHAR.sombra.normalBias;
  sol.shadow.radius = OLHAR.sombra.raio;
  const meio = OLHAR.sombra.meioEmMetros;
  Object.assign(sol.shadow.camera, {
    left: -meio,
    right: meio,
    top: meio,
    bottom: -meio,
    near: OLHAR.sombra.pertoEmMetros,
    far: OLHAR.sombra.longeEmMetros,
  });
  sol.shadow.camera.updateProjectionMatrix();
  cena.add(ambiente, sol);
  return { ambiente, sol };
}
