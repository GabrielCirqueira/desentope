import type { LayerId } from './layers';
import type { SoundName } from './sounds';

/** Como cada material se comporta na puxada. Só visual e som: o ritmo vem das regras. */
export interface Material {
  particle: {
    color: number;
    /** Proporções do grão: achatado, comprido (gota) ou gordo (lama). */
    shape: readonly [number, number, number];
    gravityScale: number;
    /** Quanto o grão gira enquanto cai. */
    tumbleRadiansPerSecond: number;
  };
  flight: {
    seconds: number;
    arcMeters: number;
    /** Quanto a peça estica ao sair. */
    stretch: number;
    /** Voltas sobre si mesma durante o voo, em radianos. */
    spinRadians: number;
    /** Parte do voo em que a peça puxa e volta antes de sair, de 0 a 1. */
    hold: number;
    /** Quantos pulos até a mochila. */
    hops: number;
  };
  sound: SoundName;
  /** Som da peça soltando. */
  release: SoundName;
  /** Grão com brilho próprio (faísca). Não é uma luz de verdade. */
  glows?: boolean;
  /** Parte dos grãos usada: poeira grande pesa em placa fraca. */
  particleShare?: number;
  /** Estágios visíveis de rachadura da peça mirada antes de soltar. */
  crackStages?: number;
}

export const MATERIALS: Partial<Record<LayerId, Material>> = {
  leaves: {
    particle: { color: 0x9a8a2f, shape: [1, 0.3, 1], gravityScale: 1, tumbleRadiansPerSecond: 0 },
    flight: { seconds: 0.35, arcMeters: 0.9, stretch: 0.5, spinRadians: 4, hold: 0, hops: 1 },
    sound: 'pullLeaves',
    release: 'releaseLeaves',
  },
  bags: {
    particle: { color: 0x5b83b5, shape: [1, 0.3, 1], gravityScale: 1, tumbleRadiansPerSecond: 0 },
    flight: { seconds: 0.35, arcMeters: 0.9, stretch: 0.5, spinRadians: 4, hold: 0, hops: 1 },
    sound: 'pullBags',
    release: 'releaseBags',
  },
  bottles: {
    // Solta rápido, salta alto e gira.
    particle: {
      color: 0x9fd8e8,
      shape: [0.5, 1.3, 0.5],
      gravityScale: 1.3,
      tumbleRadiansPerSecond: 0,
    },
    flight: { seconds: 0.3, arcMeters: 1.3, stretch: 0.2, spinRadians: 12, hold: 0, hops: 1 },
    sound: 'pullBottles',
    release: 'releaseBottles',
  },
  mud: {
    // Estica mais, sai devagar e pinga.
    particle: {
      color: 0x5a4330,
      shape: [1.3, 1, 1.3],
      gravityScale: 1.8,
      tumbleRadiansPerSecond: 0,
    },
    flight: { seconds: 0.55, arcMeters: 0.5, stretch: 1.4, spinRadians: 1, hold: 0, hops: 1 },
    sound: 'pullMud',
    release: 'releaseMud',
  },
  wood: {
    // Racha seco e solta lascas compridas que giram.
    particle: {
      color: 0xb98a55,
      shape: [0.3, 0.3, 2.4],
      gravityScale: 1.1,
      tumbleRadiansPerSecond: 14,
    },
    flight: { seconds: 0.35, arcMeters: 1, stretch: 0.1, spinRadians: 8, hold: 0, hops: 1 },
    sound: 'pullWood',
    release: 'releaseWood',
  },
  tires: {
    // Estica, volta uma vez e só então sai, quicando.
    particle: { color: 0x2b2b2e, shape: [1, 1, 1], gravityScale: 1.4, tumbleRadiansPerSecond: 6 },
    flight: { seconds: 0.6, arcMeters: 0.8, stretch: 0.6, spinRadians: 5, hold: 0.35, hops: 2 },
    sound: 'pullTires',
    release: 'releaseTires',
  },
  metal: {
    // Faísca rápida e brilhante.
    particle: {
      color: 0xffc44d,
      shape: [0.25, 0.25, 1.6],
      gravityScale: 2,
      tumbleRadiansPerSecond: 20,
    },
    flight: { seconds: 0.3, arcMeters: 1.1, stretch: 0, spinRadians: 9, hold: 0, hops: 1 },
    sound: 'pullMetal',
    release: 'releaseMetal',
    glows: true,
  },
  concrete: {
    // Racha em três estágios e sai pesado, levantando poeira.
    particle: {
      color: 0xb8b4aa,
      shape: [1.5, 1.5, 1.5],
      gravityScale: 0.5,
      tumbleRadiansPerSecond: 3,
    },
    flight: { seconds: 0.5, arcMeters: 0.5, stretch: 0, spinRadians: 2, hold: 0.25, hops: 1 },
    sound: 'pullConcrete',
    release: 'releaseConcrete',
    particleShare: 0.6,
    crackStages: 3,
  },
};

export function getMaterial(id: string | undefined): Material {
  const material = MATERIALS[id as LayerId] ?? MATERIALS.leaves;
  if (!material) throw new Error('Sem material padrão');
  return material;
}

/** De 0 (inteira) até o último estágio antes de soltar. */
export function getCrackStage(material: Material, damageRatio: number): number {
  const stages = material.crackStages ?? 0;
  return Math.min(stages, Math.floor(damageRatio * (stages + 1)));
}
