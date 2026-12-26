import { DirectionalLight, HemisphereLight, type Scene } from 'three';
import { LIGHTING } from '#configuracao/ambiente/luz-fixa';
import { LOOK } from '#configuracao/ambiente/visual-do-ceu-e-da-luz';

/** Só o sol faz sombra. */
export function addLights(
  scene: Scene,
  shadowMapSize: number = LIGHTING.shadowMapSize,
): { ambient: HemisphereLight; sun: DirectionalLight } {
  const ambient = new HemisphereLight(
    LIGHTING.skyColor,
    LIGHTING.groundColor,
    LIGHTING.ambientIntensity,
  );
  const sun = new DirectionalLight(LIGHTING.sunColor, LIGHTING.sunIntensity);
  const { x, y, z } = LIGHTING.sunPosition;
  sun.position.set(x, y, z);
  sun.castShadow = true;
  sun.shadow.mapSize.set(shadowMapSize, shadowMapSize);
  sun.shadow.bias = LOOK.shadow.bias;
  sun.shadow.normalBias = LOOK.shadow.normalBias;
  sun.shadow.radius = LOOK.shadow.radius;
  const half = LOOK.shadow.halfMeters;
  Object.assign(sun.shadow.camera, {
    left: -half,
    right: half,
    top: half,
    bottom: -half,
    near: LOOK.shadow.nearMeters,
    far: LOOK.shadow.farMeters,
  });
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(ambient, sun);
  return { ambient, sun };
}
