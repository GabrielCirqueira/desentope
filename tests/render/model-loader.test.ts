import { BufferGeometry, Group, Mesh, MeshStandardMaterial } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MODELS } from '../../src/config/models';
import { QUALITY_LEVELS, QUALITY_PRESETS } from '../../src/config/quality';
import { createModelStore, modelUrl } from '../../src/render/model-loader';

afterEach(() => vi.restoreAllMocks());

describe('pasta de modelos por nível', () => {
  it('mínima e baixa usam os leves; média e alta, os originais', () => {
    const dirs = QUALITY_LEVELS.map((level) => QUALITY_PRESETS[level].modelsDir);
    expect(dirs).toEqual(['models-light', 'models-light', 'models', 'models']);
  });

  it('o endereço junta a pasta do nível com o caminho do registro', () => {
    expect(modelUrl('models-light', 'scenery/car.glb')).toBe('models-light/scenery/car.glb');
    expect(MODELS.every((entry) => !entry.path.startsWith('models'))).toBe(true);
  });
});

describe('carregar e liberar modelos', () => {
  it('só pede os arquivos da pasta escolhida', async () => {
    const asked: string[] = [];
    vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockImplementation(async (url: string) => {
      asked.push(url);
      return { scene: new Group() } as never;
    });
    const store = createModelStore('models-light');
    await store.load('lote1', () => undefined);
    expect(asked.length).toBeGreaterThan(0);
    expect(asked.every((url) => url.startsWith('models-light/'))).toBe(true);
    store.dispose();
  });

  it('20 ciclos de carregar e liberar não deixam geometria nem modelo para trás', async () => {
    const geometries: BufferGeometry[] = [];
    const disposed = vi.spyOn(BufferGeometry.prototype, 'dispose');
    vi.spyOn(GLTFLoader.prototype, 'loadAsync').mockImplementation(async () => {
      const geometry = new BufferGeometry();
      geometries.push(geometry);
      const scene = new Group();
      scene.add(new Mesh(geometry, new MeshStandardMaterial()));
      return { scene } as never;
    });
    for (let cycle = 0; cycle < 20; cycle++) {
      const store = createModelStore(cycle % 2 === 0 ? 'models' : 'models-light');
      await store.load('lote1', () => undefined);
      store.dispose();
      expect(() => store.getModel('car')).toThrow();
    }
    expect(geometries.length).toBeGreaterThan(20);
    // Toda geometria criada foi liberada: nada fica preso quando a pasta troca.
    expect(disposed).toHaveBeenCalledTimes(geometries.length);
  });
});
