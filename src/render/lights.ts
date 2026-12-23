import { DirectionalLight, HemisphereLight, type Scene } from 'three';
import { LIGHTING } from '../config/lighting';

/** Só o sol faz sombra. */
export function addLights(scene: Scene): { ambient: HemisphereLight; sun: DirectionalLight } {
  const ambient = new HemisphereLight(
    LIGHTING.skyColor,
    LIGHTING.groundColor,
    LIGHTING.ambientIntensity,
  );
  const sun = new DirectionalLight(LIGHTING.sunColor, LIGHTING.sunIntensity);
  const { x, y, z } = LIGHTING.sunPosition;
  sun.position.set(x, y, z);
  sun.castShadow = true;
  sun.shadow.mapSize.set(LIGHTING.shadowMapSize, LIGHTING.shadowMapSize);
  sun.shadow.bias = -0.0005;
  sun.shadow.normalBias = 0.03;
  const half = LIGHTING.shadowHalfMeters;
  Object.assign(sun.shadow.camera, {
    left: -half,
    right: half,
    top: half,
    bottom: -half,
    far: 120,
  });
  sun.shadow.camera.updateProjectionMatrix();
  scene.add(ambient, sun);
  return { ambient, sun };
}
