// A altura do chão em cada ponto, com escadas e rampas.
import {
  FAIXA_DE_PEDESTRE,
  LADEIRAS,
  type Ladeira,
  LETRAS_BLOQUEADAS,
  LETRAS_DA_CALCADA,
  NIVEIS_DO_TERRENO,
} from '#configuracao/regioes/espaco-ocupado';
import type { Mapa } from '#configuracao/regioes/mapa';

interface Faixa extends Ladeira {
  x: number;
  z: number;
  cos: number;
  sin: number;
}

export interface Terreno {
  /** Altura do chão no ponto, ou null onde não dá para pisar (rua, vazio, fora do mapa). */
  alturaEm(x: number, z: number): number | null;
}

/** Os trechos inclinados do mapa: escada e rampa, com a frente virada para a casa baixa. */
function acharFaixas(mapa: Mapa): Faixa[] {
  return mapa.items.flatMap((item): Faixa[] => {
    const ladeira = LADEIRAS[item.model];
    if (!ladeira) return [];
    const [x, , z] = item.position;
    return [{ ...ladeira, x, z, cos: Math.cos(item.rotationY), sin: Math.sin(item.rotationY) }];
  });
}

/** Altura dentro de um trecho inclinado: igual à calçada na linha, igual ao piso na ponta. */
function alturaDaFaixa(faixas: readonly Faixa[], x: number, z: number): number | null {
  for (const faixa of faixas) {
    const dx = x - faixa.x;
    const dz = z - faixa.z;
    // O inverso do giro do modelo em volta de Y.
    const deLado = faixa.cos * dx - faixa.sin * dz;
    const aoLongo = faixa.sin * dx + faixa.cos * dz;
    if (
      Math.abs(deLado) > faixa.meiaLarguraEmMetros ||
      aoLongo < 0 ||
      aoLongo > faixa.profundidadeEmMetros
    )
      continue;
    const subida = NIVEIS_DO_TERRENO.calcadaEmMetros - NIVEIS_DO_TERRENO.pracaEmMetros;
    return NIVEIS_DO_TERRENO.pracaEmMetros + subida * (1 - aoLongo / faixa.profundidadeEmMetros);
  }
  return null;
}

/** As faixas de pedestres do mapa. Nenhuma está girada. */
function aoFaixaDePedestre(
  faixasDePedestre: readonly (readonly [number, number])[],
  x: number,
  z: number,
) {
  const { meiaLarguraEmMetros, meiaProfundidadeEmMetros, vaoDaFachadaEmMetros } = FAIXA_DE_PEDESTRE;
  return faixasDePedestre.some(
    ([cx, cz]) =>
      Math.abs(x - cx) <= meiaLarguraEmMetros &&
      z >= cz - meiaProfundidadeEmMetros &&
      z <= cz + meiaProfundidadeEmMetros - vaoDaFachadaEmMetros,
  );
}

export function criarTerreno(mapa: Mapa): Terreno {
  const faixasDePedestre = mapa.items
    .filter((item) => item.model === FAIXA_DE_PEDESTRE.model)
    .map((item) => [item.position[0], item.position[2]] as const);
  const faixas = acharFaixas(mapa);
  const grade = mapa.gridMeters;
  const linhas = mapa.map.length;
  const colunas = Math.max(...mapa.map.map((linha) => linha.length));

  const letraEm = (x: number, z: number): string => {
    const coluna = Math.floor(x / grade + colunas / 2);
    const linha = Math.floor(z / grade + linhas / 2);
    return mapa.map[linha]?.[coluna] ?? ' ';
  };

  return {
    alturaEm(x, z) {
      const letra = letraEm(x, z);
      if (LETRAS_BLOQUEADAS.includes(letra)) {
        return aoFaixaDePedestre(faixasDePedestre, x, z) ? FAIXA_DE_PEDESTRE.alturaEmMetros : null;
      }
      const ladeira = alturaDaFaixa(faixas, x, z);
      if (ladeira !== null) return ladeira;
      return LETRAS_DA_CALCADA.includes(letra)
        ? NIVEIS_DO_TERRENO.calcadaEmMetros
        : NIVEIS_DO_TERRENO.pracaEmMetros;
    },
  };
}
