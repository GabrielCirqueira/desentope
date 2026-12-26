// Como cada material se comporta na tela e no som ao ser puxado.
import type { IdDoMaterial } from '#configuracao/lixo/resistencia';
import type { NomeDoSom } from '#configuracao/som/sons';

/** Como cada material se comporta na puxada. Só visual e som: o ritmo vem das regras. */
export interface Material {
  particula: {
    cor: number;
    /** Proporções do grão: achatado, comprido (gota) ou gordo (lama). */
    forma: readonly [number, number, number];
    escalaDaGravidade: number;
    /** Quanto o grão gira enquanto cai. */
    cambalhotaEmRadianosPorSegundo: number;
  };
  voo: {
    segundos: number;
    arcoEmMetros: number;
    /** Quanto a peça estica ao sair. */
    esticar: number;
    /** Voltas sobre si mesma durante o voo, em radianos. */
    rodopioEmRadianos: number;
    /** Parte do voo em que a peça puxa e volta antes de sair, de 0 a 1. */
    segurada: number;
    /** Quantos pulos até a mochila. */
    pulinhos: number;
  };
  som: NomeDoSom;
  /** Grão com brilho próprio (faísca). Não é uma luz de verdade. */
  brilhos?: boolean;
  /** Parte dos grãos usada: poeira grande pesa em placa fraca. */
  parteDaParticula?: number;
  /** Estágios visíveis de rachadura da peça mirada antes de soltar. */
  etapasDaRachadura?: number;
}

export const MATERIAIS: Partial<Record<IdDoMaterial, Material>> = {
  leaves: {
    particula: {
      cor: 0x9a8a2f,
      forma: [1, 0.3, 1],
      escalaDaGravidade: 1,
      cambalhotaEmRadianosPorSegundo: 0,
    },
    voo: {
      segundos: 0.35,
      arcoEmMetros: 0.9,
      esticar: 0.5,
      rodopioEmRadianos: 4,
      segurada: 0,
      pulinhos: 1,
    },
    som: 'pullLeaves',
  },
  bags: {
    particula: {
      cor: 0x5b83b5,
      forma: [1, 0.3, 1],
      escalaDaGravidade: 1,
      cambalhotaEmRadianosPorSegundo: 0,
    },
    voo: {
      segundos: 0.35,
      arcoEmMetros: 0.9,
      esticar: 0.5,
      rodopioEmRadianos: 4,
      segurada: 0,
      pulinhos: 1,
    },
    som: 'pullBags',
  },
  bottles: {
    // Solta rápido, salta alto e gira.
    particula: {
      cor: 0x9fd8e8,
      forma: [0.5, 1.3, 0.5],
      escalaDaGravidade: 1.3,
      cambalhotaEmRadianosPorSegundo: 0,
    },
    voo: {
      segundos: 0.3,
      arcoEmMetros: 1.3,
      esticar: 0.2,
      rodopioEmRadianos: 12,
      segurada: 0,
      pulinhos: 1,
    },
    som: 'pullBottles',
  },
  mud: {
    // Estica mais, sai devagar e pinga.
    particula: {
      cor: 0x5a4330,
      forma: [1.3, 1, 1.3],
      escalaDaGravidade: 1.8,
      cambalhotaEmRadianosPorSegundo: 0,
    },
    voo: {
      segundos: 0.55,
      arcoEmMetros: 0.5,
      esticar: 1.4,
      rodopioEmRadianos: 1,
      segurada: 0,
      pulinhos: 1,
    },
    som: 'pullMud',
  },
  wood: {
    // Racha seco e solta lascas compridas que giram.
    particula: {
      cor: 0xb98a55,
      forma: [0.3, 0.3, 2.4],
      escalaDaGravidade: 1.1,
      cambalhotaEmRadianosPorSegundo: 14,
    },
    voo: {
      segundos: 0.35,
      arcoEmMetros: 1,
      esticar: 0.1,
      rodopioEmRadianos: 8,
      segurada: 0,
      pulinhos: 1,
    },
    som: 'pullWood',
  },
  tires: {
    // Estica, volta uma vez e só então sai, quicando.
    particula: {
      cor: 0x2b2b2e,
      forma: [1, 1, 1],
      escalaDaGravidade: 1.4,
      cambalhotaEmRadianosPorSegundo: 6,
    },
    voo: {
      segundos: 0.6,
      arcoEmMetros: 0.8,
      esticar: 0.6,
      rodopioEmRadianos: 5,
      segurada: 0.35,
      pulinhos: 2,
    },
    som: 'pullTires',
  },
  metal: {
    // Faísca rápida e brilhante.
    particula: {
      cor: 0xffc44d,
      forma: [0.25, 0.25, 1.6],
      escalaDaGravidade: 2,
      cambalhotaEmRadianosPorSegundo: 20,
    },
    voo: {
      segundos: 0.3,
      arcoEmMetros: 1.1,
      esticar: 0,
      rodopioEmRadianos: 9,
      segurada: 0,
      pulinhos: 1,
    },
    som: 'pullMetal',
    brilhos: true,
  },
  concrete: {
    // Racha em três estágios e sai pesado, levantando poeira.
    particula: {
      cor: 0xb8b4aa,
      forma: [1.5, 1.5, 1.5],
      escalaDaGravidade: 0.5,
      cambalhotaEmRadianosPorSegundo: 3,
    },
    voo: {
      segundos: 0.5,
      arcoEmMetros: 0.5,
      esticar: 0,
      rodopioEmRadianos: 2,
      segurada: 0.25,
      pulinhos: 1,
    },
    som: 'pullConcrete',
    parteDaParticula: 0.6,
    etapasDaRachadura: 3,
  },
};

export function pegarMaterial(id: string | undefined): Material {
  const material = MATERIAIS[id as IdDoMaterial] ?? MATERIAIS.leaves;
  if (!material) throw new Error('Sem material padrão');
  return material;
}

/** De 0 (inteira) até o último estágio antes de soltar. */
export function pegarEtapaDaRachadura(material: Material, proporcaoDoDano: number): number {
  const etapas = material.etapasDaRachadura ?? 0;
  return Math.min(etapas, Math.floor(proporcaoDoDano * (etapas + 1)));
}
