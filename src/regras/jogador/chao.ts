import {
  BLOCKED_LETTERS,
  CROSSWALK,
  GROUND_LEVELS,
  SIDEWALK_LETTERS,
  SLOPES,
  type Slope,
} from '#configuracao/regioes/espaco-ocupado';
import type { Layout } from '#configuracao/regioes/mapa';

interface Strip extends Slope {
  x: number;
  z: number;
  cos: number;
  sin: number;
}

export interface Ground {
  /** Altura do chão no ponto, ou null onde não dá para pisar (rua, vazio, fora do mapa). */
  heightAt(x: number, z: number): number | null;
}

/** Os trechos inclinados do mapa: escada e rampa, com a frente virada para a casa baixa. */
function findStrips(layout: Layout): Strip[] {
  return layout.items.flatMap((item): Strip[] => {
    const slope = SLOPES[item.model];
    if (!slope) return [];
    const [x, , z] = item.position;
    return [{ ...slope, x, z, cos: Math.cos(item.rotationY), sin: Math.sin(item.rotationY) }];
  });
}

/** Altura dentro de um trecho inclinado: igual à calçada na linha, igual ao piso na ponta. */
function stripHeight(strips: readonly Strip[], x: number, z: number): number | null {
  for (const strip of strips) {
    const dx = x - strip.x;
    const dz = z - strip.z;
    // O inverso do giro do modelo em volta de Y.
    const across = strip.cos * dx - strip.sin * dz;
    const along = strip.sin * dx + strip.cos * dz;
    if (Math.abs(across) > strip.halfWidthMeters || along < 0 || along > strip.depthMeters)
      continue;
    const rise = GROUND_LEVELS.sidewalkMeters - GROUND_LEVELS.plazaMeters;
    return GROUND_LEVELS.plazaMeters + rise * (1 - along / strip.depthMeters);
  }
  return null;
}

/** As faixas de pedestres do mapa. Nenhuma está girada. */
function onCrosswalk(crosswalks: readonly (readonly [number, number])[], x: number, z: number) {
  const { halfWidthMeters, halfDepthMeters, facadeGapMeters } = CROSSWALK;
  return crosswalks.some(
    ([cx, cz]) =>
      Math.abs(x - cx) <= halfWidthMeters &&
      z >= cz - halfDepthMeters &&
      z <= cz + halfDepthMeters - facadeGapMeters,
  );
}

export function createGround(layout: Layout): Ground {
  const crosswalks = layout.items
    .filter((item) => item.model === CROSSWALK.model)
    .map((item) => [item.position[0], item.position[2]] as const);
  const strips = findStrips(layout);
  const grid = layout.gridMeters;
  const rows = layout.map.length;
  const columns = Math.max(...layout.map.map((row) => row.length));

  const letterAt = (x: number, z: number): string => {
    const column = Math.floor(x / grid + columns / 2);
    const row = Math.floor(z / grid + rows / 2);
    return layout.map[row]?.[column] ?? ' ';
  };

  return {
    heightAt(x, z) {
      const letter = letterAt(x, z);
      if (BLOCKED_LETTERS.includes(letter)) {
        return onCrosswalk(crosswalks, x, z) ? CROSSWALK.heightMeters : null;
      }
      const slope = stripHeight(strips, x, z);
      if (slope !== null) return slope;
      return SIDEWALK_LETTERS.includes(letter)
        ? GROUND_LEVELS.sidewalkMeters
        : GROUND_LEVELS.plazaMeters;
    },
  };
}
