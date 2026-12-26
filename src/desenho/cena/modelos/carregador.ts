import { Mesh, type Object3D, type Vector3 } from 'three';
import { GLTFLoader } from 'three/addons/loaders/GLTFLoader.js';
import { MODELS, type ModelName } from '#configuracao/cena/modelos';
import type { ModelsDir } from '#configuracao/qualidade/niveis';
import type { RegionId } from '#configuracao/regioes/regioes';
import { type BakedLight, loadBakedLight, setOcclusion } from '#desenho/ambiente/luz-gravada';
import { createPalette } from '#desenho/ambiente/materiais/paleta';
import { getSlots, type Slot } from '#desenho/cena/modelos/pontos-de-encaixe';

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
  /** Se as peças pequenas fazem sombra (nível de qualidade). */
  readonly detailShadows: boolean;
  /** Só o que for pedido: cadastrar um modelo não faz o jogo carregar. */
  load(names: readonly ModelName[], onProgress: (ratio: number) => void): Promise<void>;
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
  /** A sombra de contato gravada da peça do mapa (versão leve) nesta posição da lista. */
  getItemLight(index: number, region?: RegionId): Uint8Array[];
  /** Carrega os modelos leves e a luz gravada de uma região; sem nada para fazer se já veio. */
  loadRegion(region: RegionId, names: readonly ModelName[]): Promise<void>;
  /** Põe a sombra do chão da região no lugar; a luz da praça é a de sempre. */
  useRegionFloor(region: RegionId): void;
  /** Vento, molhado e sol nas superfícies, uma vez por quadro. */
  updateSurfaces(frameSeconds: number, waterMeters: number, sunDirection: Vector3): void;
  dispose(): void;
}

/** Só uma pasta de modelos fica na memória: a do nível de qualidade. */
export function createModelStore(modelsDir: ModelsDir, detailShadows = true): ModelStore {
  const loader = new GLTFLoader();
  const palette = createPalette();
  const models = new Map<ModelName, Object3D>();
  const lights = new Map<ModelName, Object3D>();

  let baked: BakedLight | null = null;
  const regionBaked = new Map<RegionId, BakedLight>();
  let pending: Promise<BakedLight> | null = null;

  /** Põe no modelo o material comum e a sombra de contato gravada dele. */
  const prepare = async (root: Object3D, dir: ModelsDir, path: string): Promise<void> => {
    pending ??= loadBakedLight();
    baked = await pending;
    const light = baked.model(dir, path.replace(/\.glb$/, ''));
    let mesh = 0;
    root.traverse((object) => {
      if (object instanceof Mesh) setOcclusion(object.geometry, light[mesh++]);
    });
    palette.apply(root, baked);
  };

  const getModel = (name: ModelName): Object3D => {
    const model = models.get(name);
    if (!model) throw new Error(`Modelo não carregado: ${name}`);
    return model;
  };

  return {
    detailShadows,
    getModel,
    getSlots: (name) => getSlots(getModel(name)),
    getLightModel: (name) => lights.get(name) ?? getModel(name),
    getItemLight: (index, region = 'plaza') =>
      (region === 'plaza' ? baked : regionBaked.get(region))?.item(LIGHT_DIR, index) ?? [],
    async loadRegion(region, names) {
      if (region === 'plaza') return;
      // Nos níveis leves a pasta do nível já é a leve: carrega-se pelo caminho de sempre.
      const own = modelsDir === LIGHT_DIR;
      const missing = names.filter((name) => !(own ? models : lights).has(name));
      if (missing.length > 0) await (own ? this.load : this.loadLight)(missing, () => undefined);
      if (!regionBaked.has(region))
        regionBaked.set(region, await loadBakedLight(`light-${region}`));
    },
    useRegionFloor(region) {
      const floor = region === 'plaza' ? baked : regionBaked.get(region);
      if (floor) palette.setFloor(floor);
    },
    updateSurfaces: palette.update,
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
          await prepare(gltf.scene, LIGHT_DIR, path);
          lights.set(name, gltf.scene);
          done += 1;
          onProgress(done / entries.length);
        }),
      );
    },
    async load(names, onProgress) {
      const entries = MODELS.filter((entry) => names.includes(entry.name));
      let done = 0;
      await Promise.all(
        entries.map(async ({ name, path }) => {
          const url = modelUrl(modelsDir, path);
          const gltf = await loader.loadAsync(url).catch((error: unknown) => {
            throw new ModelLoadError(url, error);
          });
          await prepare(gltf.scene, modelsDir, path);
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
      baked?.floor.dispose();
      for (const light of regionBaked.values()) light.floor.dispose();
      regionBaked.clear();
    },
  };
}
