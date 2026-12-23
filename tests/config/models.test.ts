import { existsSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { LAYERS } from '../../src/config/layers';
import { MODELS } from '../../src/config/models';

const names = MODELS.map((entry) => entry.name);

describe('registro de modelos', () => {
  it('todo caminho registrado existe em public/', () => {
    expect(MODELS.filter((entry) => !existsSync(join('public/models', entry.path)))).toEqual([]);
  });

  it('não repete nomes e registra todos os arquivos', () => {
    expect(new Set(names).size).toBe(names.length);
    const files = readdirSync('public/models', { recursive: true, encoding: 'utf8' });
    expect(names).toHaveLength(files.filter((file) => file.endsWith('.glb')).length);
  });

  it('tem os 210 modelos, e o kit da praça vem num grupo à parte', () => {
    expect(MODELS).toHaveLength(210);
    const kit = MODELS.filter((entry) => entry.group === 'lote3');
    expect(kit).toHaveLength(126);
    const folders = new Set(kit.map((entry) => entry.path.split('/')[0]));
    expect([...folders].sort()).toEqual([
      'big',
      'dirt',
      'drains',
      'kit',
      'piles',
      'props',
      'tools',
      'trash',
    ]);
  });

  it('tem todos os modelos usados pelas camadas', () => {
    const used = LAYERS.flatMap((layer) => [layer.blockModel, ...layer.trashModels]);
    expect(used.filter((name) => !(names as string[]).includes(name))).toEqual([]);
  });
});
