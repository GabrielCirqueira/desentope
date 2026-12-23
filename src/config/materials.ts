import type { LayerId } from './layers';
import type { SoundName } from './sounds';

/** Como cada material se comporta na puxada. Só visual e som: o ritmo vem das regras. */
export interface Material {
  particle: {
    color: number;
    /** Proporções do grão: achatado, comprido (gota) ou gordo (lama). */
    shape: readonly [number, number, number];
    gravityScale: number;
  };
  flight: {
    seconds: number;
    arcMeters: number;
    /** Quanto a peça estica ao sair. */
    stretch: number;
    /** Voltas sobre si mesma durante o voo, em radianos. */
    spinRadians: number;
  };
  sound: SoundName;
}

export const MATERIALS: Partial<Record<LayerId, Material>> = {
  leaves: {
    particle: { color: 0x9a8a2f, shape: [1, 0.3, 1], gravityScale: 1 },
    flight: { seconds: 0.35, arcMeters: 0.9, stretch: 0.5, spinRadians: 4 },
    sound: 'pullLeaves',
  },
  bags: {
    particle: { color: 0x5b83b5, shape: [1, 0.3, 1], gravityScale: 1 },
    flight: { seconds: 0.35, arcMeters: 0.9, stretch: 0.5, spinRadians: 4 },
    sound: 'pullBags',
  },
  bottles: {
    // Solta rápido, salta alto e gira.
    particle: { color: 0x9fd8e8, shape: [0.5, 1.3, 0.5], gravityScale: 1.3 },
    flight: { seconds: 0.3, arcMeters: 1.3, stretch: 0.2, spinRadians: 12 },
    sound: 'pullBottles',
  },
  mud: {
    // Estica mais, sai devagar e pinga.
    particle: { color: 0x5a4330, shape: [1.3, 1, 1.3], gravityScale: 1.8 },
    flight: { seconds: 0.55, arcMeters: 0.5, stretch: 1.4, spinRadians: 1 },
    sound: 'pullMud',
  },
};

export function getMaterial(id: string | undefined): Material {
  const material = MATERIALS[id as LayerId] ?? MATERIALS.leaves;
  if (!material) throw new Error('Sem material padrão');
  return material;
}
