import { Color, type DirectionalLight, type Fog, type HemisphereLight, type Scene } from 'three';
import { MOMENTS, type Moment, WEATHER } from '../config/weather';

type ColorKey = 'skyColor' | 'groundColor' | 'sunColor' | 'waterColor';
type NumberKey = Exclude<keyof Moment, ColorKey | 'at'>;

export type Weather = Record<ColorKey, Color> & Record<NumberKey, number>;

const COLORS: readonly ColorKey[] = ['skyColor', 'groundColor', 'sunColor', 'waterColor'];
const NUMBERS: readonly NumberKey[] = [
  'ambientIntensity',
  'sunIntensity',
  'sunAzimuthDegrees',
  'sunElevationDegrees',
  'fogNearMeters',
  'fogFarMeters',
];

export function createWeather(): Weather {
  const weather = {} as Weather;
  for (const key of COLORS) weather[key] = new Color();
  for (const key of NUMBERS) weather[key] = 0;
  return weather;
}

const scratch = new Color();

/** Mistura os dois momentos vizinhos. As cores do three já são lineares. */
export function mixWeather(progress: number, out: Weather): Weather {
  let next = MOMENTS.findIndex((moment) => moment.at >= progress);
  if (next < 0) next = MOMENTS.length - 1;
  const to = MOMENTS[next] as Moment;
  const from = MOMENTS[next - 1] ?? to;
  const span = to.at - from.at;
  const amount = span > 0 ? Math.min(1, Math.max(0, (progress - from.at) / span)) : 1;
  for (const key of COLORS) out[key].set(from[key]).lerp(scratch.set(to[key]), amount);
  for (const key of NUMBERS) out[key] = from[key] + (to[key] - from[key]) * amount;
  return out;
}

export interface WeatherTargets {
  scene: Scene;
  ambient: HemisphereLight;
  sun: DirectionalLight;
  water: Color;
  refreshShadows(): void;
}

function applyColors(weather: Weather, { scene, ambient, sun, water }: WeatherTargets): void {
  (scene.background as Color).copy(weather.skyColor);
  const fog = scene.fog as Fog;
  fog.color.copy(weather.skyColor);
  fog.near = weather.fogNearMeters;
  fog.far = weather.fogFarMeters;
  ambient.color.copy(weather.skyColor);
  ambient.groundColor.copy(weather.groundColor);
  ambient.intensity = weather.ambientIntensity;
  sun.color.copy(weather.sunColor);
  sun.intensity = weather.sunIntensity;
  water.copy(weather.waterColor);
}

export function createWeatherView(targets: WeatherTargets) {
  const weather = createWeather();
  let wait = 0;
  let shadowAzimuth = Number.POSITIVE_INFINITY;
  let shadowElevation = 0;

  const moveSun = (): void => {
    const { sunAzimuthDegrees: azimuth, sunElevationDegrees: elevation } = weather;
    const moved = Math.max(
      Math.abs(azimuth - shadowAzimuth),
      Math.abs(elevation - shadowElevation),
    );
    if (moved <= WEATHER.shadowAngleDegrees) return;
    shadowAzimuth = azimuth;
    shadowElevation = elevation;
    const a = (azimuth * Math.PI) / 180;
    const e = (elevation * Math.PI) / 180;
    const flat = Math.cos(e) * WEATHER.sunDistanceMeters;
    targets.sun.position.set(
      Math.sin(a) * flat,
      Math.sin(e) * WEATHER.sunDistanceMeters,
      Math.cos(a) * flat,
    );
    targets.refreshShadows();
  };

  return {
    update(progress: number, dtSeconds: number): void {
      wait -= dtSeconds;
      if (wait > 0) return;
      wait = WEATHER.updateSeconds;
      applyColors(mixWeather(progress, weather), targets);
      moveSun();
    },
  };
}
