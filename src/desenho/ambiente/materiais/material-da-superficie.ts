import {
  Color,
  DataTexture,
  type MeshStandardMaterial,
  ShaderMaterial,
  type Texture,
  UniformsLib,
  UniformsUtils,
  Vector3,
  Vector4,
} from 'three';
import type { BakedLight } from '#desenho/ambiente/luz-gravada';
import { FRAGMENT, VERTEX } from '#desenho/ambiente/materiais/sombreador-da-luz';
import { getDetailTexture } from '#desenho/ambiente/materiais/textura-de-detalhe';
import { SLUDGE_UNIFORMS } from '#desenho/lodo/lodo';
import { REVIVAL_UNIFORMS } from '#desenho/praca/copas-que-voltam';

export interface Surface {
  material: ShaderMaterial;
  /** Segundos para o vento e altura da água para o molhado. */
  update(frameSeconds: number, waterMeters: number, sunDirection: Vector3): void;
  /** A sombra de contato do chão da região em que a pessoa está. */
  setFloor(baked: BakedLight): void;
  dispose(): void;
}

/** Para o material sem textura de cor ou de brilho: uma imagem branca de um pixel. */
function white(): DataTexture {
  const texture = new DataTexture(new Uint8Array([255, 255, 255, 255]), 1, 1);
  texture.needsUpdate = true;
  return texture;
}

function createUniforms(source: MeshStandardMaterial, baked: BakedLight | null) {
  const blank = white();
  const palette: Texture = source.map ?? blank;
  const glow: Texture = source.emissiveMap ?? blank;
  const emissive = new Color().copy(source.emissive).multiplyScalar(source.emissiveIntensity);
  return {
    owned: [blank],
    values: {
      uPalette: { value: palette },
      uGlow: { value: glow },
      uColor: { value: source.color.clone() },
      uEmissive: { value: emissive },
      uDetail: { value: getDetailTexture() },
      uFloor: { value: baked?.floor ?? blank },
      uFloorArea: { value: baked?.floorArea ?? new Vector4(0, 0, 1, 0) },
      uTime: { value: 0 },
      uWater: { value: 0 },
      uSun: { value: new Vector3(0, 1, 0) },
    },
  };
}

/** Um material só para o mundo todo: o detalhe nasce do número da cor. */
export function createSurface(source: MeshStandardMaterial, baked: BakedLight | null): Surface {
  const { owned, values } = createUniforms(source, baked);
  const material = new ShaderMaterial({
    name: source.name,
    side: source.side,
    lights: true,
    fog: true,
    clipping: true,
    defines: { DETAIL_FULL: '' },
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: UniformsUtils.merge([UniformsLib.lights, UniformsLib.fog]),
  });
  Object.assign(material.uniforms, values, SLUDGE_UNIFORMS, REVIVAL_UNIFORMS);
  // A cópia (a sujeira usa uma) continua lendo a água e o tempo daqui.
  material.clone = () => {
    const copy = ShaderMaterial.prototype.clone.call(material) as typeof material;
    Object.assign(copy.uniforms, values, SLUDGE_UNIFORMS, REVIVAL_UNIFORMS);
    return copy;
  };
  return {
    material,
    update(frameSeconds, waterMeters, sunDirection) {
      values.uTime.value += frameSeconds;
      values.uWater.value = waterMeters;
      values.uSun.value.copy(sunDirection);
    },
    setFloor(floor) {
      values.uFloor.value = floor.floor;
      values.uFloorArea.value.copy(floor.floorArea);
    },
    dispose() {
      for (const texture of owned) texture.dispose();
    },
  };
}
