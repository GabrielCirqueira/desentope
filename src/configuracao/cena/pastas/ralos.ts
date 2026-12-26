// Modelos cadastrados: ralos.

/** O bueiro e o tampão. Ficam em `public/models/clog/`. */
export const BUEIRO = [
  'drain',
  'pipe',
  'layer-1-leaves',
  'layer-2-bags',
  'final-plug',
  'layer-3-bottles',
  'layer-4-mud',
  'layer-5-wood',
  'layer-6-tires',
  'layer-7-metal',
  'layer-8-concrete',
] as const;

/** Ralos e entupimentos pequenos. Ficam em `public/models/drains/`. */
export const RALOS = ['clog-leaves', 'clog-trash', 'drain-gutter', 'drain-small'] as const;
