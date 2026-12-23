// Registro de todos os modelos. O resto do código usa o nome, nunca o caminho.
export type LoadGroup = 'lote1' | 'lote2';

const FOLDERS = {
  lote1: {
    clog: ['drain', 'pipe', 'layer-1-leaves', 'layer-2-bags'],
    trash: ['leaf-wide', 'leaf-thin', 'twig-leaves', 'bag-black', 'bag-white', 'bag-torn'],
    tools: ['hand', 'shovel'],
    scenery: [
      'plaza-floor',
      'sidewalk',
      'platform',
      'lamp-post',
      'tree',
      'planter',
      'newsstand',
      'car',
      'bench',
      'bicycle',
      'cone',
      'trash-bin',
      'vacuum-truck',
      'building-a',
      'building-b',
      'building-c',
    ],
    stations: ['dumpster', 'shop'],
  },
  lote2: {
    clog: [
      'final-plug',
      'layer-3-bottles',
      'layer-4-mud',
      'layer-5-wood',
      'layer-6-tires',
      'layer-7-metal',
      'layer-8-concrete',
    ],
    trash: [
      'bottle',
      'bottle-crushed',
      'can',
      'jug',
      'mud-small',
      'mud-big',
      'mud-slab',
      'plank',
      'crate-broken',
      'log',
      'tire-car',
      'tire-motorcycle',
      'metal-pipe',
      'metal-sheet',
      'gear',
      'hubcap',
      'concrete-block',
      'concrete-rebar',
      'stone',
    ],
    tools: ['hook', 'hose', 'suction'],
    stations: ['shelf'],
    rares: [
      'clover',
      'nest',
      'kite',
      'wallet',
      'umbrella',
      'flip-flop',
      'message-bottle',
      'glasses',
      'old-phone',
      'watch',
      'old-coin',
      'rubber-duck',
      'guitar',
      'paddle',
      'beach-chair',
      'helmet',
      'skateboard',
      'soccer-ball',
      'trophy',
      'golden-bicycle',
      'safe',
      'garden-gnome',
      'statue',
      'fossil',
    ],
  },
} as const satisfies Record<LoadGroup, Record<string, readonly string[]>>;

type NamesIn<Group> = Group extends unknown
  ? {
      [Folder in keyof Group]: Group[Folder] extends readonly (infer Name)[] ? Name : never;
    }[keyof Group]
  : never;
export type ModelName = NamesIn<(typeof FOLDERS)['lote1']> | NamesIn<(typeof FOLDERS)['lote2']>;

export interface ModelEntry {
  name: ModelName;
  path: string;
  group: LoadGroup;
}

function listGroup(group: LoadGroup): ModelEntry[] {
  return Object.entries(FOLDERS[group]).flatMap(([folder, names]) =>
    (names as readonly ModelName[]).map((name) => ({
      name,
      /** Sem a pasta base: quem carrega junta com a pasta do nível de qualidade. */
      path: `${folder}/${name}.glb`,
      group,
    })),
  );
}

export const MODELS: readonly ModelEntry[] = [...listGroup('lote1'), ...listGroup('lote2')];
