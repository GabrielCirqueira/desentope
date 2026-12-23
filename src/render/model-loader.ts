import { Mesh, type Object3D } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { type LoadGroup, MODELS, type ModelName } from '../config/models';
import type { ModelsDir } from '../config/quality';
import { createPalette } from './palette';
import { getSlots, type Slot } from './slots';

/** O único lugar que junta a pasta do nível de qualidade com o caminho do modelo. */
export function modelUrl(modelsDir: ModelsDir, path: string): string {
  return `${modelsDir}/${path}`;
}

const LIGHT_DIR: ModelsDir = 'models-light';

export class ModelLoadError extends Error {
  constructor(
    readonly file: string,
    cause: unknown,
  ) {
    super(`Falha ao carregar ${file}`, { cause });
  }
}

export interface ModelStore {
  load(
    group: LoadGroup,
    onProgress: (ratio: number) => void,
    extra?: readonly ModelName[],
  ): Promise<void>;
  /** O original. Quem precisa de cópia usa `clone()`, que divide a geometria. */
  getModel(name: ModelName): Object3D;
  getSlots(name: ModelName): Map<string, Slot>;
  /**
   * Carrega também a versão leve de alguns modelos, para os níveis médio e alto usarem o leve
   * de longe. Nos níveis leves a pasta já é a leve e nada se carrega.
   */
  loadLight(names: readonly ModelName[], onProgress: (ratio: number) => void): Promise<void>;
  /** A versão leve; se não foi carregada, a do nível. */
  getLightModel(name: ModelName): Object3D;
  dispose(): void;
}

/** Só uma pasta de modelos fica na memória: a do nível de qualidade. */
export function createModelStore(modelsDir: ModelsDir): ModelStore {
  const loader = new GLTFLoader();
  const palette = createPalette();
  const models = new Map<ModelName, Object3D>();
  const lights = new Map<ModelName, Object3D>();

  const getModel = (name: ModelName): Object3D => {
    const model = models.get(name);
    if (!model) throw new Error(`Modelo não carregado: ${name}`);
    return model;
  };

  return {
    getModel,
    getSlots: (name) => getSlots(getModel(name)),
    getLightModel: (name) => lights.get(name) ?? getModel(name),
    async loadLight(names, onProgress) {
      if (modelsDir === LIGHT_DIR) return;
      const entries = MODELS.filter((entry) => names.includes(entry.name));
      let done = 0;
      await Promise.all(
        entries.map(async ({ name, path }) => {
          const url = modelUrl(LIGHT_DIR, path);
          const gltf = await loader.loadAsync(url).catch((error: unknown) => {
            throw new ModelLoadError(url, error);
          });
          palette.apply(gltf.scene);
          lights.set(name, gltf.scene);
          done += 1;
          onProgress(done / entries.length);
        }),
      );
    },
    async load(group, onProgress, extra = []) {
      const entries = MODELS.filter((entry) => entry.group === group || extra.includes(entry.name));
      let done = 0;
      await Promise.all(
        entries.map(async ({ name, path }) => {
          const url = modelUrl(modelsDir, path);
          const gltf = await loader.loadAsync(url).catch((error: unknown) => {
            throw new ModelLoadError(url, error);
          });
          palette.apply(gltf.scene);
          models.set(name, gltf.scene);
          done += 1;
          onProgress(done / entries.length);
        }),
      );
    },
    dispose() {
      for (const model of [...models.values(), ...lights.values()]) {
        model.traverse((object) => {
          if (object instanceof Mesh) object.geometry.dispose();
        });
      }
      models.clear();
      lights.clear();
      palette.dispose();
    },
  };
}
