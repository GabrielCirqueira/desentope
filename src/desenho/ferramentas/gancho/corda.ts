// A corda do gancho.
import {
  BufferAttribute,
  BufferGeometry,
  Mesh,
  MeshBasicMaterial,
  type Scene,
  Vector3,
} from 'three';
import { DESENHO_DO_GANCHO } from '#configuracao/ferramentas/gancho/gancho-na-tela';

const aoLongo = new Vector3();
const lado = new Vector3();
const sobre = new Vector3();
const PARA_CIMA = new Vector3(0, 1, 0);

/** Um cordão fino por uma linha de pontos. A malha nasce uma vez; só as posições mudam. */
export function criarCorda(cena: Scene) {
  const { pontosDaCorda, ladosDaCorda, raioDaCordaEmMetros, corDaCorda } = DESENHO_DO_GANCHO;
  const geometria = new BufferGeometry();
  const posicoes = new BufferAttribute(new Float32Array(pontosDaCorda * ladosDaCorda * 3), 3);
  const indice: number[] = [];
  for (let anel = 0; anel < pontosDaCorda - 1; anel++) {
    for (let s = 0; s < ladosDaCorda; s++) {
      const a = anel * ladosDaCorda + s;
      const b = anel * ladosDaCorda + ((s + 1) % ladosDaCorda);
      indice.push(a, b, a + ladosDaCorda, b, b + ladosDaCorda, a + ladosDaCorda);
    }
  }
  geometria.setAttribute('position', posicoes);
  geometria.setIndex(indice);
  const malha = new Mesh(geometria, new MeshBasicMaterial({ color: corDaCorda }));
  malha.frustumCulled = false;
  malha.visible = false;
  cena.add(malha);
  const pontos = Array.from({ length: pontosDaCorda }, () => new Vector3());

  return {
    pontos,
    definirVisivel(visivel: boolean): void {
      malha.visible = visivel;
    },
    /** Escreve a malha a partir de `points`. */
    atualizar(): void {
      for (const [i, ponto] of pontos.entries()) {
        const proximo = pontos[i + 1] ?? ponto;
        const antes = pontos[i - 1] ?? ponto;
        aoLongo.copy(proximo).sub(antes).normalize();
        lado.crossVectors(aoLongo, PARA_CIMA).normalize();
        sobre.crossVectors(lado, aoLongo);
        for (let s = 0; s < ladosDaCorda; s++) {
          const angulo = (s / ladosDaCorda) * Math.PI * 2;
          const x = Math.cos(angulo) * raioDaCordaEmMetros;
          const y = Math.sin(angulo) * raioDaCordaEmMetros;
          posicoes.setXYZ(
            i * ladosDaCorda + s,
            ponto.x + lado.x * x + sobre.x * y,
            ponto.y + lado.y * x + sobre.y * y,
            ponto.z + lado.z * x + sobre.z * y,
          );
        }
      }
      posicoes.needsUpdate = true;
    },
  };
}
