// A borda que acende em volta da marreta quando ela chega ao alto: é hora de soltar.
import { BackSide, Mesh, MeshBasicMaterial, type Object3D } from 'three';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';

/** Uma casca um pouco maior que o modelo, vista por dentro: só o contorno aparece. */
function criarMaterialDaBorda(): MeshBasicMaterial {
  const { cor, espessuraEmMetros } = DESENHO_DO_GOLPE.borda;
  const material = new MeshBasicMaterial({ color: cor, side: BackSide, transparent: true });
  material.onBeforeCompile = (sombreador) => {
    sombreador.vertexShader = sombreador.vertexShader.replace(
      '#include <begin_vertex>',
      `vec3 transformed = position + normalize(normal) * ${espessuraEmMetros.toFixed(4)};`,
    );
  };
  return material;
}

export function criarBordaAcesa() {
  const material = criarMaterialDaBorda();
  const cascas: Mesh[] = [];
  let dona: Object3D | null = null;
  let brilho = 0;

  function vestir(objeto: Object3D): void {
    for (const casca of cascas) casca.removeFromParent();
    cascas.length = 0;
    dona = objeto;
    const malhas: Mesh[] = [];
    objeto.traverse((filho) => {
      if (filho instanceof Mesh) malhas.push(filho);
    });
    for (const malha of malhas) {
      const casca = new Mesh(malha.geometry, material);
      malha.add(casca);
      cascas.push(casca);
    }
  }

  return {
    /** Acende uma vez e fica acesa: não pisca sem parar. */
    atualizar(objeto: Object3D | null, acesa: boolean, dtEmSegundos: number): void {
      if (acesa && objeto && objeto !== dona) vestir(objeto);
      const passo = dtEmSegundos / DESENHO_DO_GOLPE.borda.acesaEmSegundos;
      brilho = acesa ? Math.min(1, brilho + passo) : Math.max(0, brilho - passo);
      material.opacity = brilho;
      for (const casca of cascas) casca.visible = brilho > 0;
    },
  };
}
