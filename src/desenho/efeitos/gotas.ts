// Gotas de água.
import { BufferAttribute, BufferGeometry, Points, PointsMaterial, type Scene } from 'three';
import { DESENHO_DA_FERRAMENTA_DO_CHAO as VIEW } from '#configuracao/lixo/sensacao-da-puxada';

/** Gotas reaproveitadas: acabou, a mais antiga volta. */
export function criarGotas(cena: Scene) {
  const quantidade = VIEW.quantidadeDeGotas;
  const posicao = new Float32Array(quantidade * 3).fill(-9);
  const velocidade = new Float32Array(quantidade * 4);
  /** A altura em que cada uma some: nenhuma fica no ar nem entra no piso. */
  const chao = new Float32Array(quantidade);
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new BufferAttribute(posicao, 3));
  const material = new PointsMaterial({ color: VIEW.corDasGotas, size: VIEW.gotasEmMetros });
  // O ponto da placa de vídeo é um quadrado: corta os cantos para a gota sair redonda.
  material.onBeforeCompile = (programa) => {
    programa.fragmentShader = programa.fragmentShader.replace(
      '#include <clipping_planes_fragment>',
      'if (distance(gl_PointCoord, vec2(.5)) > .5) discard;\n#include <clipping_planes_fragment>',
    );
  };
  const pontos = new Points(geometria, material);
  pontos.frustumCulled = false;
  cena.add(pontos);
  let proximo = 0;
  /** Voa até acabar o tempo dela ou bater no chão. */
  const cair = (k: number, dtEmSegundos: number): void => {
    const vida = (velocidade[k * 4 + 3] ?? 0) - dtEmSegundos;
    const queda = (velocidade[k * 4 + 1] ?? 0) - VIEW.gravidadeDasGotas * dtEmSegundos;
    velocidade[k * 4 + 1] = queda;
    for (let eixo = 0; eixo < 3; eixo++) {
      posicao[k * 3 + eixo] =
        (posicao[k * 3 + eixo] ?? 0) + (velocidade[k * 4 + eixo] ?? 0) * dtEmSegundos;
    }
    const caiu = queda < 0 && (posicao[k * 3 + 1] ?? 0) <= (chao[k] ?? 0);
    velocidade[k * 4 + 3] = caiu ? 0 : vida;
    if (vida <= 0 || caiu) posicao[k * 3 + 1] = -9;
  };
  return {
    avisar(x: number, y: number, z: number, espalhamento: number, giro: number): void {
      const k = proximo++ % quantidade;
      chao[k] = y;
      // Sai das pontas da cabeça, para os lados.
      const fim = k % 2 === 0 ? 1 : -1;
      const lado = fim * espalhamento * (0.38 + Math.random() * 0.14);
      const paraFora = fim * VIEW.gotasParaForaVelocidade * (0.5 + Math.random());
      posicao.set([x + Math.cos(giro) * lado, y + 0.05, z - Math.sin(giro) * lado], k * 3);
      const variacao = () => (Math.random() - 0.5) * 2;
      const adiante = variacao() * 0.5 + 0.4;
      velocidade.set(
        [
          paraFora * Math.cos(giro) - adiante * Math.sin(giro),
          1 + Math.random() * 1.4,
          -paraFora * Math.sin(giro) - adiante * Math.cos(giro),
          0.6,
        ],
        k * 4,
      );
    },
    atualizar(dtEmSegundos: number): void {
      for (let k = 0; k < quantidade; k++)
        if ((velocidade[k * 4 + 3] ?? 0) > 0) cair(k, dtEmSegundos);
      (geometria.getAttribute('position') as BufferAttribute).needsUpdate = true;
    },
  };
}
