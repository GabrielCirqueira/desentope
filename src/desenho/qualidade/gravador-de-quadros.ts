// Mede quanto tempo cada quadro leva. Só em desenvolvimento.
import type { WebGLRenderer } from 'three';

export interface RelatorioDoDesempenho {
  segundos: number;
  quadros: number;
  quadrosDaMedia: number;
  /** Média dos 1% piores quadros: é onde a travadinha aparece. */
  quadrosBaixos: number;
  chamadasDoDesenhoMaximo: number;
  triangulosMaximos: number;
  geometrias: number;
  textures: number;
}

export function resumirQuadros(quadroEmSegundos: readonly number[]) {
  const ordenado = [...quadroEmSegundos].sort((a, b) => b - a);
  const soma = (valores: readonly number[]) => valores.reduce((total, valor) => total + valor, 0);
  const pior = ordenado.slice(0, Math.max(1, Math.ceil(ordenado.length / 100)));
  const segundos = soma(ordenado);
  return {
    segundos,
    quadros: ordenado.length,
    quadrosDaMedia: segundos > 0 ? ordenado.length / segundos : 0,
    quadrosBaixos: segundos > 0 ? pior.length / soma(pior) : 0,
  };
}

/** Grava os quadros para a medição. Só em desenvolvimento: `__desempenho.report()` no console. */
export function criarGravadorDoDesempenho(desenhista: WebGLRenderer) {
  let quadros: number[] = [];
  let chamadasDoDesenhoMaximo = 0;
  let triangulosMaximos = 0;
  return {
    acrescentar(quadroEmSegundos: number): void {
      // Jogo pausado entrega quadro de duração zero: não conta.
      if (quadroEmSegundos <= 0) return;
      quadros.push(quadroEmSegundos);
      chamadasDoDesenhoMaximo = Math.max(chamadasDoDesenhoMaximo, desenhista.info.render.calls);
      triangulosMaximos = Math.max(triangulosMaximos, desenhista.info.render.triangles);
    },
    zerar(): void {
      quadros = [];
      chamadasDoDesenhoMaximo = 0;
      triangulosMaximos = 0;
    },
    relatar(): RelatorioDoDesempenho {
      const { geometries: geometrias, textures } = desenhista.info.memory;
      return {
        ...resumirQuadros(quadros),
        chamadasDoDesenhoMaximo,
        triangulosMaximos,
        geometrias,
        textures,
      };
    },
  };
}
