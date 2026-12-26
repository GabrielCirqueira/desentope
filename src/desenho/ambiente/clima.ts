import { Color, type DirectionalLight, type Fog, type HemisphereLight, type Scene } from 'three';
import { MOMENTS, type Moment, WEATHER } from '#configuracao/ambiente/clima';
import type { SkyView } from '#desenho/ambiente/ceu/ceu';

type ColorKey =
  'skyTopColor' | 'skyColor' | 'horizonColor' | 'groundColor' | 'sunColor' | 'waterColor';
type NumberKey = Exclude<keyof Moment, ColorKey | 'at'>;

export type Weather = Record<ColorKey, Color> & Record<NumberKey, number>;

const COLORS: readonly ColorKey[] = [
  'skyTopColor',
  'skyColor',
  'horizonColor',
  'groundColor',
  'sunColor',
  'waterColor',
];
const NUMBERS: readonly NumberKey[] = [
  'ambientIntensity',
  'sunIntensity',
  'sunAzimuthDegrees',
  'sunElevationDegrees',
  'fogNearMeters',
  'fogFarMeters',
  'cloudCover',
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
  sky: SkyView;
  ambient: HemisphereLight;
  sun: DirectionalLight;
  water: Color;
  refreshShadows(): void;
}

function applyColors(weather: Weather, { scene, sky, ambient, sun, water }: WeatherTargets): void {
  (scene.background as Color).copy(weather.horizonColor);
  sky.top.copy(weather.skyTopColor);
  sky.mid.copy(weather.skyColor);
  sky.horizon.copy(weather.horizonColor);
  sky.setCover(weather.cloudCover);
  const fog = scene.fog as Fog;
  fog.color.copy(weather.horizonColor);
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
    targets.sky.sunDirection.copy(targets.sun.position).normalize();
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
