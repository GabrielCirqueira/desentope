// O material que quase tudo na praça usa.
import {
  Color,
  type DataArrayTexture,
  DataTexture,
  type MeshStandardMaterial,
  ShaderMaterial,
  type Texture,
  UniformsLib,
  UniformsUtils,
  Vector3,
  Vector4,
} from 'three';
import type { LuzGravada } from '#desenho/ambiente/luz-gravada';
import { UNIFORMES_DO_ESTILO } from '#desenho/ambiente/materiais/luz-em-faixas';
import { FRAGMENTO } from '#desenho/ambiente/materiais/sombreador-da-luz';
import { pegarTexturaDoDetalhe } from '#desenho/ambiente/materiais/textura-de-detalhe';
import { VERTICE } from '#desenho/ambiente/materiais/vertice-da-superficie';
import { UNIFORMES_DO_LODO } from '#desenho/lodo/lama/leitura-da-lama';
import { UNIFORMES_DA_REABERTURA } from '#desenho/praca/copas-que-voltam';

export interface Superficie {
  material: ShaderMaterial;
  /** Segundos para o vento e altura da água para o molhado. */
  atualizar(quadroEmSegundos: number, aguaEmMetros: number, direcaoDoSol: Vector3): void;
  /** A sombra de contato do chão da região em que a pessoa está. */
  definirChao(gravado: LuzGravada): void;
  dispose(): void;
}

/** Para o material sem textura de cor ou de brilho: uma imagem branca de um pixel. */
function branco(): DataTexture {
  const textura = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  textura.needsUpdate = true;
  return textura;
}

function criarUniformes(origem: MeshStandardMaterial, gravado: LuzGravada | null) {
  const vazio = branco();
  const paleta: Texture = origem.map ?? vazio;
  const brilho: Texture = origem.emissiveMap ?? vazio;
  const emissive = new Color().copy(origem.emissive).multiplyScalar(origem.emissiveIntensity);
  return {
    possuido: [vazio],
    valores: {
      uPalette: { value: paleta },
      uGlow: { value: brilho },
      uColor: { value: origem.color.clone() },
      uEmissive: { value: emissive },
      uDetail: { value: pegarTexturaDoDetalhe() },
      uFloor: { value: gravado?.floor ?? vazio },
      uFloorArea: { value: gravado?.areaDoChao ?? new Vector4(0, 0, 1, 0) },
      uTime: { value: 0 },
      uWater: { value: 0 },
      uSun: { value: new Vector3(0, 1, 0) },
    },
  };
}

/** Um material só para o mundo todo: o detalhe nasce do número da cor. */
export function criarSuperficie(
  origem: MeshStandardMaterial,
  gravado: LuzGravada | null,
  textura: DataArrayTexture | null,
): Superficie {
  const { possuido, valores } = criarUniformes(origem, gravado);
  const material = new ShaderMaterial({
    name: origem.name,
    side: origem.side,
    vertexColors: origem.vertexColors,
    lights: true,
    fog: true,
    clipping: true,
    defines: textura ? { DETAIL_FULL: '', COM_DETALHE: '' } : { DETAIL_FULL: '' },
    vertexShader: VERTICE,
    fragmentShader: FRAGMENTO,
    uniforms: UniformsUtils.merge([UniformsLib.lights, UniformsLib.fog]),
  });
  const comuns = {
    ...valores,
    ...(textura ? { uUltra: { value: textura } } : {}),
    ...UNIFORMES_DO_LODO,
    ...UNIFORMES_DA_REABERTURA,
    ...UNIFORMES_DO_ESTILO,
  };
  Object.assign(material.uniforms, comuns);
  // A cópia (a sujeira usa uma) continua lendo a água e o tempo daqui.
  material.clone = () => {
    const copia = ShaderMaterial.prototype.clone.call(material) as typeof material;
    Object.assign(copia.uniforms, comuns);
    return copia;
  };
  return {
    material,
    atualizar(quadroEmSegundos, aguaEmMetros, direcaoDoSol) {
      valores.uTime.value += quadroEmSegundos;
      valores.uWater.value = aguaEmMetros;
      valores.uSun.value.copy(direcaoDoSol);
    },
    definirChao(chao) {
      valores.uFloor.value = chao.floor;
      valores.uFloorArea.value.copy(chao.areaDoChao);
    },
    dispose() {
      for (const textura of possuido) textura.dispose();
    },
  };
}
