import { Color } from 'three';
import { describe, expect, it } from 'vitest';
import { MOMENTS } from '../../src/config/weather';
import { createWeather, mixWeather } from '../../src/render/weather';

describe('clima', () => {
  it.each(MOMENTS.map((moment) => [moment.at, moment] as const))('em %s é o momento', (at, m) => {
    const weather = mixWeather(at, createWeather());
    expect(weather.sunIntensity).toBeCloseTo(m.sunIntensity);
    expect(weather.skyColor.getHex()).toBe(m.skyColor);
  });

  it('no meio de cada passagem fica entre os dois, em cor linear', () => {
    for (const [index, to] of MOMENTS.entries()) {
      const from = MOMENTS[index - 1];
      if (!from) continue;
      const weather = mixWeather((from.at + to.at) / 2, createWeather());
      expect(weather.sunElevationDegrees).toBeCloseTo(
        (from.sunElevationDegrees + to.sunElevationDegrees) / 2,
      );
      const middle = new Color(from.skyColor).lerp(new Color(to.skyColor), 0.5);
      expect(weather.skyColor.r).toBeCloseTo(middle.r);
    }
  });

  it('antes do primeiro e depois do último não passa do limite', () => {
    expect(mixWeather(0, createWeather()).skyColor.getHex()).toBe(MOMENTS[0]?.skyColor);
    expect(mixWeather(2, createWeather()).skyColor.getHex()).toBe(MOMENTS.at(-1)?.skyColor);
  });
});
