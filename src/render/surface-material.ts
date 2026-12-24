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
import type { BakedLight } from './baked-light';
import { createDetailTexture } from './detail-texture';
import { FRAGMENT, VERTEX } from './light-shader';

/** Quanto do detalhe o nível usa: a Mínima só fica com as placas do piso e as janelas. */
export type SurfaceDetail = 'basic' | 'full';

export interface Surface {
  material: ShaderMaterial;
  /** Segundos para o vento e altura da água para o molhado. */
  update(frameSeconds: number, waterMeters: number, sunDirection: Vector3): void;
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
  const detail = createDetailTexture();
  const palette: Texture = source.map ?? blank;
  const glow: Texture = source.emissiveMap ?? blank;
  const emissive = new Color().copy(source.emissive).multiplyScalar(source.emissiveIntensity);
  return {
    owned: [blank, detail],
    values: {
      uPalette: { value: palette },
      uGlow: { value: glow },
      uColor: { value: source.color.clone() },
      uEmissive: { value: emissive },
      uDetail: { value: detail },
      uFloor: { value: baked?.floor ?? blank },
      uFloorArea: { value: baked?.floorArea ?? new Vector4(0, 0, 1, 0) },
      uTime: { value: 0 },
      uWater: { value: 0 },
      uSun: { value: new Vector3(0, 1, 0) },
    },
  };
}

/** Um material só para o mundo todo: o detalhe nasce do número da cor. */
export function createSurface(
  source: MeshStandardMaterial,
  detail: SurfaceDetail,
  baked: BakedLight | null,
): Surface {
  const { owned, values } = createUniforms(source, baked);
  const material = new ShaderMaterial({
    name: source.name,
    side: source.side,
    lights: true,
    fog: true,
    defines: detail === 'full' ? { DETAIL_FULL: '' } : {},
    vertexShader: VERTEX,
    fragmentShader: FRAGMENT,
    uniforms: UniformsUtils.merge([UniformsLib.lights, UniformsLib.fog]),
  });
  Object.assign(material.uniforms, values);
  // A cópia (a sujeira usa uma) continua lendo a água e o tempo daqui.
  material.clone = () => {
    const copy = ShaderMaterial.prototype.clone.call(material) as typeof material;
    Object.assign(copy.uniforms, values);
    return copy;
  };
  return {
    material,
    update(frameSeconds, waterMeters, sunDirection) {
      values.uTime.value += frameSeconds;
      values.uWater.value = waterMeters;
      values.uSun.value.copy(sunDirection);
    },
    dispose() {
      for (const texture of owned) texture.dispose();
    },
  };
}
