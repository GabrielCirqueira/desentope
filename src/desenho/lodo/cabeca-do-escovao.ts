// A ferramenta de cada nível: a cabeça (alargada só na largura) e o cabo, tirados do modelo.
import { Box3, type Material, Mesh, type Object3D, type Scene, type ShaderMaterial } from 'three';
import {
  FERRAMENTAS_DO_CHAO,
  MODELOS_DO_CHAO,
  type TipoDaFerramentaDoChao,
} from '#configuracao/lodo/escovoes';
import type { AcervoDeModelos } from '#desenho/cena/modelos/carregador';
import { acrescentarAneisDaBarra } from '#desenho/ferramentas/comum/anel-de-nivel';
import { UNIFORMES_DAS_ABAS } from '#desenho/lodo/abas-do-escovao';
import { medirCaixa } from '#desenho/lodo/cabeca-na-tela';

export interface CabecaDoChao {
  cabeca: Object3D;
  /** As máquinas têm guidão fixo, sem cabo até a mão. */
  cabo: Object3D | null;
  /** Onde o cabo encaixa, no espaço da cabeça. */
  encaixe: Object3D['position'];
  /** Do meio até a ponta do modelo. */
  meiaLarguraEmMetros: number;
  /** O tamanho do modelo, sem o cabo. A frente é o lado -z. */
  caixa: Box3;
  /** Mostra o anel do marco deste nível. */
  definirNivel(nivel: number): void;
}

/** A mesma paleta, sem lodo nem detalhe de cenário: a ferramenta está na mão. */
function criarMaterialSegurado(marcas: Record<string, string>) {
  const segurado = new Map<Material, Material>();
  return (origem: Material): Material => {
    let copia = segurado.get(origem);
    if (!copia) {
      copia = origem.clone();
      const sombreador = copia as ShaderMaterial;
      sombreador.defines = { ...sombreador.defines, HELD: '', ...marcas };
      Object.assign(sombreador.uniforms, UNIFORMES_DAS_ABAS);
      segurado.set(origem, copia);
    }
    return copia;
  };
}

type Troca = ReturnType<typeof criarMaterialSegurado>;

function trocarMaterial(raiz: Object3D, segurado: Troca): void {
  raiz.traverse((filho) => {
    if (filho instanceof Mesh && !Array.isArray(filho.material))
      filho.material = segurado(filho.material);
  });
}

export function criarCabecasDoChao(
  cena: Scene,
  modelos: AcervoDeModelos,
): Map<TipoDaFerramentaDoChao, CabecaDoChao> {
  const comAbas = criarMaterialSegurado({ ABAS: '' });
  const semAbas = criarMaterialSegurado({});
  const montar = (tipo: TipoDaFerramentaDoChao): CabecaDoChao => {
    const raiz = modelos.pegarModelo(MODELOS_DO_CHAO[tipo].model).clone();
    const cabo = raiz.getObjectByName('handle') ?? null;
    const encaixe = cabo
      ? cabo.position.clone()
      : new Box3().setFromObject(raiz).getCenter(raiz.position.clone());
    cabo?.removeFromParent();
    if (cabo) trocarMaterial(cabo, semAbas);
    trocarMaterial(raiz, comAbas);
    const caixa = medirCaixa(raiz);
    raiz.visible = false;
    cena.add(raiz);
    if (cabo) {
      cabo.visible = false;
      cena.add(cabo);
    }
    const definirNivel = tipo === 'machine' ? acrescentarAneisDaBarra(raiz) : () => {};
    return {
      cabeca: raiz,
      cabo,
      encaixe,
      meiaLarguraEmMetros: Math.max(-caixa.min.x, caixa.max.x),
      caixa,
      definirNivel,
    };
  };
  const tipos = [...new Set(FERRAMENTAS_DO_CHAO.map((ferramenta) => ferramenta.tipo))];
  return new Map(tipos.map((tipo) => [tipo, montar(tipo)]));
}
