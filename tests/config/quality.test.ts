import { describe, expect, it } from 'vitest';
import { sanitizeSettings } from '../../src/app/settings-store';
import { QUALITY_LEVELS, QUALITY_PRESETS } from '../../src/config/quality';
import { SETTINGS } from '../../src/config/settings';
import { createSlowWatch } from '../../src/render/auto-quality';
import { isSoftwareRenderer } from '../../src/render/gpu-info';
import { lowerLevel, resolveLevel } from '../../src/render/quality-manager';

const run = (watch: ReturnType<typeof createSlowWatch>, fps: number, seconds: number) => {
  let said = false;
  for (let i = 0; i < seconds * fps; i++) said = watch.add(1 / fps) || said;
  return said;
};

describe('níveis de qualidade', () => {
  it('quanto mais alto o nível, mais pixels e nunca menos recursos', () => {
    const presets = QUALITY_LEVELS.map((level) => QUALITY_PRESETS[level]);
    for (let i = 1; i < presets.length; i++) {
      expect(presets[i]?.maxRenderPixels).toBeGreaterThanOrEqual(
        presets[i - 1]?.maxRenderPixels ?? 0,
      );
      expect(Number(presets[i]?.antialias)).toBeGreaterThanOrEqual(
        Number(presets[i - 1]?.antialias),
      );
      expect(Number(presets[i]?.shadows)).toBeGreaterThanOrEqual(Number(presets[i - 1]?.shadows));
    }
  });

  it('mínima e baixa não têm antialias nem sombra', () => {
    expect(QUALITY_PRESETS.minimum).toMatchObject({ antialias: false, shadows: false });
    expect(QUALITY_PRESETS.low).toMatchObject({ antialias: false, shadows: false });
  });

  it('opção da pessoa vale mais que a placa; no automático decide o nome da placa', () => {
    expect(resolveLevel('medium', true)).toBe('medium');
    expect(resolveLevel('auto', true)).toBe('minimum');
    expect(resolveLevel('auto', false)).toBe('high');
    expect(resolveLevel('lixo', false)).toBe('high');
  });

  it('reconhece desenho por software', () => {
    expect(
      isSoftwareRenderer(
        'ANGLE (Microsoft, Microsoft Basic Render Driver (0x0000008C) Direct3D11)',
      ),
    ).toBe(true);
    expect(isSoftwareRenderer('ANGLE (Google, Vulkan 1.3.0 (SwiftShader Device))')).toBe(true);
    expect(isSoftwareRenderer('llvmpipe (LLVM 15.0.7, 256 bits)')).toBe(true);
    expect(isSoftwareRenderer('ANGLE (AMD, AMD Radeon RX 7600 Direct3D11)')).toBe(false);
    expect(isSoftwareRenderer(null)).toBe(false);
  });

  it('o nível abaixo existe até a mínima', () => {
    expect(lowerLevel('high')).toBe('medium');
    expect(lowerLevel('low')).toBe('minimum');
    expect(lowerLevel('minimum')).toBeNull();
  });

  it('opção inválida volta ao automático', () => {
    expect(sanitizeSettings({ quality: 'ultra' }).quality).toBe(SETTINGS.quality.default);
    expect(sanitizeSettings({ quality: 'low' }).quality).toBe('low');
  });
});

describe('sugestão de baixar a qualidade', () => {
  it('quadros em dia nunca sugerem nada', () => {
    expect(run(createSlowWatch({ automatic: true }), 60, 40)).toBe(false);
    expect(run(createSlowWatch({ automatic: false }), 60, 40)).toBe(false);
  });

  it('no automático, 5 segundos lentos depois do aquecimento já sugerem', () => {
    expect(run(createSlowWatch({ automatic: true }), 20, 6)).toBe(false);
    expect(run(createSlowWatch({ automatic: true }), 20, 9)).toBe(true);
  });

  it('com nível escolhido, só sugere depois de 10 segundos lentos seguidos', () => {
    expect(run(createSlowWatch({ automatic: false }), 20, 10)).toBe(false);
    expect(run(createSlowWatch({ automatic: false }), 20, 14)).toBe(true);
  });

  it('lentidão curta no meio de quadros bons não conta', () => {
    const watch = createSlowWatch({ automatic: false });
    let said = false;
    for (let round = 0; round < 6; round++) {
      said = run(watch, 20, 5) || said;
      said = run(watch, 60, 5) || said;
    }
    expect(said).toBe(false);
  });

  it('pausa e quadro de duração zero não contam', () => {
    const watch = createSlowWatch({ automatic: true });
    let said = false;
    for (let i = 0; i < 2000; i++) said = watch.add(0) || watch.add(2) || said;
    expect(said).toBe(false);
  });

  it('só diz uma vez', () => {
    const watch = createSlowWatch({ automatic: true });
    expect(run(watch, 20, 9)).toBe(true);
    expect(run(watch, 20, 30)).toBe(false);
  });
});
