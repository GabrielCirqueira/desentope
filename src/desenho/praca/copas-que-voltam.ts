// Quanto cada área já voltou à vida, de 0 a 1: as copas das árvores leem isto.
import { AREA_CENTERS } from '#configuracao/lixo/espalhamento';

export const REVIVAL_UNIFORMS = {
  uAlive: { value: new Float32Array(AREA_CENTERS.length) },
};
