// O lugar vazio da feira mostra a barraca que cabe ali, transparente: clara quando já dá para
// montar, apagada enquanto falta limpar em volta. É o mesmo modelo da barraca pronta.
import { Mesh, MeshLambertMaterial, type Object3D } from 'three';
import { DESENHO_DA_BARRACA } from '#configuracao/regioes/portoes-na-tela';

export interface BarracaTransparente {
  modelo: Object3D;
  mostrar(pronta: boolean): void;
  dispose(): void;
}

export function criarBarracaTransparente(original: Object3D): BarracaTransparente {
  const { transparente } = DESENHO_DA_BARRACA;
  // As cores vêm pintadas no modelo; a do material só clareia ou apaga.
  const material = new MeshLambertMaterial({ transparent: true, vertexColors: true });
  const modelo = original.clone();
  modelo.visible = true;
  modelo.traverse((objeto) => {
    if (!(objeto instanceof Mesh)) return;
    objeto.material = material;
    objeto.castShadow = false;
    objeto.receiveShadow = false;
  });
  return {
    modelo,
    mostrar(pronta) {
      const { cor, opacidade } = pronta ? transparente.pronta : transparente.suja;
      material.color.setHex(cor);
      material.emissive.setHex(cor).multiplyScalar(transparente.luzPropria);
      material.opacity = opacidade;
    },
    dispose: () => material.dispose(),
  };
}
