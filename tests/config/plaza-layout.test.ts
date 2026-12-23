import { describe, expect, it } from 'vitest';
import { SLOTTED_PROPS } from '../../src/config/plaza-layout';
import { readNodes } from '../helpers/glb';

describe('montagem da praça', () => {
  it('todo encaixe usado existe no modelo', () => {
    const missing = SLOTTED_PROPS.filter(
      (prop) => !readNodes(prop.from).some((node) => node.name === prop.slot),
    );
    expect(missing).toEqual([]);
  });
});
