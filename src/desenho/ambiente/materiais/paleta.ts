// A paleta de cores, dividida por todos os modelos.
import {
  type DataArrayTexture,
  type Material,
  Mesh,
  MeshLambertMaterial,
  MeshStandardMaterial,
  NearestFilter,
  type Object3D,
  type Texture,
  Vector3,
  Vector4,
} from 'three';
import type { LuzGravada } from '#desenho/ambiente/luz-gravada';
import {
  criarSuperficie,
  type Superficie,
} from '#desenho/ambiente/materiais/material-da-superficie';

// Cada arquivo traz uma cópia da paleta. Fica a primeira; as demais são liberadas.
/** A sombra gravada do chão e a direção do sol, para o manto de lama usar a mesma luz do piso. */
const criarLuzDoChao = () => ({
  uFloor: { value: null as Texture | null },
  uFloorArea: { value: new Vector4(0, 0, 1, 0) },
  uSun: { value: new Vector3(0, 1, 0) },
});

export interface Paleta {
  readonly luzDoChao: ReturnType<typeof criarLuzDoChao>;
  /** `textura` é a do Ultra; nos outros níveis, nula. */
  aplicar(modelo: Object3D, gravado: LuzGravada, textura: DataArrayTexture | null): void;
  /** Vento, molhado e luz do sol nas superfícies. */
  atualizar(quadroEmSegundos: number, aguaEmMetros: number, direcaoDoSol: Vector3): void;
  /** Troca a sombra de contato do chão de todas as superfícies. */
  definirChao(gravado: LuzGravada): void;
  dispose(): void;
}

function texturasDe(material: MeshStandardMaterial): Texture[] {
  const mapas = [material.map, material.roughnessMap, material.metalnessMap, material.emissiveMap];
  return [...new Set(mapas.filter((mapa) => mapa !== null))];
}

function preparar(material: MeshStandardMaterial): void {
  for (const textura of texturasDe(material)) {
    // Sem isto, as cores vazam entre os quadradinhos da paleta.
    textura.magFilter = NearestFilter;
    textura.minFilter = NearestFilter;
    textura.generateMipmaps = false;
    textura.needsUpdate = true;
  }
}

function descartar(material: MeshStandardMaterial, manter: MeshStandardMaterial): void {
  const mantido = new Set(texturasDe(manter));
  for (const textura of texturasDe(material)) {
    if (mantido.has(textura)) continue;
    textura.dispose();
    if (textura.image instanceof ImageBitmap) textura.image.close();
  }
  material.dispose();
}

/** Cores chapadas não precisam do material realista, que custa bem mais por pixel. */
function simplificar(origem: MeshStandardMaterial): MeshLambertMaterial {
  const { name: nome, color: cor, map: mapa, emissive, emissiveMap, emissiveIntensity } = origem;
  const {
    side: lado,
    transparent: transparente,
    opacity: opacidade,
    vertexColors,
    flatShading,
  } = origem;
  return new MeshLambertMaterial({
    ...{ name: nome, color: cor, map: mapa, emissive, emissiveMap, emissiveIntensity },
    ...{ side: lado, transparent: transparente, opacity: opacidade, vertexColors, flatShading },
  });
}

/** Quem não tem cor nas pontas sairia preto no material de quem tem: cada um usa o seu. */
const chaveDoMaterial = ({ name: nome, vertexColors }: MeshStandardMaterial): string =>
  (nome === 'glass' ? 'glass' : 'palette') + (vertexColors ? '-detalhado' : '');

export function criarPaleta(): Paleta {
  const compartilhado = new Map<string, { origem: MeshStandardMaterial; simples: Material }>();
  const superficies: Superficie[] = [];
  const luzDoChao = criarLuzDoChao();
  const guardarChao = ({ floor, areaDoChao }: LuzGravada): void => {
    luzDoChao.uFloor.value = floor;
    luzDoChao.uFloorArea.value.copy(areaDoChao);
  };

  const escolher = (
    material: Material,
    gravado: LuzGravada,
    textura: DataArrayTexture | null,
  ): Material => {
    if (!(material instanceof MeshStandardMaterial)) return material;
    const vidro = material.name === 'glass';
    const chave = chaveDoMaterial(material);
    const atual = compartilhado.get(chave);
    if (!atual) {
      preparar(material);
      // O vidro fica no material simples; o resto da paleta ganha o detalhe das superfícies.
      const superficie = vidro ? null : criarSuperficie(material, gravado, textura);
      if (superficie) superficies.push(superficie);
      const simples = superficie?.material ?? simplificar(material);
      compartilhado.set(chave, { origem: material, simples });
      return simples;
    }
    if (atual.origem !== material) descartar(material, atual.origem);
    return atual.simples;
  };

  return {
    luzDoChao,
    atualizar(quadroEmSegundos, aguaEmMetros, direcaoDoSol) {
      luzDoChao.uSun.value.copy(direcaoDoSol);
      for (const superficie of superficies)
        superficie.atualizar(quadroEmSegundos, aguaEmMetros, direcaoDoSol);
    },
    definirChao(gravado) {
      guardarChao(gravado);
      for (const superficie of superficies) superficie.definirChao(gravado);
    },
    aplicar(modelo, gravado, textura) {
      if (!luzDoChao.uFloor.value) guardarChao(gravado);
      modelo.traverse((objeto) => {
        if (objeto instanceof Mesh && !Array.isArray(objeto.material)) {
          objeto.material = escolher(objeto.material, gravado, textura);
        }
      });
    },
    dispose() {
      for (const { origem, simples } of compartilhado.values()) {
        for (const textura of texturasDe(origem)) textura.dispose();
        origem.dispose();
        simples.dispose();
      }
      compartilhado.clear();
      for (const superficie of superficies) superficie.dispose();
      superficies.length = 0;
    },
  };
}
