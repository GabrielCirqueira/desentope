import { Color, Fog, type Scene } from 'three';
import { LIGHTING } from '../config/lighting';

export function addSky(scene: Scene): void {
  scene.background = new Color(LIGHTING.skyColor);
  scene.fog = new Fog(LIGHTING.skyColor, LIGHTING.fogNearMeters, LIGHTING.fogFarMeters);
}
