// Os modelos que o jogo carrega, num lugar só: a abertura os pede daqui, e a montagem da versão
// final leva só estes (F49).
import { FLOOR_MODELS } from '../config/floor-tools';
import { LAYERS } from '../config/layers';
import { MODELS, type ModelName } from '../config/models';
import { TRACKS } from '../config/music';
import { QUALITY_PRESETS } from '../config/quality';
import { REGION_IDS } from '../config/regions';
import { SOUNDS } from '../config/sounds';
import {
  getDetailedTargetModels,
  getLayerModels,
  getPlazaModels,
  getRareModels,
  getTargetModels,
  getToolModels,
} from '../render/layer-assets';
import { getRegionModels } from '../render/region-view';
import { getReopeningModels } from '../render/reopening-view';

/** As ferramentas de chão e o placar. */
const getFloorModels = (): ModelName[] => [
  ...Object.values(FLOOR_MODELS).map((entry) => entry.model),
  'scoreboard',
  'fountain',
];

/** Os que vêm da pasta do nível de qualidade. */
export const mainModels = (): ModelName[] => [
  ...getLayerModels(LAYERS.length),
  ...getToolModels(),
  ...getRareModels(),
  ...getTargetModels(),
  ...getFloorModels(),
];

/**
 * Os que vêm sempre da pasta leve: o mapa da praça só existe nela (a versão normal dele nunca é
 * desenhada), e os alvos a usam de longe.
 */
export const lightModels = (): ModelName[] => [
  ...getDetailedTargetModels(),
  ...getPlazaModels(),
  ...getReopeningModels(),
];

/** Todo modelo e todo som da versão final, pelo caminho dentro de `public/`. */
export function usedFiles(): string[] {
  const paths = (folder: string, names: readonly ModelName[]): string[] =>
    MODELS.filter(({ name }) => names.includes(name)).map(({ path }) => `${folder}/${path}`);
  const regions = REGION_IDS.flatMap((id) => (id === 'plaza' ? [] : getRegionModels(id)));
  const folders = Object.values(QUALITY_PRESETS).map((preset) => preset.modelsDir);
  const files = [
    ...folders.flatMap((folder) => paths(folder, mainModels())),
    ...paths('models-light', [...lightModels(), ...regions]),
    ...Object.values(SOUNDS).flatMap((sound) => sound.files),
    ...Object.values(TRACKS).map((track) => track.file),
  ];
  return [...new Set(files)].sort();
}
