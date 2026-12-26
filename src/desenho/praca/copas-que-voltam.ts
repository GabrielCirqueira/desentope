// Quanto cada área já voltou à vida, de 0 a 1: as copas das árvores leem isto.
import { CENTROS_DA_AREA } from '#configuracao/lixo/espalhamento';

export const UNIFORMES_DA_REABERTURA = {
  uAlive: { value: new Float32Array(CENTROS_DA_AREA.length) },
};
