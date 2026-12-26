// As rachaduras que aparecem antes de a peça quebrar.
import {
  type Box3,
  BufferGeometry,
  DoubleSide,
  Float32BufferAttribute,
  Mesh,
  MeshBasicMaterial,
} from 'three';
import { GESTOS } from '#configuracao/ferramentas/comum/ferramentas';
import { DESENHO_DO_GOLPE } from '#configuracao/ferramentas/golpe/golpe-na-tela';

/** Riscos em ziguezague que saem do ponto da batida para as bordas, na face da frente. */
export function criarRachaduras(caixa: Box3): Mesh<BufferGeometry, MeshBasicMaterial> {
  const {
    rachaduras,
    larguraDaRachaduraEmMetros,
    passosDaRachadura,
    ziguezagueDaRachaduraEmRadianos,
  } = DESENHO_DO_GOLPE;
  const largura = caixa.max.x - caixa.min.x;
  const altura = caixa.max.y - caixa.min.y;
  const vertices: number[] = [];
  /** Um trecho que afina de `wide` até `thin`. */
  const linha = (from: number[], ate: number[], largo: number, fino: number): void => {
    const [x0 = 0, y0 = 0] = from;
    const [x1 = 0, y1 = 0] = ate;
    const comprimento = Math.hypot(x1 - x0, y1 - y0) || 1;
    const nx = -(y1 - y0) / comprimento;
    const ny = (x1 - x0) / comprimento;
    const canto = (x: number, y: number, meio: number) => [x + nx * meio, y + ny * meio, 0];
    const [a, b] = [canto(x0, y0, largo), canto(x0, y0, -largo)];
    const [c, d] = [canto(x1, y1, fino), canto(x1, y1, -fino)];
    vertices.push(...a, ...b, ...c, ...c, ...b, ...d);
  };
  for (let i = 0; i < rachaduras; i++) {
    // O ângulo áureo espalha os riscos sem deixar desenho simétrico.
    const angulo = i * GESTOS.rake.anguloDouradoEmRadianos + 1;
    let from = [0, altura * DESENHO_DO_GOLPE.parteDoCentroDaRachadura];
    for (let k = 1; k <= passosDaRachadura; k++) {
      const curva =
        angulo + (k % 2 === 0 ? ziguezagueDaRachaduraEmRadianos : -ziguezagueDaRachaduraEmRadianos);
      const passo = altura / 2 / passosDaRachadura;
      const x = (from[0] ?? 0) + Math.cos(curva) * passo;
      const y = (from[1] ?? 0) + Math.sin(curva) * passo;
      const ate = [
        Math.max(-largura / 2, Math.min(largura / 2, x)),
        Math.max(0, Math.min(altura, y)),
      ];
      linha(
        from,
        ate,
        larguraDaRachaduraEmMetros * (1 - (k - 1) / passosDaRachadura),
        larguraDaRachaduraEmMetros * (1 - k / passosDaRachadura),
      );
      from = ate;
    }
  }
  const geometria = new BufferGeometry();
  geometria.setAttribute('position', new Float32BufferAttribute(vertices, 3));
  geometria.setDrawRange(0, 0);
  const malha = new Mesh(
    geometria,
    new MeshBasicMaterial({ color: DESENHO_DO_GOLPE.corDaRachadura, side: DoubleSide }),
  );
  malha.position.z = caixa.max.z + DESENHO_DO_GOLPE.elevacaoDaRachaduraEmMetros;
  return malha;
}
