// Dobra a perna e a saia de uma pessoa para ela caber num assento. O modelo só tem a perna inteira:
// girá-la no quadril deixaria a pessoa de perna esticada e a saia atravessando o banco.
import type { BufferGeometry } from 'three';
import { SENTADO } from '#configuracao/moradores/moradores-na-tela';

interface Dobra {
  /** Altura do quadril na peça, em metros. */
  quadril: number;
  /** Comprimento da perna, em metros. */
  perna: number;
  /** A saia achata sobre a coxa; a perna mantém a grossura. */
  grossura: number;
  /** Até onde a peça passa de reta a dobrada, em metros. Zero: dobra desde o quadril. */
  emenda: number;
}

/** Um ponto a `descida` do quadril: para a frente até o joelho, em curva nele e depois para baixo. */
function pontoDaDobra(descida: number, joelho: number) {
  const raio = SENTADO.raioDoJoelhoEmMetros;
  const angulo = Math.min(Math.max(descida - joelho, 0) / raio, Math.PI / 2);
  const depois = Math.max(0, descida - joelho - raio * (Math.PI / 2));
  return {
    y: -raio * (1 - Math.cos(angulo)) - depois,
    z: Math.min(descida, joelho) + raio * Math.sin(angulo),
    seno: Math.sin(angulo),
    cosseno: Math.cos(angulo),
  };
}

/** Uma cópia da peça, já sentada. O que fica acima do quadril não muda. */
export function dobrarParaSentar(peca: BufferGeometry, dobra: Dobra): BufferGeometry {
  const sentada = peca.clone();
  const pontos = sentada.getAttribute('position');
  const normais = sentada.getAttribute('normal');
  const joelho = dobra.perna * SENTADO.coxaParteDaPerna;
  for (let i = 0; i < pontos.count; i++) {
    const descida = dobra.quadril - pontos.getY(i);
    if (descida <= 0 && dobra.emenda > 0) continue;
    const z = pontos.getZ(i);
    const peso = dobra.emenda > 0 ? Math.min(1, descida / dobra.emenda) : 1;
    const lugar = pontoDaDobra(descida, joelho);
    const grosso = z * dobra.grossura;
    // O pano de trás continua atrás, senão as costas ficariam ocas.
    const costas = dobra.emenda > 0 ? Math.min(0, z) * Math.max(0, 1 - descida / joelho) : 0;
    const yNovo = dobra.quadril + lugar.y + grosso * lugar.cosseno;
    const zNovo = lugar.z + grosso * lugar.seno + costas;
    pontos.setY(i, pontos.getY(i) * (1 - peso) + yNovo * peso);
    pontos.setZ(i, z * (1 - peso) + zNovo * peso);
    const [ny, nz] = [normais.getY(i), normais.getZ(i)];
    normais.setY(i, ny * (1 - peso) + (nz * lugar.cosseno + ny * lugar.seno) * peso);
    normais.setZ(i, nz * (1 - peso) + (nz * lugar.seno - ny * lugar.cosseno) * peso);
  }
  sentada.computeBoundingSphere();
  return sentada;
}
